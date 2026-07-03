using GoAndGospel.Application.Interfaces;
using GoAndGospel.Domain.Entities.Auth;
using Microsoft.EntityFrameworkCore;
using GoAndGospel.Domain.Entities.Messages;
using GoAndGospel.Domain.Entities.Opportunities;
using GoAndGospel.Domain.Entities.Organizations;
using GoAndGospel.Domain.Entities.Users;
using GoAndGospel.Domain.Entities.Volunteers;

namespace GoAndGospel.Infrastructure.Persistence;

public class GoAndGospelDbContext(DbContextOptions<GoAndGospelDbContext> options)
    : DbContext(options), IGoAndGospelDbContext
{
    public virtual DbSet<Domain.Entities.Applications.Application> Applications { get; set; }
    public virtual DbSet<Message> Messages { get; set; }
    public virtual DbSet<Opportunity> Opportunities { get; set; }
    public virtual DbSet<Organization> Organizations { get; set; }
    public virtual DbSet<User> Users { get; set; }
    public virtual DbSet<Volunteer> Volunteers { get; set; }
    public virtual DbSet<AuthCode> AuthCodes { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.ApplyConfigurationsFromAssembly(typeof(GoAndGospelDbContext).Assembly);
    }
}