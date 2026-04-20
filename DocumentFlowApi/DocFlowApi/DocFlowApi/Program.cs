using System.Text;
using DocFlowApi.Authorization;
using DocFlowApi.Data;
using DocFlowApi.Models;
using DocFlowApi.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using OllamaSharp; // Добавлено для Swagger

var builder = WebApplication.CreateBuilder(args);

// 1. Добавляем контроллеры
builder.Services.AddControllers();

// 2. Настройка CORS для React
builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactAppPolicy", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "http://localhost:3000")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// 3. База данных
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

// 4. Сервисы
builder.Services.AddScoped<AuthService>();
// 1. Реєструємо клієнт Ollama (вказуємо локальну адресу)
builder.Services.AddScoped<IOllamaApiClient>(sp => 
    new OllamaApiClient(new Uri("http://localhost:11434")));

// 2. Реєструємо сервіс парсингу файлів (PDF/DOCX)
builder.Services.AddScoped<IFileParserService, FileParserService>();

// 3. Реєструємо сервіс сховища файлів
builder.Services.AddScoped<IFileStorageService, FileStorageService>();

// 4. Реєструємо наш AI сервіс (The Brain)
builder.Services.AddScoped<DocumentAiService>();

// 5. JWT Аутентификация
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!))
        };
    });

// 6. Политики доступа
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("CanViewDocs", policy => 
        policy.Requirements.Add(new PermissionRequirement("docs.read")));
        
    options.AddPolicy("CanEditDocs", policy => 
        policy.Requirements.Add(new PermissionRequirement("docs.edit")));
        
    options.AddPolicy("AdminOnly", policy => 
        policy.Requirements.Add(new PermissionRequirement("admin.all")));
});

builder.Services.AddSingleton<IAuthorizationHandler, PermissionHandler>();

builder.Services.AddEndpointsApiExplorer();

// 7. Настройка Swagger с кнопкой Authorize
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo { Title = "DocFlow API", Version = "v1" });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Введите только JWT токен."
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    context.Database.EnsureCreated();

    // 1. Убеждаемся, что права существуют
    if (!context.Permissions.Any())
    {
        context.Permissions.AddRange(
            new Permission { Name = "admin.all" },
            new Permission { Name = "docs.read" },
            new Permission { Name = "docs.edit" }
        );
        context.SaveChanges();
    }

    // 2. Убеждаемся, что роли существуют и связаны с правами
    if (!context.Roles.Any())
    {
        var adminPerm = context.Permissions.First(p => p.Name == "admin.all");
        var readPerm = context.Permissions.First(p => p.Name == "docs.read");
        var editPerm = context.Permissions.First(p => p.Name == "docs.edit");

        context.Roles.AddRange(
            new Role { Name = "Адміністратор", Permissions = { adminPerm, readPerm, editPerm } },
            new Role { Name = "Менеджер", Permissions = { readPerm } }
        );
        context.SaveChanges();
    }

    // 3. Убеждаемся, что Администратор существует и У НЕГО ЕСТЬ РОЛЬ
    var adminUser = await context.Users.Include(u => u.Roles).FirstOrDefaultAsync(u => u.Username == "admin");
    if (adminUser == null)
    {
        var adminRole = context.Roles.First(r => r.Name == "Адміністратор");
        adminUser = new User
        {
            Id = Guid.NewGuid(),
            Username = "admin",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
            Roles = new List<Role> { adminRole } // Вот здесь создается запись в RoleUser
        };
        context.Users.Add(adminUser);
        context.SaveChanges();
    }
}

// Middlewares
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("ReactAppPolicy");

app.UseAuthentication(); 
app.UseAuthorization();

app.MapControllers();

app.Run();