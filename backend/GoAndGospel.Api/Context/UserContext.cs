using GoAndGospel.Application.Common;
using GoAndGospel.Domain.Entities.Organizations;
using GoAndGospel.Domain.Entities.Users;
using GoAndGospel.Domain.Entities.Volunteers;
using GoAndGospel.Domain.Shared;

namespace GoAndGospel.Api.Context;

public class UserContext : IUserContext
{
    public Guid UserId { get; private set; }
    public UserType UserType { get; private set; } = UserType.Anonymous;
    public Organization? Organization  { get; private set; }
    public Volunteer? Volunteer { get; private set; } 
    public Email? Email { get; private set; } = null;
    
    public bool IsAuthenticated { get; private set; }
    public bool BypassTenantFilter => false;

    public void SetUser(Guid userId, UserType userType, Organization? organization, Volunteer? volunteer, string email)
    {
        UserId = userId;
        UserType = userType;
        Organization = organization;
        Volunteer = volunteer;
        Email = Email.Create(email);
        IsAuthenticated = true;
    }
}