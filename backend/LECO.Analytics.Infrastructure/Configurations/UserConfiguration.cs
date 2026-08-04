using LECO.Analytics.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace LECO.Analytics.Infrastructure.Configurations
{
    public class UserConfiguration : IEntityTypeConfiguration<User>
    {
        public void Configure(EntityTypeBuilder<User> builder)
        {
            builder.ToTable("USERS");

            builder.HasKey(u => u.UserId);

            builder.Property(u => u.UserId)
                .HasColumnName("USER_ID")
                .ValueGeneratedOnAdd();

            builder.Property(u => u.Username)
                .HasColumnName("USERNAME")
                .HasColumnType("varchar(100)")
                .IsRequired();

            builder.Property(u => u.Email)
                .HasColumnName("EMAIL")
                .HasColumnType("varchar(150)")
                .IsRequired();

            builder.Property(u => u.PasswordHash)
                .HasColumnName("PASSWORD_HASH")
                .HasColumnType("varchar(256)")
                .IsRequired();

            builder.Property(u => u.Role)
                .HasColumnName("ROLE")
                .HasColumnType("varchar(50)")
                .HasDefaultValue("Admin");

            builder.Property(u => u.IsActive)
                .HasColumnName("IS_ACTIVE")
                .HasColumnType("bit")
                .HasDefaultValue(true);

            builder.Property(u => u.CreatedAt)
                .HasColumnName("CREATED_AT")
                .HasColumnType("datetime")
                .HasDefaultValueSql("GETUTCDATE()");

            builder.HasIndex(u => u.Username).IsUnique().HasDatabaseName("IX_USERS_USERNAME");
        }
    }
}
