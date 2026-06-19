using GoAndGospel.Api.Middlewares;
using GoAndGospel.Api.DependencyInjection;
using GoAndGospel.Infrastructure.DependencyInjection;
using GoAndGospel.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services
    .AddGoAndGospelInfrastructure(builder.Configuration)
    .AddGoAndGospelApi(builder.Configuration);

var app = builder.Build();

if (app.Environment.IsDevelopment()) app.MapOpenApi();

using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var context = services.GetRequiredService<GoAndGospelDbContext>();

    await context.Database.MigrateAsync();
    // await DbInitializer.SeedAsync(context);
}

app.UseHttpsRedirection();

app.UseMiddleware<ErrorCatcherMiddleware>();
app.UseMiddleware<UserTenantMiddleware>();
app.MapControllers();
app.Run();