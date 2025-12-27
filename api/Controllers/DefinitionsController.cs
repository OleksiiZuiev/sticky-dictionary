using Microsoft.AspNetCore.Mvc;
using StickyDictionary.Api.Models;

namespace StickyDictionary.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DefinitionsController : ControllerBase
{
    [HttpGet]
    public ActionResult<DefinitionResponse> GetDefinition([FromQuery] string word)
    {
        if (string.IsNullOrWhiteSpace(word))
        {
            return BadRequest("Word cannot be empty");
        }

        var hardcodedDefinition = $"This is a placeholder definition for \"{word}\". Real definitions coming soon!";

        return Ok(new DefinitionResponse(word, hardcodedDefinition));
    }
}
