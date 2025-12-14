# ADR-002: Choose Web Technology Stack

## Status
Accepted

## Date
2025-12-14

## Context

Following [ADR-001](./001-use-pwa.md), we're building a PWA. We need a minimal, modern web stack that supports rapid iteration and learning without over-engineering.

---

## Decision

Use a minimal modern stack:

**Core:**
- **React 19** - UI framework
- **TypeScript 5.9+** - Type safety
- **Vite 7+** - Build tool and dev server
- **pnpm** - Package manager

**Styling:**
- **Tailwind CSS 4+** - Utility-first CSS

**Code Quality:**
- **Biome 2+** - Linting and formatting

**Routing:**
- **React Router 7+** - Client-side routing

---

## Rationale

- **Vite**: Fast, simple, modern standard
- **Biome**: Single tool, zero config, extremely fast (vs ESLint + Prettier)
- **pnpm**: Efficient disk usage
- **Tailwind**: Better PWA performance than CSS-in-JS, great DX
- **React Router**: Simple SPA routing without server-side assumptions

All tools are well-documented, widely adopted, and PWA-ready.

---

## Consequences

**Accepted Trade-offs:**
- No built-in SSR/SSG (not needed for PWA)
- Manual PWA configuration
- No opinionated framework

---

## Installation

```bash
pnpm create vite@latest . --template react-ts
pnpm add tailwindcss @tailwindcss/postcss postcss -D
pnpm add -D @biomejs/biome
pnpm add react-router
```

---

## References

- [Vite](https://vitejs.dev/)
- [React 19](https://react.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Biome](https://biomejs.dev/)
