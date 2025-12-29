namespace StickyDictionary.Api.Infrastructure.Llm;

public interface ILlmClient
{
    Task<string> GetCompletionAsync(string prompt, CancellationToken cancellationToken = default);
}
