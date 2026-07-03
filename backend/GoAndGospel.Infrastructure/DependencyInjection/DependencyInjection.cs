using GoAndGospel.Application.Interfaces;
using GoAndGospel.Infrastructure.Email;
using GoAndGospel.Infrastructure.Persistence;
using GoAndGospel.Infrastructure.Persistence.Interceptors;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.EntityFrameworkCore;

namespace GoAndGospel.Infrastructure.DependencyInjection;

public static class DependencyInjection
{
    public static IServiceCollection AddGoAndGospelInfrastructure(this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("GoAndGospelDatabase");

        services.AddDbContext<GoAndGospelDbContext>((sp, options) =>
        {
            options.UseNpgsql(connectionString, npgsqlOptions => { npgsqlOptions.UseNetTopologySuite(); })
                .UseSnakeCaseNamingConvention()
                .AddInterceptors(new UpdateTimestampsInterceptor());
        });

        services.AddScoped<IGoAndGospelDbContext, GoAndGospelDbContext>();
        services.AddScoped<IEmailService, EmailService>();

        return services;
    }
}