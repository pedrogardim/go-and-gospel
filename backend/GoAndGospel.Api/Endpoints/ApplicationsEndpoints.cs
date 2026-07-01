namespace GoAndGospel.Api.Endpoints;

public static class ApplicationsEndpoints
{
    public static RouteGroupBuilder MapApplicationEndpoints(this RouteGroupBuilder group)
    {
        group.MapGet("/", Hello);

        return group;
    }

    public static string Hello()
    {
        return "Hi";
    }

}