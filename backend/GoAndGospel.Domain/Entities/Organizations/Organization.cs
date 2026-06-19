using GoAndGospel.Domain.Base;
using GoAndGospel.Domain.Entities.Users;
using GoAndGospel.Domain.Exceptions;
using NetTopologySuite.Geometries;

namespace GoAndGospel.Domain.Entities.Organizations;

public class Organization : Entity
{
    public Guid UserId { get; private set; }
    public virtual User User { get; private set; }
    
    public string Name { get; private set; }
    public string Website { get; private set; }
    public string TaxCode { get; private set; }
    public string? ProfilePictureUrl { get; private set; }
    public string Bio { get; private set; }
    
    public string Address { get; private set; }
    public Location Location { get; private set; }
    public string? ReferencePoint { get; private set; }
    
    public bool IsVerified { get; private set; }
    
    protected Organization()
    {
    }

    private Organization(
        Guid id,
        Guid userId,
        string name,
        string website,
        string taxCode,
        string? profilePictureUrl,
        string bio,
        string address,
        Location location,
        string? referencePoint) : base(id)
    {
        if (userId == Guid.Empty)
            throw new BusinessRuleException("UserId is mandatory");

        if (string.IsNullOrWhiteSpace(name))
            throw new BusinessRuleException("Name is mandatory");

        UserId = userId;
        Name = name;
        Website = website;
        TaxCode = taxCode;
        ProfilePictureUrl = profilePictureUrl;
        Bio = bio;
        Address = address;
        Location = location;
        ReferencePoint = referencePoint;

        IsVerified = false;
    }

    public static Organization Create(
        Guid userId,
        string name,
        string address,
        Location location,
        string website = "",
        string taxCode = "",
        string? profilePictureUrl = null,
        string bio = "",
        string? referencePoint = null)
    {
        var id = Guid.CreateVersion7();

        var organization = new Organization(
            id,
            userId,
            name,
            website,
            taxCode,
            profilePictureUrl,
            bio,
            address,
            location,
            referencePoint);

        return organization;
    }
}