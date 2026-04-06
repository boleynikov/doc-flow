using DocFlowApi.Models;
using Microsoft.EntityFrameworkCore;

namespace DocFlowApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users { get; set; } = null!;
    public DbSet<Role> Roles { get; set; } = null!;
    public DbSet<Permission> Permissions { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Настраиваем связи Многие-ко-Многим (EF Core сделает промежуточные таблицы сам)
        modelBuilder.Entity<User>()
            .HasMany(u => u.Roles)
            .WithMany();

        modelBuilder.Entity<Role>()
            .HasMany(r => r.Permissions)
            .WithMany();
    }
}