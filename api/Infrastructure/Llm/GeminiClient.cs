using GenerativeAI;
using Microsoft.Extensions.Options;

namespace StickyDictionary.Api.Infrastructure.Llm;

public class GeminiClient : ILlmClient
{
    private readonly GoogleAi _googleAi;

    public GeminiClient(IOptions<GeminiSettings> settings)
    {
        var geminiSettings = settings.Value;
        _googleAi = new GoogleAi(geminiSettings.ApiKey);
    }

    public async Task<string> GetCompletionAsync(string prompt, CancellationToken cancellationToken = default)
    {
        var model = _googleAi.CreateGenerativeModel("models/gemini-2.5-flash-lite");
        var response = await model.GenerateContentAsync(prompt);

        return response.Text() ?? string.Empty;
    }
}
