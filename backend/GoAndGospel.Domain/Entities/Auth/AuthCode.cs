using GoAndGospel.Domain.Shared;

namespace GoAndGospel.Domain.Entities.Auth;
using System.Security.Cryptography; 

public class AuthCode
{
    public Email Email { get; private set; }
    public string CodeHash { get; private set; }
    public DateTime ExpiryAt { get; private set; }
    public int Attempts { get; private set; }
    public DateTime CreatedAtUtc { get; private set; } = DateTime.UtcNow;

    protected AuthCode()
    {
    }

    private AuthCode(Email email, string codeHash, DateTime expiryAt)
    {
        Email = email;
        CodeHash = codeHash;
        ExpiryAt = expiryAt;
        Attempts = 0;
        CreatedAtUtc = DateTime.UtcNow;
    }
    
    public static AuthCode Create(Email email, string codeHash, TimeSpan expiryWindow)
    {
        var authCode = new AuthCode(email, codeHash, DateTime.UtcNow.Add(expiryWindow));
        return authCode;
    }
    
    public static string CreateSixDigitCode()
    {
        return RandomNumberGenerator.GetString("0123456789", 6);
    }
}