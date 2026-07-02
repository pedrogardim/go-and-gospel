using GoAndGospel.Application.Common;
using GoAndGospel.Application.Interfaces;
using GoAndGospel.Domain.Entities.Applications;
using GoAndGospel.Domain.Entities.Opportunities;
using GoAndGospel.Domain.Entities.Users;
using GoAndGospel.Domain.Exceptions;
using Microsoft.EntityFrameworkCore;

namespace GoAndGospel.Application.Application;

public class ApplicationService(IGoAndGospelDbContext dbContext, IUserContext userContext)
{
    public async Task<Domain.Entities.Applications.Application?> GetById(Guid id)
    {
        var application = await dbContext.Applications.AsNoTracking()
            .Include(a=> a.Opportunity)
            .Include(a=> a.Opportunity.Organization)
            .Include(a=> a.Volunteer)
            .FirstOrDefaultAsync(a => a.Id == id);
        return application;
    }

    public async Task<List<Domain.Entities.Applications.Application>> GetForUser(Guid id)
    {
        var applications = dbContext.Applications.AsNoTracking();
        
        switch (userContext.UserType)
        {
            case UserType.Organization:
                if (userContext.Organization == null) throw new BusinessRuleException("Organization is not set");
                applications = applications
                    .Include(a => a.Opportunity.Organization.Id)
                    .Where(a => a.Opportunity.Organization.Id == userContext.Organization.Id);
                break;
            case UserType.Volunteer:
                if (userContext.Volunteer == null) throw new BusinessRuleException("Volunteer is not set");
                applications = applications.Where(a => a.VolunteerId == userContext.Volunteer.Id);
                break;
            case UserType.Anonymous:
            case UserType.Admin:
            default:
                return [];
            
        }

        applications = applications
            .Where(a => a.Status != ApplicationStatus.Denied)
            .Include(a => 
                a.Messages
                    .OrderByDescending(m => m.CreatedAtUtc)
                    .Take(1)
            );

        return await applications.ToListAsync();
    }
    
    public async Task<Domain.Entities.Applications.Application?>GetByOpportunityId(Guid opportunityId)
    {
        if (userContext.Volunteer == null) throw new BusinessRuleException("Volunteer is not set");
        
        var application = await dbContext.Applications.AsNoTracking()
            .FirstOrDefaultAsync(a => a.OpportunityId == opportunityId && a.VolunteerId == userContext.Volunteer.Id);
        
        return application;
    }
    
    public async Task CreateApplication(Domain.Entities.Applications.Application opportunity)
    {
        await dbContext.Applications.AddAsync(opportunity);
        await dbContext.SaveChangesAsync();
    }

    public Task<List<Domain.Entities.Applications.Application>> GetApplicationsForOpportunityAsync(Guid opportunityId)
    {
        // TODO: Implement — maps to useOpportunityDetails (owner applications list)
        throw new NotImplementedException();
    }

    public Task<Domain.Entities.Applications.Application> SendApplicationAsync(object request)
    {
        // TODO: Implement — maps to useSendApplication
        throw new NotImplementedException();
    }

    public Task UpdateStatusAsync(Guid id, ApplicationStatus status)
    {
        // TODO: Implement — maps to useManageApplication
        throw new NotImplementedException();
    }

    public Task<Dictionary<Guid, Domain.Entities.Applications.Application?>> GetByOpportunityIdsAsync(Guid[] opportunityIds)
    {
        // TODO: Implement — maps to useUserApplicationsMap
        throw new NotImplementedException();
    }

    public Task<Dictionary<Guid, int>> GetCountsByOpportunityIdsAsync(Guid[] opportunityIds)
    {
        // TODO: Implement — maps to useOpportunityApplicationsCount
        throw new NotImplementedException();
    }
}