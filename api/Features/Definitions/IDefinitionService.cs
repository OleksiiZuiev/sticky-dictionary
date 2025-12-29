namespace StickyDictionary.Api.Features.Definitions;

public interface IDefinitionService
{
    Task<string> GetDefinitionAsync(string word, CancellationToken cancellationToken = default);
}
