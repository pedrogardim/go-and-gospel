using GoAndGospel.Application.Auth;

namespace GoAndGospel.Api.Endpoints;

public static class AuthEndpoints
{
    public static RouteGroupBuilder MapAuthEndpoints(this RouteGroupBuilder group)
    {
        group.MapPost("/send-code", SendCode);
        group.MapPost("/token", AuthWithCode);
        return group;
    }

    private static async Task<IResult> SendCode(SendCodeRequest request, AuthService authService)
    {
        await authService.SendCode(request.Email);
        return Results.Ok();
    }
    
    private static async Task<IResult> AuthWithCode(AuthWithCodeRequest request, AuthService authService)
    {
        var result = await authService.AuthWithCode(request.Email, request.Code);
        return Results.Ok(result);
    }
}

public record SendCodeRequest(string Email);

public record AuthWithCodeRequest(string Email, string Code);
