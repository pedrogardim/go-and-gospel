using GoAndGospel.Application.Common;
using GoAndGospel.Infrastructure.Persistence;
using Microsoft.Extensions.DependencyInjection;

namespace GoAndGospel.IntegrationTests.Setup;

public class BaseIntegrationTest : IClassFixture<IntegrationTestWebAppFactory>
{
    private readonly IServiceScope _scope;
    protected readonly GoAndGospelDbContext DbContext;
    protected readonly IUserContext UserContext;

    protected BaseIntegrationTest(IntegrationTestWebAppFactory factory)
    {
        _scope = factory.Services.CreateScope();
        DbContext = _scope.ServiceProvider.GetRequiredService<GoAndGospelDbContext>();
        UserContext = _scope.ServiceProvider.GetRequiredService<IUserContext>();

        UserContext.SetUser(factory.UserId, factory.TenantId, factory.UserEmail);
    }
}