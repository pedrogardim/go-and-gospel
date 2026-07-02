using GoAndGospel.Application.Common;
using GoAndGospel.Application.Interfaces;
using GoAndGospel.Domain.Entities.Messages;

namespace GoAndGospel.Application.Messages;

public class MessageService(IGoAndGospelDbContext dbContext, IUserContext userContext)
{
    public Task<List<Message>> GetByApplicationIdAsync(Guid applicationId)
    {
        // TODO: Implement — maps to useChatConnection (read)
        throw new NotImplementedException();
    }

    public Task<Message> SendAsync(Guid applicationId, string content)
    {
        // TODO: Implement — maps to useChatConnection (send)
        throw new NotImplementedException();
    }

    public Task<Dictionary<Guid, int>> GetUnreadCountsAsync(Guid[] applicationIds)
    {
        // TODO: Implement — maps to useUnreadMessageCounts
        throw new NotImplementedException();
    }
}
