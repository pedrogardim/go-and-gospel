using GoAndGospel.Application.Home;

namespace GoAndGospel.Api.Endpoints;

public static class HomeEndpoints
{
    public static RouteGroupBuilder MapHomeEndpoints(this RouteGroupBuilder group)
    {
        group.MapGet("/metrics", GetMetrics);

        return group;
    }

    private static async Task<IResult> GetMetrics(HomeService service)
    {
        var metrics = await service.GetMetricsAsync();
        return Results.Ok(metrics);
    }
}
