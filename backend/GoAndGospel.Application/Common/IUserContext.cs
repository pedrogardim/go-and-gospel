using GoAndGospel.Domain.Entities.Organizations;
using GoAndGospel.Domain.Entities.Users;
using GoAndGospel.Domain.Entities.Volunteers;
using GoAndGospel.Domain.Shared;

namespace GoAndGospel.Application.Common;

public interface IUserContext
{
    Guid UserId { get; }
    UserType UserType { get; }
    Organization? Organization  { get; }
    Volunteer? Volunteer { get; }
    Email Email { get; }
    bool IsAuthenticated { get; }
    bool BypassTenantFilter { get; }

    public void SetUser(Guid userId, UserType userType, Organization? organization, Volunteer? volunteer, string email);
}