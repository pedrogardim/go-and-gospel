using GoAndGospel.Application.Interfaces;

namespace GoAndGospel.Infrastructure.Persistence.UnitOfWork;

public class UnitOfWork(GoAndGospelDbContext context) : IUnitOfWork
{
    public async Task<int> CommitAsync(CancellationToken cancellationToken = default)
    {
        return await context.SaveChangesAsync(cancellationToken);
    }

    public void Dispose()
    {
        context.Dispose();
    }
}