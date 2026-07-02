using GoAndGospel.Domain.Shared;

namespace GoAndGospel.Domain.Entities.Auth;

public class AuthCode
{
    public Email Email { get; private set; }
    public string CodeHash { get; private set; }
    public DateTime ExpiryAt { get; private set; }
    public int Attempts { get; private set; }
    public DateTime CreatedAtUtc { get; private set; } = DateTime.UtcNow;
}