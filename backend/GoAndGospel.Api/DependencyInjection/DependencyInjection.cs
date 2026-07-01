using System.Text.Json.Serialization;
using GoAndGospel.Api.Context;
using GoAndGospel.Api.Middlewares;
using GoAndGospel.Application.Common;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Identity.Web;

namespace GoAndGospel.Api.DependencyInjection;

public static class DependencyInjection
{
    public static IServiceCollection AddGoAndGospelApi(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddOpenApi();

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddMicrosoftIdentityWebApi(configuration.GetSection("AzureAd"));

        services.AddAuthorization();

        services.AddControllers()
            .AddJsonOptions(options =>
            {
                options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
                options.JsonSerializerOptions.IncludeFields = true;
                options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
            });

        services.AddScoped<IUserContext, UserContext>();
        services.AddScoped<UserTenantMiddleware>();
        services.AddScoped<ErrorCatcherMiddleware>();

        return services;
    }
}