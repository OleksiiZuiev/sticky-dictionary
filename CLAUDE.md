# Project Context for AI Agents

## Architecture Decision Records

**Location:** `docs/decisions/`

Read these before suggesting architectural or technology changes:
- [ADR-001: Use PWA](docs/decisions/001-use-pwa.md) - Why PWA, platform constraints, revisit criteria
- [ADR-002: Define Web Technology Stack](docs/decisions/002-define-web-stack.md) - Core tech choices and rationale
- [ADR-003: Use Monorepo](docs/decisions/003-use-mono-repo.md) - Single repo for web client and API
- [ADR-004: Add .NET Web API](docs/decisions/004-add-dotnet-web-api.md) - Backend API with Controllers for dictionary functionality
- [ADR-005: Define Test Automation Strategy](docs/decisions/005-define-test-automation-strategy.md) - TDD workflow with WebApplicationFactory for API integration tests, Vitest + React Testing Library + MSW for web component tests

## Project Type

Personal dictionary app. Solo developer. Cross-platform PWA (iOS + Windows).

## Development Philosophy

- Simple over clever
- Build what's needed, not what might be needed

## Test-Driven Development

**IMPORTANT:** Follow Test-Driven Development (TDD) for all code changes.

**Guide:** [TDD Guide](docs/TDD-GUIDE.md) - Comprehensive guide with examples for:
- Red-Green-Refactor cycle
- Writing API integration tests (WebApplicationFactory)
- Writing web component tests (Vitest + React Testing Library + MSW)
- Best practices and common patterns

**Quick commands:**
- `pnpm test` - Run all tests (API + Web)
- `pnpm test:web:watch` - Watch mode for TDD workflow
- See guide for detailed examples and patterns

## Development Commands

Use PNPM scripts from the repository root (not direct `dotnet` or `cd` commands):

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start web client (port 5173) |
| `pnpm dev:api` | Start .NET API (port 5000) |
| `pnpm dev:all` | Start both concurrently |
| `pnpm build` | Build web client |
| `pnpm build:api` | Build .NET API |
| `pnpm lint` | Lint web client |
| `pnpm test` | Run all tests (API + Web) |
| `pnpm test:api` | Run .NET API integration tests |
| `pnpm test:web` | Run web component tests |
| `pnpm test:web:watch` | Run web tests in watch mode (for TDD) |
