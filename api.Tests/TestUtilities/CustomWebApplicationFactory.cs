using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using StickyDictionary.Api.Infrastructure.Llm;

namespace StickyDictionary.Api.Tests.TestUtilities;

/// <summary>
/// Custom WebApplicationFactory for integration testing.
/// Replaces ILlmClient with FakeLlmClient for deterministic testing.
/// </summary>
public class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    public FakeLlmClient FakeLlmClient { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureServices(services =>
        {
            // Remove the real LLM client registration
            services.RemoveAll<ILlmClient>();

            // Register our fake LLM client
            services.AddScoped<ILlmClient>(_ => FakeLlmClient);
        });
    }
}
