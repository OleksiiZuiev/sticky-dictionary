using GenerativeAI;
using Microsoft.Extensions.Options;
using StickyDictionary.Api.Configuration;

namespace StickyDictionary.Api.Services;

public class GeminiClient : ILlmClient
{
    private readonly GeminiSettings _settings;

    public GeminiClient(IOptions<GeminiSettings> settings)
    {
        _settings = settings.Value;
    }

    public async Task<string> GetCompletionAsync(string prompt, CancellationToken cancellationToken = default)
    {
        var googleAI = new GoogleAi(_settings.ApiKey);
        var model = googleAI.CreateGenerativeModel("models/gemini-2.5-flash-lite");
        var response = await model.GenerateContentAsync(prompt);

        return response.Text() ?? string.Empty;
    }
}
