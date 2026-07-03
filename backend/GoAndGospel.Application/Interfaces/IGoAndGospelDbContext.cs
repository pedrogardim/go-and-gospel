
using GoAndGospel.Domain.Entities.Auth;
using Microsoft.EntityFrameworkCore;
using GoAndGospel.Domain.Entities.Messages;
using GoAndGospel.Domain.Entities.Opportunities;
using GoAndGospel.Domain.Entities.Organizations;
using GoAndGospel.Domain.Entities.Users;
using GoAndGospel.Domain.Entities.Volunteers;

namespace GoAndGospel.Application.Interfaces;

public interface IGoAndGospelDbContext
{
    DbSet<Domain.Entities.Applications.Application> Applications { get; set; }
    DbSet<Message> Messages { get; set; }
    DbSet<Opportunity> Opportunities { get; set; }
    DbSet<Organization> Organizations { get; set; }
    DbSet<User> Users { get; set; }
    DbSet<Volunteer> Volunteers { get; set; }
    DbSet<AuthCode> AuthCodes { get; set; }
    
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}