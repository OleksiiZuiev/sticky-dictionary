namespace StickyDictionary.Api.Services;

public interface IDefinitionService
{
    Task<string> GetDefinitionAsync(string word, CancellationToken cancellationToken = default);
}
