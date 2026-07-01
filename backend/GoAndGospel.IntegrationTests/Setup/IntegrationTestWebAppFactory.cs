using GoAndGospel.Infrastructure.Persistence;
using GoAndGospel.Infrastructure.Persistence.Interceptors;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Testcontainers.PostgreSql;
using GoAndGospel.Domain.Entities.Users;
using GoAndGospel.Domain.Shared;

namespace GoAndGospel.IntegrationTests.Setup;

public class IntegrationTestWebAppFactory : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly PostgreSqlContainer _dbContainer =
        new PostgreSqlBuilder("postgis/postgis:15-3.3").Build();

    public Guid UserId;
    public Guid TenantId;
    public string UserEmail;

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            var descriptor = services
                .SingleOrDefault(d => d.ServiceType == typeof(IDbContextOptionsConfiguration<GoAndGospelDbContext>));

            if (descriptor is not null)
                services.Remove(descriptor);

            services.AddDbContext<GoAndGospelDbContext>((container, options) =>
            {
                options.UseNpgsql(_dbContainer.GetConnectionString(),
                        npgsqlOptions => { npgsqlOptions.UseNetTopologySuite(); })
                    .UseSnakeCaseNamingConvention()
                    .AddInterceptors(new UpdateTimestampsInterceptor());
            });
        });

        builder.UseEnvironment("Development");
    }

    public async Task InitializeAsync()
    {
        await _dbContainer.StartAsync();
        await InitializeDatabase();
    }

    public new Task DisposeAsync()
    {
        return _dbContainer.StopAsync();
    }

    private async Task InitializeDatabase()
    {
        using var scope = Services.CreateScope();

        var dbContext = scope.ServiceProvider.GetRequiredService<GoAndGospelDbContext>();

        await dbContext.Database.MigrateAsync();

        var testUser = User.Create(
            Email.Create("user@mail.com"),
            "User"
        );

        await dbContext.Users.AddAsync(testUser);
        await dbContext.SaveChangesAsync();

        UserId = testUser.Id;
        UserEmail = testUser.Email.Value;
    }
}