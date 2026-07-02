using GoAndGospel.Application.Messages;
using Microsoft.AspNetCore.Mvc;

namespace GoAndGospel.Api.Endpoints;

public static class MessagesEndpoints
{
    public static RouteGroupBuilder MapMessageEndpoints(this RouteGroupBuilder group)
    {
        group.MapGet("/unread-counts", GetUnreadCounts);

        return group;
    }

    private static async Task<IResult> GetUnreadCounts([FromQuery] Guid[] applicationIds, MessageService service)
    {
        var counts = await service.GetUnreadCountsAsync(applicationIds);
        return Results.Ok(counts);
    }
}
