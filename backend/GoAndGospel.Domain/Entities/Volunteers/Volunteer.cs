using GoAndGospel.Domain.Base;
using GoAndGospel.Domain.Entities.Users;
using GoAndGospel.Domain.Exceptions;
using GoAndGospel.Domain.Shared;

namespace GoAndGospel.Domain.Entities.Volunteers;

public class Volunteer : Entity
{
    public Guid UserId { get; private set; }
    public virtual User User { get; private set; }
    
    public string FullName { get; private set; }
    public DateTime BirthDate { get; private set; }
    
    public Gender Gender { get; private set; }
    public string? ProfilePictureUrl { get; private set; }
    public string? Bio { get; private set; }
    public string? Phone { get; private set; }
    
    public string? City { get; private set; }
    public string? State { get; private set; }
    public string? Country { get; private set; }
    
    public bool IsVerified { get; private set; }

    protected Volunteer()
    {
    }

    private Volunteer(
        Guid id,
        Guid userId,
        string fullName,
        DateTime birthDate,
        Gender gender,
        string? profilePictureUrl,
        string bio,
        string phone,
        string city,
        string state,
        string country) : base(id)
    {
        if (userId == Guid.Empty)
            throw new BusinessRuleException("UserId is mandatory");

        if (string.IsNullOrWhiteSpace(fullName))
            throw new BusinessRuleException("FullName is mandatory");

        UserId = userId;
        FullName = fullName;
        BirthDate = birthDate;
        Gender = gender;
        ProfilePictureUrl = profilePictureUrl;
        Bio = bio;
        Phone = phone;
        City = city;
        State = state;
        Country = country;

        IsVerified = false;
    }

    public static Volunteer Create(
        Guid userId,
        string fullName,
        DateTime birthDate = default,
        Gender gender = default,
        string? profilePictureUrl = null,
        string bio = "",
        string phone = "",
        string city = "",
        string state = "",
        string country = "")
    {
        var id = Guid.CreateVersion7();

        var volunteer = new Volunteer(
            id,
            userId,
            fullName,
            birthDate,
            gender,
            profilePictureUrl,
            bio,
            phone,
            city,
            state,
            country);

        return volunteer;
    }
}