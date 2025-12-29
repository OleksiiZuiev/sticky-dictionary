# ADR-005: Define Test Automation Strategy

## Status
Accepted

## Date
2025-12-29

## Context

Following [ADR-004](./004-add-dotnet-web-api.md), we have a functional .NET Web API and React PWA client. We now need to establish a test automation strategy that supports Test-Driven Development (TDD) and ensures code quality.

Key requirements:
- **Test-Driven Development (TDD)** workflow: Red-Green-Refactor cycle
- **Fast feedback loop** for rapid iteration during development
- **Confidence in integrations** between components and layers
- **Solo developer** with preference for simple, maintainable testing approaches
- **Mock hard-to-control dependencies** (LLM clients, external APIs)
- **In-memory testing** for API without spinning up external services

Development philosophy:
- Simple over clever
- Build what's needed, not what might be needed
- Tests should be as close to production behavior as practical while remaining fast

Technical constraints:
- API uses Vertical Slice Architecture (feature-based organization)
- Web client uses React 19, TypeScript, Vite
- Monorepo structure with PNPM workspaces
- No existing test infrastructure

---

## Decision

**Use a hybrid testing strategy optimized for TDD:**

### .NET API Testing
**Integration tests with `WebApplicationFactory`** - Spin up API in-memory, test at HTTP request/response level, mock only LLM client.

**Framework:** xUnit with `Microsoft.AspNetCore.Mvc.Testing`

**Approach:**
- Create `CustomWebApplicationFactory<Program>` that replaces `ILlmClient` with test doubles
- Test actual HTTP endpoints (routing, middleware, serialization, validation)
- Verify full request/response cycle without external dependencies
- Fast enough for TDD workflow (~100-500ms per test)

### Web Client Testing
**Hybrid approach with component tests for TDD + E2E tests for critical paths**

**Primary (TDD):** Vitest + React Testing Library + MSW
- Component tests that render UI and simulate user interactions
- Mock Service Worker (MSW) intercepts fetch calls at network level
- Fast feedback (~10-50ms per test)
- Run during development for immediate validation

**Secondary (CI/CD):** Playwright for end-to-end tests
- Small suite of critical user journeys in real browsers
- Test actual API + web client integration
- Run before deployment, not during TDD cycle
- Slower but maximum confidence (~2-5s per test)

---

## Options Considered

### .NET API Testing

#### Option 1: Integration Tests with WebApplicationFactory **(Chosen)**

**Description**
Use `Microsoft.AspNetCore.Mvc.Testing` to create an in-memory HTTP server. Test real HTTP requests/responses while mocking only external dependencies (LLM client).

**Pros**
- Tests realistic scenarios (HTTP layer + all middleware + routing + serialization)
- Catches integration issues between components
- Fast enough for TDD (no external I/O)
- Easy to replace specific services via `ConfigureTestServices`
- Provides high confidence in API behavior
- Tests actual controller logic, model binding, validation
- Aligns with ADR-004's emphasis on testability with `WebApplicationFactory`

**Cons**
- Slightly more setup code than pure unit tests
- ~2-5x slower than isolated unit tests (still <500ms)
- Tests multiple concerns simultaneously (harder to isolate failures)

**Assessment**
Best balance for a small API. Provides realistic testing without external dependencies. Perfect for TDD workflow.

---

#### Option 2: Unit Tests Only

**Description**
Test each component in isolation: controllers with mocked services, services with mocked clients.

**Pros**
- Extremely fast (<50ms per test)
- Isolates failures to specific components
- Simple test setup
- Clear boundaries between layers

**Cons**
- Doesn't test integration between components
- Won't catch routing, middleware, or serialization issues
- Requires extensive mocking
- Less confidence in real-world behavior
- Testing implementation details rather than behavior

**Assessment**
Too isolated for an API where HTTP behavior matters. Can be added later for complex business logic if needed.

---

#### Option 3: Full E2E with Real Services

**Description**
Spin up actual API with real LLM client, database, etc.

**Pros**
- Maximum confidence
- Tests production configuration

**Cons**
- Very slow (multi-second tests)
- Requires API keys, rate limits, network stability
- Not deterministic (LLM responses vary)
- Impossible to test error conditions
- Completely unusable for TDD

**Assessment**
Not suitable for primary testing strategy. Could be a small smoke test suite for production verification.

---

### Web Client Testing

#### Option 1: Vitest + React Testing Library **(Chosen for TDD)**

**Description**
Component tests using Vitest (Vite-native test runner) and React Testing Library (user-centric testing). MSW mocks API calls.

