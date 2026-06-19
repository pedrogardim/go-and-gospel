using GoAndGospel.Domain.Base;
using GoAndGospel.Domain.Entities.Organizations;
using NetTopologySuite.Geometries;

namespace GoAndGospel.Domain.Entities.Opportunities;

public class Opportunity : Entity 
{
    public Guid OrganizationId { get; private set; }
    public virtual Organization Organization { get; private set; }
    
    public string Title { get; private set; }
    public string Description { get; private set; }
    
    public string Address { get; private set; }
    public Location Location { get; private set; }
    
    // TODO
    public List<Guid> Requirements { get; private set; }
    
    public DateTime StartDate { get; private set; }
    public OpportunityPeriod Period { get; private set; }
    
    public DateTime? EndDate { get; private set; }

    public int Duration { get; private set; }
    public int Vacancies { get; private set; }
    
    public List<string> ImagesUrl { get; private set; }
    
    public string CountryName { get; private set; }
    public string ApplicationMessage { get; private set; }
    
    public bool IsApproved { get; private set; }
    public bool IsActive { get; private set; }

    // Optional, let's see if we need those
    public string? ContactName { get; private set; }
    public string? ContactEmail { get; private set; }
    public string? ContactPhone { get; private set; }

  protected Opportunity()
    {
    }

    private Opportunity(
        Guid id,
        Guid organizationId,
        string title,
        string description,
        string address,
        Location location,
        List<Guid> requirements,
        DateTime startDate,
        OpportunityPeriod period,
        DateTime? endDate,
        int duration,
        int vacancies,
        List<string> imagesUrl,
        string countryName,
        string applicationMessage,
        string? contactName,
        string? contactEmail,
        string? contactPhone) : base(id)
    {
        OrganizationId = organizationId;
        Title = title;
        Description = description;
        Address = address;
        Location = location;
        Requirements = requirements;
        StartDate = startDate;
        Period = period;
        EndDate = endDate;
        Duration = duration;
        Vacancies = vacancies;
        ImagesUrl = imagesUrl;
        CountryName = countryName;
        ApplicationMessage = applicationMessage;
        ContactName = contactName;
        ContactEmail = contactEmail;
        ContactPhone = contactPhone;

        IsApproved = false;
        IsActive = true;
    }

    public static Opportunity Create(
        Guid organizationId,
        string title,
        string description,
        string address,
        Location location,
        List<Guid> requirements,
        DateTime startDate,
        OpportunityPeriod period,
        DateTime? endDate,
        int duration,
        int vacancies,
        List<string> imagesUrl,
        string countryName,
        string applicationMessage,
        string? contactName = null,
        string? contactEmail = null,
        string? contactPhone = null)
    {
        var id = Guid.CreateVersion7();

        var opportunity = new Opportunity(
            id,
            organizationId,
            title,
            description,
            address,
            location,
            requirements,
            startDate,
            period,
            endDate,
            duration,
            vacancies,
            imagesUrl,
            countryName,
            applicationMessage,
            contactName,
            contactEmail,
            contactPhone);

        return opportunity;
    }
}