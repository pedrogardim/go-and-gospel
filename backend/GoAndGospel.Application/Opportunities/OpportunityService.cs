using GoAndGospel.Application.Common;
using GoAndGospel.Application.Interfaces;
using GoAndGospel.Domain.Entities.Opportunities;

namespace GoAndGospel.Application.Opportunities;

public class OpportunityService(IGoAndGospelDbContext dbContext, IUserContext userContext)
{
    public Task<Opportunity?> GetByIdAsync(Guid id)
    {
        // TODO: Implement — maps to useOpportunityDetails
        throw new NotImplementedException();
    }

    public Task<List<Opportunity>> ListAsync(OpportunityListMode mode)
    {
        // TODO: Implement — maps to useListOpportunities
        throw new NotImplementedException();
    }

    public Task<List<Opportunity>> ExploreAsync(ExploreOpportunitiesQuery query)
    {
        // TODO: Implement — maps to useExploreOpportunities
        throw new NotImplementedException();
    }

    public Task<Opportunity> CreateAsync(object request)
    {
        // TODO: Implement — maps to useOpportunityCreation
        throw new NotImplementedException();
    }

    public Task<Opportunity> UpdateAsync(Guid id, object request)
    {
        // TODO: Implement — maps to useOpportunityEdit
        throw new NotImplementedException();
    }

    public Task DeactivateAsync(Guid id)
    {
        // TODO: Implement — maps to useOpportunityDelete
        throw new NotImplementedException();
    }

    public Task<bool> ToggleActiveAsync(Guid id)
    {
        // TODO: Implement — maps to useToggleOpportunityActive
        throw new NotImplementedException();
    }

    public Task<List<Guid>> GetUserFavoritesAsync()
    {
        // TODO: Implement — maps to useUserFavorites
        throw new NotImplementedException();
    }

    public Task<bool> ToggleFavoriteAsync(Guid opportunityId)
    {
        // TODO: Implement — maps to useToggleFavorite
        throw new NotImplementedException();
    }
}
