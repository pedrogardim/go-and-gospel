using GoAndGospel.Api.Middlewares;
using GoAndGospel.Api.DependencyInjection;
using GoAndGospel.Api.Endpoints;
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

var api = app.MapGroup("/api");


api.MapGroup("/auth")
    .WithTags("Auth")
    .MapAuthEndpoints();

api.MapGroup("/applications")
    .WithTags("Applications")
    .RequireAuthorization()
    .MapApplicationEndpoints();

api.MapGroup("/profiles")
    .WithTags("Profiles")
    .RequireAuthorization()
    .MapProfileEndpoints();

api.MapGroup("/reference")
    .WithTags("ReferenceData")
    .MapReferenceDataEndpoints();

api.MapGroup("/opportunities")
    .WithTags("Opportunities")
    .RequireAuthorization()
    .MapOpportunityEndpoints();

api.MapGroup("/messages")
    .WithTags("Messages")
    .RequireAuthorization()
    .MapMessageEndpoints();

api.MapGroup("/home")
    .WithTags("Home")
    .RequireAuthorization()
    .MapHomeEndpoints();

app.UseHttpsRedirection();

app.UseMiddleware<ErrorCatcherMiddleware>();
app.Run();