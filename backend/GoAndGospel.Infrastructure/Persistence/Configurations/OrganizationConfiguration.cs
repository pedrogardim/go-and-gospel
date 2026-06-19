using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using GoAndGospel.Domain.Entities.Organizations;
using GoAndGospel.Domain.Entities.Users;

namespace GoAndGospel.Infrastructure.Persistence.Configurations;

public class OrganizationConfiguration : IEntityTypeConfiguration<Organization>
{
    public void Configure(EntityTypeBuilder<Organization> builder)
    {
        builder.ToTable("organizations");
        builder.HasKey(x => x.Id);

        builder.HasOne<User>(x => x.User)
            .WithMany()
            .HasForeignKey(x => x.UserId)
            .OnDelete(DeleteBehavior.Restrict);
        
        builder.Property(x => x.Location)
            .HasColumnType("geography(Point, 4326)");
        
        builder.HasIndex(x => x.TaxCode)
            .IsUnique();
    }
}