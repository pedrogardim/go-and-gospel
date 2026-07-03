using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using GoAndGospel.Domain.Entities.Users;

using DomainEmail = GoAndGospel.Domain.Shared.Email;

namespace GoAndGospel.Infrastructure.Persistence.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("users");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Email).IsRequired().HasMaxLength(255);
        
        builder.Property(x => x.Email)
            .HasConversion(
                email => email.Value,
                value => DomainEmail.Create(value))
            .HasColumnName("email")
            .HasMaxLength(255)
            .IsRequired();
        
        builder.HasIndex(x => x.Email).IsUnique();
    }
}