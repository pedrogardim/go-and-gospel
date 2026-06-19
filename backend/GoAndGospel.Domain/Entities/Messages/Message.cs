using GoAndGospel.Domain.Base;
using GoAndGospel.Domain.Entities.Applications;
using GoAndGospel.Domain.Entities.Users;

namespace GoAndGospel.Domain.Entities.Messages;

public class Message : Entity
{
    public Guid SenderId { get; private set; }
    public virtual User Sender { get; private set; }
    
    public Guid ReceiverId { get; private set; }
    public virtual User Receiver { get; private set; }
    
    public Guid ApplicationId { get; private set; }
    public virtual Application Application { get; private set; }
    
    public string Content { get; private set; }
    
    public DateTime ReadAt { get; private set; }
    
    protected Message()
    {
    }

    private Message(Guid id, Guid senderId, Guid receiverId, Guid applicationId, string content) : base(id)
    {
        SenderId = senderId;
        ReceiverId = receiverId;
        ApplicationId = applicationId;
        Content = content;
    }

    public static Message Create(Guid senderId, Guid receiverId, Guid applicationId, string content)
    {
        var id = Guid.CreateVersion7();
        var message = new Message(id,  senderId, receiverId, applicationId, content);
        return message;
    }
}