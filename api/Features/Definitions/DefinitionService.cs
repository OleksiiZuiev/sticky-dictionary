using StickyDictionary.Api.Infrastructure.Llm;

namespace StickyDictionary.Api.Features.Definitions;

public class DefinitionService : IDefinitionService
{
    private readonly ILlmClient _llmClient;

    public DefinitionService(ILlmClient llmClient)
    {
        _llmClient = llmClient;
    }

    public async Task<string> GetDefinitionAsync(string word, CancellationToken cancellationToken = default)
    {
        var prompt = $"Define the word \"{word}\" in 1-2 sentences.";
        return await _llmClient.GetCompletionAsync(prompt, cancellationToken);
    }
}
