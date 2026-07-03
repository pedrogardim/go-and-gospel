namespace GoAndGospel.Application.Interfaces;

public interface IEmailService
{
    public Task SendAuthCode(string toEmail, string code);
}