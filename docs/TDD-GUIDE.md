# Test-Driven Development (TDD) Guide

This guide provides practical instructions for using TDD in the Sticky Dictionary project.

## Table of Contents

1. [Quick Start](#quick-start)
2. [The Red-Green-Refactor Cycle](#the-red-green-refactor-cycle)
3. [Running Tests](#running-tests)
4. [Writing API Tests](#writing-api-tests)
5. [Writing Web Component Tests](#writing-web-component-tests)
6. [Best Practices](#best-practices)
7. [Common Patterns](#common-patterns)

---

## Quick Start

### Running All Tests

```bash
# From repository root
pnpm test              # Run all tests (API + Web)

# Individual test suites
pnpm test:api          # .NET API integration tests
pnpm test:web          # Web component tests
```

### Watch Mode for TDD

```bash
# Web tests with hot reload
pnpm test:web:watch

# Web tests with UI
pnpm test:web:ui
```

---

## The Red-Green-Refactor Cycle

TDD follows a three-step cycle:

### 🔴 RED: Write a Failing Test

Start with the desired behavior. Write a test that defines success.

**Example:**
```csharp
[Fact]
public async Task GetDefinition_WithValidWord_ReturnsOkWithDefinition()
{
    // Arrange
    var word = "serendipity";

    // Act
    var response = await _client.GetAsync($"/api/definitions?word={word}");

    // Assert
    response.StatusCode.Should().Be(HttpStatusCode.OK);
}
```

**Run the test** - it should **FAIL** (red). If it passes immediately, the test is wrong!

### 🟢 GREEN: Make It Pass

Write the minimal code needed to make the test pass. Don't worry about elegance yet.

**Run the test** - it should **PASS** (green).

### 🔵 REFACTOR: Improve the Code

Clean up duplication, improve names and structure while keeping tests green.

**Run tests** - they should **STAY GREEN**.

### ↻ REPEAT

Add the next small behavior and start at RED again.

---

## Running Tests

### API Tests (.NET)

```bash
# Run all API tests
dotnet test api.Tests

# Run with detailed output
dotnet test api.Tests --verbosity normal

# Run specific test
dotnet test api.Tests --filter GetDefinition_WithValidWord_ReturnsOkWithDefinition

# Run tests in a category
dotnet test api.Tests --filter Category=Integration
```

**Speed:** ~200-500ms per test (in-memory HTTP server)

### Web Tests (Vitest)

```bash
# Run once
pnpm test:web

# Watch mode (re-runs on file changes)
pnpm test:web:watch

# UI mode (interactive test runner)
pnpm test:web:ui

# Run specific test file
pnpm --filter web test App.test.tsx

# Run tests matching pattern
pnpm --filter web test -- --grep="Initial Render"
```

**Speed:** ~10-200ms per test (depending on complexity)

---

## Writing API Tests

### Setup

API tests use `WebApplicationFactory` to spin up an in-memory HTTP server with mocked dependencies.

**File structure:**
```
api.Tests/
├── Features/
│   └── Definitions/
│       └── DefinitionsEndpointTests.cs
├── TestUtilities/
│   ├── CustomWebApplicationFactory.cs
│   └── FakeLlmClient.cs
└── Usings.cs
```

### Example Test Class

```csharp
using StickyDictionary.Api.Features.Definitions;
using StickyDictionary.Api.Tests.TestUtilities;

namespace StickyDictionary.Api.Tests.Features.Definitions;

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
        var expectedDefinition = "The occurrence of events by chance in a happy way.";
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

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData(null)]
    public async Task GetDefinition_WithInvalidWord_ReturnsBadRequest(string word)
    {
        // Act
        var response = await _client.GetAsync($"/api/definitions?word={word}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }
}
```

### Custom Test Responses

```csharp
// Set a specific response for exact prompt match
_factory.FakeLlmClient.SetResponse(
    "Define the word \"test\" in 1-2 sentences.",
    "Custom test definition."
);

// Set default response for any prompt
_factory.FakeLlmClient.SetDefaultResponse("Default test definition.");
```

### Testing Different Status Codes

```csharp
[Theory]
[InlineData(HttpStatusCode.OK)]
[InlineData(HttpStatusCode.BadRequest)]
[InlineData(HttpStatusCode.InternalServerError)]
public async Task Endpoint_ReturnsExpectedStatusCode(HttpStatusCode expectedStatus)
{
    // Arrange & Act & Assert
}
```

---

## Writing Web Component Tests

### Setup

Web tests use Vitest + React Testing Library + MSW (Mock Service Worker).

**File structure:**
```
web/src/
├── App.tsx
├── App.test.tsx
└── test/
    ├── setup.ts
    └── mocks/
        ├── handlers.ts
        └── server.ts
```

### Example Component Test

```typescript
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import App from './App'

describe('App Component', () => {
  it('displays definition after user searches', async () => {
    // Arrange
    const user = userEvent.setup()
    render(<App />)

    // Act
    const input = screen.getByPlaceholderText('Enter a word to define...')
    const button = screen.getByRole('button', { name: /define/i })

    await user.type(input, 'hello')
    await user.click(button)

    // Assert
    await waitFor(() => {
      expect(screen.getByText(/test definition/i)).toBeInTheDocument()
    })
  })
})
```

### Testing User Interactions

```typescript
// Typing
await user.type(input, 'hello')

// Clicking
await user.click(button)

// Pressing keys
await user.keyboard('{Enter}')

// Clearing input
await user.clear(input)
```

### Querying Elements

```typescript
// By role (preferred)
screen.getByRole('button', { name: /define/i })
screen.getByRole('textbox')

// By placeholder text
screen.getByPlaceholderText('Enter a word to define...')

// By text content
screen.getByText('Sticky Dictionary')

// By test ID (use sparingly)
screen.getByTestId('definition-result')

// Query (returns null if not found)
screen.queryByText('Not there')

// Find (async, waits for element)
await screen.findByText('Async content')
```

### Mocking API Responses

#### Custom Response for Specific Test

```typescript
import { http, HttpResponse } from 'msw'
import { server } from './test/mocks/server'

it('shows specific definition', async () => {
  server.use(
    http.get('http://localhost:5000/api/definitions', ({ request }) => {
      const url = new URL(request.url)
      const word = url.searchParams.get('word')

      return HttpResponse.json({
        word,
        definition: 'Custom test definition for this test only.',
      })
    })
  )

  // ... test code
})
```

#### Simulating Errors

```typescript
// HTTP error (400, 500, etc.)
server.use(
  http.get('http://localhost:5000/api/definitions', () => {
    return HttpResponse.json(
      { error: 'Server error' },
      { status: 500 }
    )
  })
)

// Network error
server.use(
  http.get('http://localhost:5000/api/definitions', () => {
    return HttpResponse.error()
  })
)
```

#### Simulating Slow Network

```typescript
import { delay } from 'msw'

server.use(
  http.get('http://localhost:5000/api/definitions', async () => {
    await delay(1000) // 1 second delay
    return HttpResponse.json({ word: 'test', definition: 'Delayed response' })
  })
)
```

---

## Best Practices

### 1. Write Tests First

Always write the test **before** writing the implementation code. This ensures:
- You think about the API/interface before implementation
- Tests actually fail when they should
- You don't write untested code

### 2. Test Behavior, Not Implementation

**❌ Bad** (tests implementation details):
```typescript
it('sets loading state to true', () => {
  // Testing internal state
})
```

**✅ Good** (tests user-visible behavior):
```typescript
it('shows loading indicator while fetching', () => {
  // Testing what user sees
})
```

### 3. Use Descriptive Test Names

Test names should describe the behavior being tested.

**Format:** `[Method/Feature]_[Scenario]_[ExpectedBehavior]`

**Examples:**
- `GetDefinition_WithValidWord_ReturnsOkWithDefinition`
- `SearchButton_WhenInputEmpty_IsDisabled`
- `App_OnNetworkError_ShowsErrorMessage`

### 4. Arrange-Act-Assert Pattern

Structure tests clearly:

```typescript
it('does something', async () => {
  // Arrange - Set up test data and conditions
  const user = userEvent.setup()
  render(<App />)

  // Act - Perform the action being tested
  await user.click(button)

  // Assert - Verify the expected outcome
  expect(result).toBe(expected)
})
```

### 5. Keep Tests Independent

Each test should be able to run in isolation. Don't rely on test execution order.

**❌ Bad:**
```typescript
let sharedState

it('test1', () => {
  sharedState = 'something'
})

it('test2', () => {
  expect(sharedState).toBe('something') // Depends on test1
})
```

**✅ Good:**
```typescript
it('test1', () => {
  const state = 'something'
  // ... test code
})

it('test2', () => {
  const state = 'something' // Independent setup
  // ... test code
})
```

### 6. Test One Thing at a Time

Each test should verify one specific behavior.

**❌ Bad:**
```typescript
it('tests everything', () => {
  // Tests input, button, API call, rendering, error handling...
})
```

**✅ Good:**
```typescript
it('enables button when input has text', () => { ... })
it('fetches definition when button clicked', () => { ... })
it('displays error when API fails', () => { ... })
```

### 7. Use Test Data Builders

For complex test data, use helper functions:

```csharp
// Test data builder
private static DefinitionRequest ValidRequest(string word = "test") =>
    new DefinitionRequest { Word = word };

[Fact]
public async Task Test()
{
    var request = ValidRequest(word: "serendipity");
    // ... test code
}
```

### 8. Mock Only What You Need

Don't mock everything. Only mock:
- External dependencies (APIs, LLM clients)
- Slow operations
- Non-deterministic behavior

**In this project:**
- ✅ Mock: LLM client (non-deterministic, requires API key)
- ❌ Don't mock: Controllers, services, HTTP layer

---

## Common Patterns

### API: Testing Validation

```csharp
[Theory]
[InlineData("")]
[InlineData("   ")]
[InlineData(null)]
public async Task Endpoint_WithInvalidInput_ReturnsBadRequest(string input)
{
    var response = await _client.GetAsync($"/api/endpoint?param={input}");
    response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
}
```

### Web: Testing Loading States

```typescript
it('shows loading state', async () => {
  // Delay the API response
  server.use(
    http.get('...', async () => {
      await delay(100)
      return HttpResponse.json(...)
    })
  )

  await user.click(button)

  expect(screen.getByText('Loading...')).toBeInTheDocument()
})
```

### Web: Testing Error Handling

```typescript
it('shows error message on failure', async () => {
  server.use(
    http.get('...', () => HttpResponse.error())
  )

  await user.click(button)

  await waitFor(() => {
    expect(screen.getByText(/error/i)).toBeInTheDocument()
  })
})
```

---

## Troubleshooting

### Tests Are Flaky

**Symptom:** Tests pass sometimes, fail other times.

**Solutions:**
1. Use `waitFor` for async operations
2. Don't use fixed timeouts (`setTimeout`)
3. Ensure test isolation (no shared state)
4. Check for race conditions

### Tests Are Slow

**Symptom:** Tests take too long to run.

**Solutions:**
1. Use component tests instead of full integration tests where possible
2. Mock expensive operations (network calls, LLM client)
3. Avoid unnecessary waitFor delays - use proper assertions
4. Run tests in parallel (enabled by default)
5. Consider splitting large test files

### Can't Find Element

**Symptom:** `Unable to find element` errors.

**Solutions:**
1. Use `screen.debug()` to see current DOM
2. Use `findBy` instead of `getBy` for async content
3. Check if element is actually rendered
4. Verify selector is correct

```typescript
// Debug current DOM
screen.debug()

// Wait for async content
const element = await screen.findByText('Async content')
```

### MSW Not Working

**Symptom:** Tests make real network requests.

**Solutions:**
1. Verify MSW server is started in setup file
2. Check handler URL matches actual request
3. Use `onUnhandledRequest: 'error'` to catch unhandled requests
4. Reset handlers between tests

---

## Resources

### Documentation

- [xUnit Documentation](https://xunit.net/)
- [FluentAssertions Documentation](https://fluentassertions.com/)
- [WebApplicationFactory](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests)
- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [MSW Documentation](https://mswjs.io/)

### Books

- *Test Driven Development: By Example* by Kent Beck
- *Growing Object-Oriented Software, Guided by Tests* by Steve Freeman & Nat Pryce

### Project References

- [ADR-005: Test Automation Strategy](./decisions/005-define-test-automation-strategy.md)

---

**Remember:** The goal of TDD is not just to have tests, but to **design better software** through the discipline of writing tests first.

Happy testing! 🧪
