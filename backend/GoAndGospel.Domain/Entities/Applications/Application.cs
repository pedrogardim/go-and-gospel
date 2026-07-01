using GoAndGospel.Domain.Base;
using GoAndGospel.Domain.Entities.Messages;
using GoAndGospel.Domain.Entities.Opportunities;
using GoAndGospel.Domain.Entities.Volunteers;

namespace GoAndGospel.Domain.Entities.Applications;

public class Application : Entity 
{
    public Guid OpportunityId { get; private set; }
    public virtual Opportunity Opportunity { get; private set; }
    
    public Guid VolunteerId { get; private set; }
    public virtual Volunteer Volunteer { get; private set; }

    public ApplicationStatus Status { get; private set; }
    
    public string ApplicationMessage { get; private set; }
    
    public virtual List<Message> Messages { get; private set; }
    
    protected Application()
    {
    }

    private Application(Guid id, Guid opportunityId, Guid volunteerId, ApplicationStatus status, string applicationMessage) : base(id)
    {
        OpportunityId = opportunityId;
        VolunteerId = volunteerId;
        Status = status;
        ApplicationMessage = applicationMessage;
    }

    public static Application Create(Guid opportunityId, Guid volunteerId, string applicationMessage)
    {
        var id = Guid.CreateVersion7();
        var application = new Application(id, opportunityId, volunteerId, ApplicationStatus.Pending, applicationMessage);
        return application;
    }
}