using Microsoft.AspNetCore.Mvc;
using StickyDictionary.Api.Models;
using StickyDictionary.Api.Services;

namespace StickyDictionary.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DefinitionsController : ControllerBase
{
    private readonly IDefinitionService _definitionService;

    public DefinitionsController(IDefinitionService definitionService)
    {
        _definitionService = definitionService;
    }

    [HttpGet]
    public async Task<ActionResult<DefinitionResponse>> GetDefinition(
        [FromQuery] string word,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(word))
        {
            return BadRequest("Word cannot be empty");
        }

        var definition = await _definitionService.GetDefinitionAsync(word, cancellationToken);

        return Ok(new DefinitionResponse(word, definition));
    }
}
