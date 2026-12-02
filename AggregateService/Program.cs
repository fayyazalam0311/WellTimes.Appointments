using AggregateService.Clients;
using AggregateService.Middleware;
using AggregateService.Models;
using AggregateService.Security;
using AggregateService.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Http.Resilience;
using Microsoft.IdentityModel.Tokens;
using System.Text;

var builder = WebApplication.CreateBuilder(args);

var jwtOptions = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>()
    ?? throw new InvalidOperationException("The 'Jwt' section is missing from configuration.");

var endpoints = builder.Configuration.GetSection(ServiceEndpointsOptions.SectionName).Get<ServiceEndpointsOptions>()
    ?? throw new InvalidOperationException("The 'Services' section is missing from configuration.");

var internalApiOptions = builder.Configuration.GetSection(InternalApiOptions.SectionName).Get<InternalApiOptions>()
    ?? throw new InvalidOperationException("The 'InternalApi' section is missing from configuration.");

if (internalApiOptions.ServiceKey.Length < 32)
{
    throw new InvalidOperationException("The 'InternalApi:ServiceKey' must be at least 32 characters long.");
}

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? Array.Empty<string>();

// ----- Services -----
builder.Services.AddControllers();
builder.Services.AddOpenApi(options =>
    options.AddDocumentTransformer<BearerSecuritySchemeTransformer>());

builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod());
});

builder.Services.Configure<InternalApiOptions>(builder.Configuration.GetSection(InternalApiOptions.SectionName));

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidIssuer = jwtOptions.Issuer,
            ValidateAudience = true,
            ValidAudience = jwtOptions.Audience,
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtOptions.SecretKey)),
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromSeconds(30),
            RoleClaimType = "role",
            NameClaimType = "name"
        };
    });

builder.Services.AddAuthorization();

builder.Services.AddHttpContextAccessor();
builder.Services.AddTransient<BearerTokenForwardingHandler>();
builder.Services.AddTransient<ServiceKeyHandler>();

Action<HttpStandardResilienceOptions> configureResilience = options =>
{
    options.Retry.MaxRetryAttempts = 2;
    options.Retry.Delay = TimeSpan.FromMilliseconds(300);
};

builder.Services
    .AddHttpClient<IAppointmentServiceClient, AppointmentServiceClient>(client =>
        client.BaseAddress = new Uri(endpoints.AppointmentServiceUrl))
    .AddHttpMessageHandler<BearerTokenForwardingHandler>()
    .AddStandardResilienceHandler(configureResilience);

builder.Services
    .AddHttpClient<IAuthServiceClient, AuthServiceClient>(client =>
        client.BaseAddress = new Uri(endpoints.AuthServiceUrl))
    .AddHttpMessageHandler<ServiceKeyHandler>()
    .AddStandardResilienceHandler(configureResilience);

builder.Services.AddScoped<IAppointmentAggregationService, AppointmentAggregationService>();

builder.Services.AddHealthChecks();

var app = builder.Build();

// ----- Pipeline -----
app.UseMiddleware<ExceptionHandlingMiddleware>();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/openapi/v1.json", "Aggregate Service v1");
    });
}

app.UseHttpsRedirection();
app.UseCors("Frontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHealthChecks("/health");

app.Run();