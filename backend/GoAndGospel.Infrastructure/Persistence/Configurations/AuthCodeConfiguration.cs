using GoAndGospel.Domain.Entities.Auth;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

using DomainEmail = GoAndGospel.Domain.Shared.Email;

namespace GoAndGospel.Infrastructure.Persistence.Configurations;

public class AuthCodeConfiguration : IEntityTypeConfiguration<AuthCode>
{
    public void Configure(EntityTypeBuilder<AuthCode> builder)
    {
        builder.ToTable("auth_codes");
        builder.HasKey(x => x.Email);
        
        builder.Property(x => x.Email)
            .HasConversion(
                email => email.Value,
                value => DomainEmail.Create(value))
            .HasColumnName("email")
            .HasMaxLength(256)
            .IsRequired();

        builder.Property(x => x.CodeHash)
            .IsRequired()
            .HasMaxLength(512);
            
        builder.Property(x => x.ExpiryAt)
            .IsRequired();
    }
}