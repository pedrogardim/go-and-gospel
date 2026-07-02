using GoAndGospel.Application.ReferenceData;

namespace GoAndGospel.Api.Endpoints;

public static class ReferenceDataEndpoints
{
    public static RouteGroupBuilder MapReferenceDataEndpoints(this RouteGroupBuilder group)
    {
        group.MapGet("/volunteer-skills", GetVolunteerSkills);
        group.MapGet("/organization-areas", GetOrganizationAreas);

        return group;
    }

    private static async Task<IResult> GetVolunteerSkills(ReferenceDataService service)
    {
        var skills = await service.GetVolunteerSkillsAsync();
        return Results.Ok(skills);
    }

    private static async Task<IResult> GetOrganizationAreas(ReferenceDataService service)
    {
        var areas = await service.GetOrganizationAreasAsync();
        return Results.Ok(areas);
    }
}