**Pros**
- Native Vite integration (same transforms, same config)
- Extremely fast with HMR for tests
- Tests from user's perspective (accessibility, interactions)
- MSW intercepts actual fetch calls (realistic)
- Great TypeScript support
- Perfect for TDD workflow
- Tests component behavior, not implementation

**Cons**
- Doesn't test in real browsers
- Doesn't catch browser-specific issues
- Limited PWA feature testing

**Assessment**
Perfect for TDD. Fast feedback, realistic enough, easy to maintain. Ideal for daily development.

---

#### Option 2: Playwright E2E Only

**Description**
Test only with Playwright in real browsers, running actual API and web client.

**Pros**
- Maximum confidence (real browsers)
- Tests PWA features (service workers, offline)
- Catches browser-specific issues
- Visual regression testing possible

**Cons**
- Very slow (2-5+ seconds per test)
- Requires running both API and web client
- Not suitable for TDD workflow
- Flaky (timing issues, network)
- Expensive to maintain

**Assessment**
Too slow for primary testing strategy. Better as supplement for critical paths.

---

#### Option 3: Hybrid (Vitest + Playwright) **(Chosen Overall)**

**Description**
Combine both: Vitest for TDD, Playwright for critical E2E verification.

**Pros**
- Fast feedback during development (Vitest)
- Confidence in critical paths (Playwright)
- Best of both worlds
- Can scale test coverage independently

**Cons**
- Two test frameworks to maintain
- More setup complexity
- Need to decide which tests go where

**Assessment**
Best long-term strategy. Start with Vitest for TDD, add Playwright tests gradually for high-value scenarios.

---

## Consequences

### Positive
- **TDD-friendly workflow** with fast feedback (<500ms for API, <50ms for components)
- **High confidence** from integration-level testing without external dependencies
- **Realistic tests** that catch actual bugs (HTTP layer, component behavior)
- **Simple to maintain** - fewer mocks, tests align with user/API consumer perspective
- **Future-proof** - can add more granular unit tests or E2E tests as needed
- **Deterministic** - mocked LLM responses ensure consistent test results
- **No external dependencies** - tests run anywhere without API keys or services
- **Documentation value** - integration tests serve as examples of API usage

### Negative
- **Initial setup overhead** - need to configure three test frameworks
- **Learning curve** - WebApplicationFactory, MSW, Playwright concepts to learn
- **Two test runners** - Dotnet test for API, Vitest/Playwright for web
- **Playwright maintenance** - E2E tests can be flaky, require more attention
- **Slightly slower than pure unit tests** - but still fast enough for TDD

---

## Implementation Notes

### .NET API Testing Setup

#### 1. Create Test Project
```bash
cd C:\work\github\OleksiiZuiev\sticky-dictionary
dotnet new xunit -n StickyDictionary.Api.Tests -o api.Tests
dotnet add api.Tests reference api
cd api.Tests
dotnet add package Microsoft.AspNetCore.Mvc.Testing
dotnet add package FluentAssertions
```

#### 2. Project Structure
```
api.Tests/
├── Features/
│   └── Definitions/
│       └── DefinitionsEndpointTests.cs
├── TestUtilities/
│   ├── CustomWebApplicationFactory.cs
│   └── FakeLlmClient.cs
├── api.Tests.csproj
└── Usings.cs
```

#### 3. Example Test (TDD Red-Green-Refactor)
```csharp
public class DefinitionsEndpointTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly HttpClient _client;

    public DefinitionsEndpointTests(CustomWebApplicationFactory factory)
    {
        _client = factory.CreateClient();
    }

    [Fact]
    public async Task GetDefinition_WithValidWord_ReturnsDefinition()
    {
        // Arrange (RED: Write failing test first)
        var word = "serendipity";

        // Act
        var response = await _client.GetAsync($"/api/definitions?word={word}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var definition = await response.Content.ReadFromJsonAsync<DefinitionResponse>();
        definition.Word.Should().Be(word);
        definition.Definition.Should().NotBeNullOrEmpty();
    }
}
```

#### 4. CustomWebApplicationFactory
```csharp
public class CustomWebApplicationFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.ConfigureTestServices(services =>
        {
            // Replace ILlmClient with fake implementation
            services.RemoveAll<ILlmClient>();
            services.AddScoped<ILlmClient, FakeLlmClient>();
        });
    }
}
```

---

### Web Client Testing Setup

#### 1. Install Dependencies
```bash
cd C:\work\github\OleksiiZuiev\sticky-dictionary\web
pnpm add -D vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event msw
pnpm add -D @playwright/test
```

