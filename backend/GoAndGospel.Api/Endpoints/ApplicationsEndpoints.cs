using GoAndGospel.Application.Application;
using GoAndGospel.Application.Common;
using GoAndGospel.Application.Messages;
using GoAndGospel.Domain.Entities.Applications;
using Microsoft.AspNetCore.Mvc;

namespace GoAndGospel.Api.Endpoints;

public static class ApplicationsEndpoints
{
    public static RouteGroupBuilder MapApplicationEndpoints(this RouteGroupBuilder group)
    {
        group.MapGet("/", List);
        group.MapGet("/counts", GetCounts);
        group.MapGet("/by-opportunities", GetByOpportunities);
        group.MapGet("/{id:guid}", GetById);
        group.MapPost("/", SendApplication);
        group.MapPatch("/{id:guid}/status", UpdateStatus);
        group.MapGet("/{id:guid}/messages", GetMessages);
        group.MapPost("/{id:guid}/messages", SendMessage);

        return group;
    }

    private static async Task<IResult> List(IUserContext userContext, ApplicationService service)
    {
        var applications = await service.GetForUser(userContext.UserId);
        return Results.Ok(applications);
    }

    private static async Task<IResult> GetById(Guid id, ApplicationService service)
    {
        var application = await service.GetById(id);
        return application is not null ? Results.Ok(application) : Results.NotFound();
    }

    private static async Task<IResult> SendApplication(SendApplicationRequest request, ApplicationService service)
    {
        var application = await service.SendApplicationAsync(request);
        return Results.Created($"/api/applications/{application.Id}", application);
    }

    private static async Task<IResult> UpdateStatus(Guid id, UpdateApplicationStatusRequest request, ApplicationService service)
    {
        await service.UpdateStatusAsync(id, request.Status);
        return Results.NoContent();
    }

    private static async Task<IResult> GetByOpportunities([FromQuery] Guid[] opportunityIds, ApplicationService service)
    {
        var applications = await service.GetByOpportunityIdsAsync(opportunityIds);
        return Results.Ok(applications);
    }

    private static async Task<IResult> GetCounts([FromQuery] Guid[] opportunityIds, ApplicationService service)
    {
        var counts = await service.GetCountsByOpportunityIdsAsync(opportunityIds);
        return Results.Ok(counts);
    }

    private static async Task<IResult> GetMessages(Guid id, MessageService service)
    {
        var messages = await service.GetByApplicationIdAsync(id);
        return Results.Ok(messages);
    }

    private static async Task<IResult> SendMessage(Guid id, SendMessageRequest request, MessageService service)
    {
        var message = await service.SendAsync(id, request.Content);
        return Results.Created($"/api/applications/{id}/messages/{message.Id}", message);
    }
}

// TODO: Define full request shape when implementing useSendApplication
public record SendApplicationRequest;

public record UpdateApplicationStatusRequest(ApplicationStatus Status);

public record SendMessageRequest(string Content);
