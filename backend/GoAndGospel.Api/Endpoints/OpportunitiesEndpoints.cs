using GoAndGospel.Application.Application;
using GoAndGospel.Application.Opportunities;

namespace GoAndGospel.Api.Endpoints;

public static class OpportunitiesEndpoints
{
    public static RouteGroupBuilder MapOpportunityEndpoints(this RouteGroupBuilder group)
    {
        group.MapGet("/explore", Explore);
        group.MapGet("/favorites", GetUserFavorites);
        group.MapGet("/", List);
        group.MapGet("/{id:guid}", GetById);
        group.MapGet("/{id:guid}/applications", GetApplicationsForOpportunity);
        group.MapPost("/", Create);
        group.MapPut("/{id:guid}", Update);
        group.MapDelete("/{id:guid}", Deactivate);
        group.MapPatch("/{id:guid}/active", ToggleActive);
        group.MapPost("/{id:guid}/favorite", ToggleFavorite);

        return group;
    }

    private static async Task<IResult> GetById(Guid id, OpportunityService service)
    {
        var opportunity = await service.GetByIdAsync(id);
        return opportunity is not null ? Results.Ok(opportunity) : Results.NotFound();
    }

    private static async Task<IResult> List(OpportunityListMode mode, OpportunityService service)
    {
        var opportunities = await service.ListAsync(mode);
        return Results.Ok(opportunities);
    }

    private static async Task<IResult> Explore(
        [AsParameters] ExploreOpportunitiesQuery query,
        OpportunityService service)
    {
        var opportunities = await service.ExploreAsync(query);
        return Results.Ok(opportunities);
    }

    private static async Task<IResult> Create(CreateOpportunityRequest request, OpportunityService service)
    {
        var opportunity = await service.CreateAsync(request);
        return Results.Created($"/api/opportunities/{opportunity.Id}", opportunity);
    }

    private static async Task<IResult> Update(Guid id, UpdateOpportunityRequest request, OpportunityService service)
    {
        var opportunity = await service.UpdateAsync(id, request);
        return Results.Ok(opportunity);
    }

    private static async Task<IResult> Deactivate(Guid id, OpportunityService service)
    {
        await service.DeactivateAsync(id);
        return Results.NoContent();
    }

    private static async Task<IResult> ToggleActive(Guid id, OpportunityService service)
    {
        var isActive = await service.ToggleActiveAsync(id);
        return Results.Ok(new { isActive });
    }

    private static async Task<IResult> GetUserFavorites(OpportunityService service)
    {
        var favorites = await service.GetUserFavoritesAsync();
        return Results.Ok(favorites);
    }

    private static async Task<IResult> ToggleFavorite(Guid id, OpportunityService service)
    {
        var isFavorited = await service.ToggleFavoriteAsync(id);
        return Results.Ok(new { isFavorited });
    }

    private static async Task<IResult> GetApplicationsForOpportunity(Guid id, ApplicationService service)
    {
        var applications = await service.GetApplicationsForOpportunityAsync(id);
        return Results.Ok(applications);
    }
}

// TODO: Define full request shape when implementing useOpportunityCreation
public record CreateOpportunityRequest;

// TODO: Define full request shape when implementing useOpportunityEdit
public record UpdateOpportunityRequest;
