using Microsoft.EntityFrameworkCore;

namespace backend.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users => Set<User>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure snake_case database naming convention (as per stack profile: "database columns: snake_case")
            modelBuilder.Entity<User>(entity =>
            {
                entity.ToTable("users");
                
                entity.Property(e => e.Id).HasColumnName("id");
                entity.Property(e => e.FullName).HasColumnName("full_name");
                entity.Property(e => e.LastNameUsername).HasColumnName("last_name_username");
                entity.Property(e => e.Email).HasColumnName("email");
                entity.Property(e => e.PhoneDob).HasColumnName("phone_dob");
                entity.Property(e => e.PasswordHash).HasColumnName("password_hash");
                entity.Property(e => e.AdditionalField).HasColumnName("additional_field");
                entity.Property(e => e.FinalField).HasColumnName("final_field");
                entity.Property(e => e.CreatedAt).HasColumnName("created_at");
                entity.Property(e => e.UpdatedAt).HasColumnName("updated_at");

                entity.HasIndex(e => e.Email).IsUnique();
            });
        }
    }
}
