using Microsoft.EntityFrameworkCore;

namespace backend.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<OtpCode> OtpCodes => Set<OtpCode>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<PasswordHistory> PasswordHistories => Set<PasswordHistory>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.Email).IsUnique();
            entity.Property(u => u.Role).HasDefaultValue("Receptionist");
            entity.Property(u => u.FailedAttempts).HasDefaultValue(0);
        });

        modelBuilder.Entity<OtpCode>(entity =>
        {
            entity.HasIndex(o => o.Email);
            entity.Property(o => o.IsUsed).HasDefaultValue(false);
        });

        modelBuilder.Entity<AuditLog>(entity =>
        {
            entity.HasIndex(a => a.Timestamp);
            entity.HasIndex(a => a.Username);
        });

        modelBuilder.Entity<PasswordHistory>(entity =>
        {
            entity.HasOne(ph => ph.User)
                  .WithMany(u => u.PasswordHistories)
                  .HasForeignKey(ph => ph.UserId)
                  .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
