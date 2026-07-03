using GoAndGospel.Application.Interfaces;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Configuration;
using MimeKit;

namespace GoAndGospel.Infrastructure.Email;

public class EmailService(IConfiguration configuration) : IEmailService
{
    public async Task SendAuthCode(string toEmail, string code)
    {
        var message = new MimeMessage();
        message.From.Add(new MailboxAddress("Go & Gospel", "hello@demomailtrap.co"));
        message.To.Add(new MailboxAddress("", toEmail));
        message.Subject = "Your Login Verification Code";

        message.Body = new TextPart("html")
        {
            Text = $"<h3>Welcome!</h3><p>Your one-time login code is: <b>{code}</b></p><p>It will expire in 5 minutes.</p>"
        };

        using var client = new SmtpClient();

        await client.ConnectAsync(
            configuration["Email:SmtpHost"]!,
            configuration.GetValue("Email:SmtpPort", 587),
            SecureSocketOptions.StartTls);
        
        await client.AuthenticateAsync(
            configuration["Email:Username"]!,
            configuration["Email:Password"]!);

        await client.SendAsync(message);
    }
}
