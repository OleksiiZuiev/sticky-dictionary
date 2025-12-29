using StickyDictionary.Api.Features.Definitions;
using StickyDictionary.Api.Tests.TestUtilities;

namespace StickyDictionary.Api.Tests.Features.Definitions;

/// <summary>
/// Integration tests for the Definitions API endpoint.
/// Tests HTTP layer (routing, validation, serialization) with mocked LLM client.
/// </summary>
public class DefinitionsEndpointTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;
    private readonly HttpClient _client;

    public DefinitionsEndpointTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GetDefinition_WithValidWord_ReturnsOkWithDefinition()
    {
        // Arrange
        var word = "serendipity";
        var expectedDefinition = "The occurrence of events by chance in a happy or beneficial way.";
        _factory.FakeLlmClient.SetDefaultResponse(expectedDefinition);

        // Act
        var response = await _client.GetAsync($"/api/definitions?word={word}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var result = await response.Content.ReadFromJsonAsync<DefinitionResponse>();
        result.Should().NotBeNull();
        result!.Word.Should().Be(word);
        result.Definition.Should().Be(expectedDefinition);
    }

    [Fact]
    public async Task GetDefinition_WithEmptyWord_ReturnsBadRequest()
    {
        // Arrange
        var word = "";

        // Act
        var response = await _client.GetAsync($"/api/definitions?word={word}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task GetDefinition_WithoutWordParameter_ReturnsBadRequest()
    {
        // Arrange & Act
        var response = await _client.GetAsync("/api/definitions");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task GetDefinition_WithWhitespaceWord_ReturnsBadRequest()
    {
        // Arrange
        var word = "   ";

        // Act
        var response = await _client.GetAsync($"/api/definitions?word={word}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Theory]
    [InlineData("hello")]
    [InlineData("world")]
    [InlineData("test")]
    public async Task GetDefinition_WithDifferentWords_ReturnsCorrectWord(string word)
    {
        // Arrange
        _factory.FakeLlmClient.SetDefaultResponse("A test definition.");

        // Act
        var response = await _client.GetAsync($"/api/definitions?word={word}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var result = await response.Content.ReadFromJsonAsync<DefinitionResponse>();
        result!.Word.Should().Be(word);
    }

    [Fact]
    public async Task GetDefinition_ReturnsContentTypeJson()
    {
        // Arrange
        var word = "test";
        _factory.FakeLlmClient.SetDefaultResponse("A test definition.");

        // Act
        var response = await _client.GetAsync($"/api/definitions?word={word}");

        // Assert
        response.Content.Headers.ContentType?.MediaType.Should().Be("application/json");
    }
}
