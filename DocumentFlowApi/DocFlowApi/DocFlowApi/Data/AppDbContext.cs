using DocFlowApi.Models;
using Microsoft.EntityFrameworkCore;

namespace DocFlowApi.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users { get; set; } = null!;
    public DbSet<Role> Roles { get; set; } = null!;
    public DbSet<Permission> Permissions { get; set; } = null!;
    
    // Нова таблиця для нашого розумного документообігу
    public DbSet<TradeDocument> TradeDocuments { get; set; } = null!;

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Налаштування точності для суми (важливо для SQL Server/PostgreSQL)
        modelBuilder.Entity<TradeDocument>()
            .Property(d => d.Amount)
            .HasPrecision(18, 2);

        // Існуючі зв'язки користувачів та ролей
        modelBuilder.Entity<User>()
            .HasMany(u => u.Roles)
            .WithMany();

        modelBuilder.Entity<Role>()
            .HasMany(r => r.Permissions)
            .WithMany();
    }
}