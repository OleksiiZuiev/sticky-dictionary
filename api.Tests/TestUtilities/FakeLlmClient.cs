using StickyDictionary.Api.Infrastructure.Llm;

namespace StickyDictionary.Api.Tests.TestUtilities;

/// <summary>
/// Fake LLM client for testing purposes. Returns predictable, deterministic responses.
/// </summary>
public class FakeLlmClient : ILlmClient
{
    private readonly Dictionary<string, string> _responses = new();
    private string? _defaultResponse;

    public Task<string> GetCompletionAsync(string prompt, CancellationToken cancellationToken = default)
    {
        // Check if we have a configured response for this exact prompt
        if (_responses.TryGetValue(prompt, out var response))
        {
            return Task.FromResult(response);
        }

        // Use default response if configured
        if (_defaultResponse != null)
        {
            return Task.FromResult(_defaultResponse);
        }

        // Fallback: generate a response based on the prompt
        // This extracts the word from the definition prompt format
        var word = ExtractWordFromPrompt(prompt);
        return Task.FromResult($"A {word} is a test definition.");
    }

    /// <summary>
    /// Configure a specific response for a given prompt
    /// </summary>
    public void SetResponse(string prompt, string response)
    {
        _responses[prompt] = response;
    }

    /// <summary>
    /// Configure a default response for any prompt
    /// </summary>
    public void SetDefaultResponse(string response)
    {
        _defaultResponse = response;
    }

    private static string ExtractWordFromPrompt(string prompt)
    {
        // Expected format: "Define the word "{word}" in 1-2 sentences."
        var start = prompt.IndexOf('"');
        var end = prompt.IndexOf('"', start + 1);

        if (start >= 0 && end > start)
        {
            return prompt.Substring(start + 1, end - start - 1);
        }

        return "unknown";
    }
}
