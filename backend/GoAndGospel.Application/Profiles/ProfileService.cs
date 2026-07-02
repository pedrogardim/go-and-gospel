using GoAndGospel.Application.Common;
using GoAndGospel.Application.Interfaces;
using GoAndGospel.Domain.Entities.Organizations;
using GoAndGospel.Domain.Entities.Volunteers;

namespace GoAndGospel.Application.Profiles;

public class ProfileService(IGoAndGospelDbContext dbContext, IUserContext userContext)
{
    public Task<Volunteer?> GetVolunteerProfileAsync(Guid userId)
    {
        // TODO: Implement — maps to useUserProfile
        throw new NotImplementedException();
    }

    public Task<Organization?> GetOrganizationProfileAsync(Guid userId)
    {
        // TODO: Implement — maps to useOrganizationProfile
        throw new NotImplementedException();
    }

    public Task<object?> GetPublicProfileAsync(Guid userId)
    {
        // TODO: Implement — maps to usePublicProfile
        throw new NotImplementedException();
    }

    public Task<Volunteer> UpdateVolunteerProfileAsync(object request)
    {
        // TODO: Implement — maps to useEditProfile
        throw new NotImplementedException();
    }

    public Task<Organization> UpdateOrganizationProfileAsync(object request)
    {
        // TODO: Implement — maps to useEditOrganizationProfile
        throw new NotImplementedException();
    }

    public Task VerifyUserWithCodeAsync(Guid userId, string code)
    {
        // TODO: Implement — maps to useVerifyCode
        throw new NotImplementedException();
    }

    public Task<Volunteer> OnboardVolunteerAsync(object request)
    {
        // TODO: Implement — maps to useVolunteerOnboarding
        throw new NotImplementedException();
    }

    public Task<Organization> OnboardOrganizationAsync(object request)
    {
        // TODO: Implement — maps to useOrganizationOnboarding
        throw new NotImplementedException();
    }
}
