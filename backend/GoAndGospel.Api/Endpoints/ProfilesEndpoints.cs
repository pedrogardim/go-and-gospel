using GoAndGospel.Application.Profiles;

namespace GoAndGospel.Api.Endpoints;

public static class ProfilesEndpoints
{
    public static RouteGroupBuilder MapProfileEndpoints(this RouteGroupBuilder group)
    {
        group.MapGet("/volunteers/{userId:guid}", GetVolunteerProfile);
        group.MapGet("/organizations/{userId:guid}", GetOrganizationProfile);
        group.MapGet("/{userId:guid}/public", GetPublicProfile);
        group.MapPut("/volunteers/me", UpdateVolunteerProfile);
        group.MapPut("/organizations/me", UpdateOrganizationProfile);
        group.MapPost("/verify-code", VerifyCode);
        group.MapPost("/volunteers/onboard", OnboardVolunteer);
        group.MapPost("/organizations/onboard", OnboardOrganization);

        return group;
    }

    private static async Task<IResult> GetVolunteerProfile(Guid userId, ProfileService service)
    {
        var profile = await service.GetVolunteerProfileAsync(userId);
        return profile is not null ? Results.Ok(profile) : Results.NotFound();
    }

    private static async Task<IResult> GetOrganizationProfile(Guid userId, ProfileService service)
    {
        var profile = await service.GetOrganizationProfileAsync(userId);
        return profile is not null ? Results.Ok(profile) : Results.NotFound();
    }

    private static async Task<IResult> GetPublicProfile(Guid userId, ProfileService service)
    {
        var profile = await service.GetPublicProfileAsync(userId);
        return profile is not null ? Results.Ok(profile) : Results.NotFound();
    }

    private static async Task<IResult> UpdateVolunteerProfile(UpdateVolunteerProfileRequest request, ProfileService service)
    {
        var profile = await service.UpdateVolunteerProfileAsync(request);
        return Results.Ok(profile);
    }

    private static async Task<IResult> UpdateOrganizationProfile(UpdateOrganizationProfileRequest request, ProfileService service)
    {
        var profile = await service.UpdateOrganizationProfileAsync(request);
        return Results.Ok(profile);
    }

    private static async Task<IResult> VerifyCode(VerifyCodeRequest request, ProfileService service)
    {
        await service.VerifyUserWithCodeAsync(request.UserId, request.Code);
        return Results.Ok();
    }

    private static async Task<IResult> OnboardVolunteer(OnboardVolunteerRequest request, ProfileService service)
    {
        var profile = await service.OnboardVolunteerAsync(request);
        return Results.Created($"/api/profiles/volunteers/{profile.UserId}", profile);
    }

    private static async Task<IResult> OnboardOrganization(OnboardOrganizationRequest request, ProfileService service)
    {
        var profile = await service.OnboardOrganizationAsync(request);
        return Results.Created($"/api/profiles/organizations/{profile.UserId}", profile);
    }
}

// TODO: Define full request shape when implementing useEditProfile
public record UpdateVolunteerProfileRequest;

// TODO: Define full request shape when implementing useEditOrganizationProfile
public record UpdateOrganizationProfileRequest;

public record VerifyCodeRequest(Guid UserId, string Code);

// TODO: Define full request shape when implementing useVolunteerOnboarding
public record OnboardVolunteerRequest;

// TODO: Define full request shape when implementing useOrganizationOnboarding
public record OnboardOrganizationRequest;
