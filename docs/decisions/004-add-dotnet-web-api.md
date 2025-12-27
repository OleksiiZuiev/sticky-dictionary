# ADR-004: Add .NET Core Web API with Controllers

## Status
Accepted

## Date
2025-12-22

## Context

Following [ADR-003](./003-use-mono-repo.md), we have established a monorepo structure with the React PWA client. We now need to add a backend API to support dictionary functionality.

Key requirements:
- **Backend for dictionary operations** (word lookups, definitions, user data)
- **Local development** must support running frontend (Vite on :5173) and API concurrently
- **Azure Container Apps deployment** is the target hosting environment
- **Solo developer** with preference for simple, maintainable solutions
- **In-memory testing** with mocked dependencies for fast iteration
- **Deterministic bootstrapping** using official tooling

Technology constraints:
- Must integrate cleanly with existing pnpm workspace structure
- CORS configuration needed for local cross-origin frontend-to-API calls
- Should follow .NET best practices while keeping complexity low

---

## Decision

**Use ASP.NET Core Web API with Controllers pattern, targeting .NET 9.**

Project structure:
- `/api` directory at monorepo root (parallel to `/web`)
- Standard Web API with Controllers project template
- appsettings.json for environment-specific configuration
- CORS enabled for localhost:5173 in development
- Docker support for Azure Container Apps deployment

API will:
- Handle dictionary lookups and word definitions
- Manage user vocabulary and learning progress
- Serve as the data layer for the PWA client

---

## Options Considered

### Option 1: ASP.NET Core Web API with Controllers **(Chosen)**

**Description**
Traditional controller-based API with clear separation of concerns and established patterns.

**Pros**
- Mature, well-documented pattern
- Clear structure (Controllers, Models, Services)
- Excellent tooling and debugging support
- Easy to test with dependency injection and `WebApplicationFactory`
- Good fit for solo developer learning .NET
- Native Azure integration
- Best support for in-memory testing with mocked dependencies

**Cons**
- Slightly more boilerplate than Minimal APIs
- More files for simple endpoints

**Assessment**
Best balance of simplicity, learnability, and structure for a growing API. The testing story is particularly strong with `WebApplicationFactory` for integration tests and clear dependency injection for unit tests.

---

### Option 2: Minimal APIs

**Description**
Lightweight endpoints defined inline in Program.cs.

**Pros**
- Less boilerplate
- Faster for very simple APIs
- Modern .NET approach

**Cons**
- Harder to organize as API grows
- Less clear separation of concerns
- Testing is less straightforward (inline lambdas harder to unit test)
- Not ideal for learning API architecture patterns

**Assessment**
Too informal for an API that will grow with features. The testing challenges outweigh the reduced boilerplate benefits.

---

### Option 3: FastEndpoints

**Description**
Third-party library with vertical slice architecture and explicit focus on testability.

**Pros**
- Very organized for feature-based development
- Great performance
- Excellent testing utilities built-in
- Modern patterns

**Cons**
- Additional dependency (not part of ASP.NET Core)
- Less mainstream than official patterns
- Steeper learning curve
- Overkill for current scope

**Assessment**
Premature optimization; standard Web API is sufficient. While FastEndpoints has excellent testing support, standard Web API provides everything needed without additional dependencies.

---

## Consequences

### Positive
- Single monorepo for all code (client + API)
- Familiar structure for .NET developers
- Easy local development with CORS configured
- Clear path to Azure Container Apps
- Testable with `WebApplicationFactory` and mocked services
- Official tooling (dotnet CLI) ensures reproducibility
- Strong separation of concerns enables clean architecture
- Can add integration tests without external dependencies

### Negative
- Need to run two processes locally (Vite + API)
- CORS configuration required for development
- .gitignore needs updates for .NET artifacts
- CI/CD will need separate build/deploy stages
- More ceremony than Minimal APIs for simple endpoints

---

## Implementation Notes

### Bootstrap Commands
```bash
cd /path/to/sticky-dictionary
dotnet new webapi -n StickyDictionary.Api -o api --no-https --use-controllers
cd api
dotnet new gitignore
cd ..
dotnet build api
```

### Project Structure
```
/api
  /Controllers      # API controllers
  /Models          # DTOs and domain models
  /Services        # Business logic
  /Properties      # Launch settings
  Program.cs       # Application entry point
  appsettings.json # Configuration
  Dockerfile       # For Azure Container Apps
  .gitignore       # .NET artifacts
```

### Local Development
- API runs on http://localhost:5000
- Frontend (Vite) runs on http://localhost:5173
- CORS policy in Program.cs allows localhost:5173

### Root package.json Scripts
```json
{
  "scripts": {
    "dev": "pnpm --filter web dev",
    "dev:api": "dotnet run --project api",
    "dev:all": "concurrently \"pnpm dev\" \"pnpm dev:api\"",
    "build": "pnpm --filter web build",
    "build:api": "dotnet build api"
  }
}
```

### Testing Strategy
- **Unit Tests:** Test controllers with mocked service interfaces
- **Integration Tests:** Use `WebApplicationFactory<Program>` to spin up API in-memory
- **Mocked Dependencies:** Override services via `ConfigureTestServices` in tests
- **No External Dependencies:** Database services replaced with mocks for fast test execution

Example:
```csharp
var factory = new WebApplicationFactory<Program>()
    .WithWebHostBuilder(builder =>
    {
        builder.ConfigureTestServices(services =>
        {
            services.AddScoped<IDictionaryService, MockDictionaryService>();
        });
    });
var client = factory.CreateClient();
```

---

## Follow-up / Revisit Criteria

Revisit this decision if:
- API becomes complex enough that vertical slice architecture (FastEndpoints) provides clear value
- Performance profiling shows Minimal APIs would provide meaningful gains
- Team grows and needs more opinionated structure
- Shared type generation (TypeScript from C# models) becomes critical

At that point, controllers can be refactored to alternative patterns incrementally.

---

## References
- [ASP.NET Core Web API](https://learn.microsoft.com/en-us/aspnet/core/web-api/)
- [Azure Container Apps](https://learn.microsoft.com/en-us/azure/container-apps/)
- [.NET 9](https://learn.microsoft.com/en-us/dotnet/core/whats-new/dotnet-9/overview)
- [Testing with WebApplicationFactory](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests)
