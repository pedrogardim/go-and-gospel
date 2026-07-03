using GoAndGospel.Application.Interfaces;
using GoAndGospel.Domain.Entities.Auth;
using GoAndGospel.Domain.Exceptions;
using GoAndGospel.Domain.Shared;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace GoAndGospel.Application.Auth;

public class AuthService(IGoAndGospelDbContext dbContext, IEmailService emailService)
{
    public async Task SendCode(string toEmail)
    {
        var hasher = new PasswordHasher<object>();
        var originalCode = AuthCode.CreateSixDigitCode();
        
        var hashedCode = hasher.HashPassword(new object(), originalCode);
        
        var code = AuthCode.Create(Email.Create(toEmail), hashedCode,TimeSpan.FromMinutes(5));
        
        dbContext.AuthCodes.Update(code);
        await dbContext.SaveChangesAsync();

        await emailService.SendAuthCode(toEmail, originalCode);
    }
    
    public async Task<bool> AuthWithCode(string email, string inputCode)
    {
        var code = await dbContext.AuthCodes.FirstOrDefaultAsync(c => c.Email.Value == email);

        if (code == null)
            throw new UnauthorizedBusinessException("Invalid code");
        
        if(code.ExpiryAt < DateTime.UtcNow)
            throw new UnauthorizedBusinessException("Expired code");
            
        
        var hasher = new PasswordHasher<object>();
        
        var isValid = hasher.VerifyHashedPassword(new object(), code.CodeHash, inputCode);
        
        if (isValid != PasswordVerificationResult.Success)
            throw new UnauthorizedBusinessException("Invalid code");
        
        
        return true;
    }
}