using GoAndGospel.Domain.Base;
using GoAndGospel.Domain.Exceptions;
using GoAndGospel.Domain.Shared;

namespace GoAndGospel.Domain.Entities.Users;

public class User : Entity
{
    public Email Email { get; private set; }
    public string FullName { get; private set; }


    protected User()
    {
    }

    private User(Guid id, Email email, string fullName) : base(id)
    {
        if (string.IsNullOrWhiteSpace(fullName))
            throw new BusinessRuleException("FullName is mandatory");
        
        Email = email;
        FullName = fullName;
    }

    public static User Create(Email email, string fullName)
    {
        var id = Guid.CreateVersion7();
        var user = new User(id, email, fullName);
        return user;
    }
}