# ADR-003: Use a Monorepo for Web Client and API

## Status
Accepted

## Date
2025-12-14

## Context

We are building an indie/personal dictionary application with:

- A **React-based PWA client**
- A **backend API** (hosted on Azure)
- Development done by a **single developer with limited capacity**
- A strong preference for **fast iteration**, minimal overhead, and avoiding coordination friction

Early in the product lifecycle we expect frequent cross-cutting changes such as:
- Authentication and session handling
- API contract evolution (endpoints, payload shapes)
- Shared validation and domain types (DTOs)
- Feature work that requires simultaneous client + backend updates

We need to decide whether to use:
- **One GitHub repository (monorepo)** containing client + API, or
- **Two separate repositories** (client repo + API repo)

Key decision drivers:
- **Iteration speed**
- **Contract synchronization**
- **Operational/CI overhead**
- **Future flexibility** if the backend becomes more independent later

---

## Decision

**Use a single GitHub repository (monorepo) for both the PWA client and the backend API.**

The monorepo will contain:
- The React PWA application
- The API service
- (Optionally) shared packages for types, validation, and API client code

This optimizes for speed and reduces coordination overhead during the early stage.

---

## Options Considered

### Option 1: Monorepo (Single GitHub Repository) **(Chosen)**

**Description**  
Keep client + API in one repository with separate directories and separate build/deploy pipelines.

**Pros**
- Enables atomic changes across client and API (single PR for coordinated updates)
- Simplifies keeping API contracts and client usage in sync
- Easier sharing of types/schemas/validation (where appropriate)
- Less overhead for a solo developer (one repo, one issue tracker, one set of conventions)
- Simplifies local development (single checkout, unified dev scripts)

**Cons**
- CI/CD can be slightly more complex (path-based triggers or conditional deploy stages)
- Risk of accidental coupling if boundaries aren’t kept explicit
- Repo can get noisier over time (client and API changes mixed in one place)

**Assessment**  
Best fit for early-stage solo development with expected frequent contract churn.

---

### Option 2: Two Repositories (Client Repo + API Repo)

**Description**  
Separate the web client and API into independent repositories, each with its own pipeline and release cadence.

**Pros**
- Clear separation of concerns and ownership boundaries
- Independent deployments are simpler by default
- Easier to apply distinct access controls per codebase

**Cons**
- Higher coordination tax for contract changes (versioning, sequencing, sync issues)
- Shared types become harder (requires package publishing or OpenAPI generation discipline)
- More daily overhead for a solo developer (two repos, two PR flows, two release pipelines)
- Local development requires more setup (two checkouts, more glue scripts)

**Assessment**  
Better when the backend is stable, shared, or operated independently. Premature for this project stage.

---

## Consequences

### Positive
- Faster feature development due to reduced friction on cross-cutting changes
- Lower risk of client/API contract drift during early iterations
- A single place to manage project standards, issues, and documentation
- Local development is simpler and more repeatable

### Negative
- Slightly more effort to keep CI/CD clean (avoid building/deploying both on every change)
- Requires discipline to maintain clear boundaries between client and backend concerns
- Repo will accumulate more surface area over time

---

## Implementation Notes

Suggested structure:

- `/apps/web` — React PWA
- `/apps/api` — API service
- `/packages/shared` — shared types/schemas/validators (optional)

CI/CD guideline:
- Separate build + deploy jobs per app
- Trigger jobs based on path filters (deploy only what changed)

---

## Follow-up / Revisit Criteria

Revisit this decision if:
- The API becomes a stable product-like artifact used by multiple clients
- Separate teams/owners emerge for client vs backend
- Independent release cadence becomes important
- Security/access requirements demand distinct repo-level controls

If needed, the API can later be extracted into its own repository with a versioned contract strategy (OpenAPI + generated client or shared package publishing).

---