#### 2. Project Structure
```
web/
├── src/
│   ├── App.tsx
│   ├── App.test.tsx
│   └── test/
│       ├── setup.ts
│       └── mocks/
│           ├── handlers.ts
│           └── server.ts
├── e2e/
│   └── critical-flow.spec.ts
├── vitest.config.ts
└── playwright.config.ts
```

#### 3. Example Component Test (TDD)
```typescript
// App.test.tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect } from 'vitest'
import App from './App'

describe('App', () => {
  it('fetches and displays definition when user submits word', async () => {
    // Arrange (RED: Write failing test first)
    const user = userEvent.setup()
    render(<App />)

    // Act
    await user.type(screen.getByRole('textbox'), 'hello')
    await user.click(screen.getByRole('button', { name: /define/i }))

    // Assert (GREEN: Make test pass)
    expect(await screen.findByText(/A greeting/)).toBeInTheDocument()
  })
})
```

#### 4. MSW Setup
```typescript
// test/mocks/handlers.ts
import { http, HttpResponse } from 'msw'

export const handlers = [
  http.get('http://localhost:5000/api/definitions', ({ request }) => {
    const url = new URL(request.url)
    const word = url.searchParams.get('word')
    return HttpResponse.json({
      word,
      definition: `A greeting or expression of goodwill.`
    })
  })
]
```

---

### Root Package.json Scripts

Add test commands to root `package.json`:
```json
{
  "scripts": {
    "test": "pnpm test:api && pnpm test:web",
    "test:api": "dotnet test api.Tests",
    "test:web": "pnpm --filter web test",
    "test:web:ui": "pnpm --filter web test:ui",
    "test:e2e": "pnpm --filter web test:e2e",
    "test:watch": "pnpm --filter web test:watch"
  }
}
```

---

## TDD Workflow

### The Red-Green-Refactor Cycle

1. **🔴 RED: Write a Failing Test**
   - Start with the desired behavior
   - Write a test that defines what success looks like
   - Run the test - it should FAIL (red)
   - If it passes immediately, the test is wrong!

2. **🟢 GREEN: Make It Pass**
   - Write the minimal code to make the test pass
   - Don't worry about elegance yet
   - Run the test - it should PASS (green)

3. **🔵 REFACTOR: Improve the Code**
   - Clean up duplication
   - Improve names and structure
   - Run tests - they should STAY green

4. **↻ REPEAT: Next Test**
   - Add the next small behavior
   - Start at RED again

### Example TDD Session

```bash
# 1. RED: Write failing test for "word parameter is required"
# Write test in DefinitionsEndpointTests.cs
dotnet test api.Tests  # ❌ FAILS - endpoint doesn't validate yet

# 2. GREEN: Add validation to controller
# Implement in DefinitionsController.cs
dotnet test api.Tests  # ✅ PASSES

# 3. REFACTOR: Extract validation logic if duplicated
dotnet test api.Tests  # ✅ STAYS GREEN

# 4. REPEAT: Next test for "empty word returns 400"
# ...
```

---

## Follow-up / Revisit Criteria

Revisit this decision if:

1. **API tests become too slow** (>1s per test)
   - Consider splitting into unit tests for complex business logic
   - Keep integration tests for critical paths only

2. **Web component tests insufficient**
   - Add more Playwright E2E tests for complex user journeys
   - Consider visual regression testing for UI changes

3. **Flaky E2E tests become problematic**
   - Invest in better test infrastructure (retries, timeouts)
   - Or reduce E2E coverage in favor of more component tests

4. **Need contract testing** between API and client
   - Consider Pact or OpenAPI schema validation
   - Could replace some E2E tests

5. **Team grows beyond solo developer**
   - May need stricter test coverage requirements
   - Consider test architecture guidelines document

6. **Performance testing becomes important**
   - Add benchmark tests for critical endpoints
   - Use BenchmarkDotNet for .NET, or load testing tools

---

## References

### .NET Testing
- [Integration tests with WebApplicationFactory](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests)
- [xUnit.net documentation](https://xunit.net/)
- [FluentAssertions documentation](https://fluentassertions.com/)

### Web Testing
- [Vitest documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Mock Service Worker (MSW)](https://mswjs.io/)
- [Playwright documentation](https://playwright.dev/)

### Test-Driven Development
- [Test Driven Development: By Example](https://www.oreilly.com/library/view/test-driven-development/0321146530/) by Kent Beck
- [Growing Object-Oriented Software, Guided by Tests](https://www.oreilly.com/library/view/growing-object-oriented-software/9780321574442/)

---
