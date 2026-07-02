using GoAndGospel.Application.Common;
using GoAndGospel.Application.Interfaces;

namespace GoAndGospel.Application.Home;

public class HomeService(IGoAndGospelDbContext dbContext, IUserContext userContext)
{
    public Task<HomeMetrics> GetMetricsAsync()
    {
        // TODO: Implement — maps to useHomeMetrics
        throw new NotImplementedException();
    }
}
