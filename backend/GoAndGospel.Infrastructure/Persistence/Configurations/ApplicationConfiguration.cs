using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using GoAndGospel.Domain.Entities.Opportunities;
using GoAndGospel.Domain.Entities.Volunteers;

namespace GoAndGospel.Infrastructure.Persistence.Configurations;

public class ApplicationConfiguration : IEntityTypeConfiguration<Domain.Entities.Applications.Application>
{
    public void Configure(EntityTypeBuilder<Domain.Entities.Applications.Application> builder)
    {
        builder.ToTable("applications");
        builder.HasKey(x => x.Id);

        builder.HasOne<Opportunity>()
            .WithMany()
            .HasForeignKey(x => x.OpportunityId)
            .OnDelete(DeleteBehavior.Restrict);
        
        builder.HasOne<Volunteer>()
            .WithMany()
            .HasForeignKey(x => x.VolunteerId)
            .OnDelete(DeleteBehavior.Restrict);
        
        builder.Property(x => x.Status)
            .IsRequired();
        
        builder.Property(x => x.ApplicationMessage)
            .IsRequired();
        
        builder.HasIndex(x => x.OpportunityId);
        builder.HasIndex(x => x.VolunteerId);
        
        builder.HasIndex(x => new { x.OpportunityId, x.VolunteerId }).IsUnique();
    }
}