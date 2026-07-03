using System.Text.Json.Serialization;
using GoAndGospel.Api.Context;
using GoAndGospel.Api.Middlewares;
using GoAndGospel.Application.Application;
using GoAndGospel.Application.Auth;
using GoAndGospel.Application.Common;
using GoAndGospel.Application.Home;
using GoAndGospel.Application.Messages;
using GoAndGospel.Application.Opportunities;
using GoAndGospel.Application.Profiles;
using GoAndGospel.Application.ReferenceData;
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
        services.AddScoped<ErrorCatcherMiddleware>();

        services.AddScoped<AuthService>();
        services.AddScoped<ApplicationService>();
        services.AddScoped<OpportunityService>();
        services.AddScoped<ProfileService>();
        services.AddScoped<ReferenceDataService>();
        services.AddScoped<MessageService>();
        services.AddScoped<HomeService>();

        return services;
    }
}