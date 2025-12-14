# ADR-001: Choose Progressive Web App (PWA) as Primary Client Architecture

## Status
Accepted

## Date
2025-12-14

## Context

We are building a personal/indie dictionary application with extended functionality. The app must:

- Run on **iPhone (iOS)** and **Windows desktop**
- Be developed and maintained by a **single developer with limited capacity**
- Avoid building and maintaining **two completely separate client codebases**
- Prefer **web technologies** where possible
- Minimize **distribution and approval friction**
- Allow fast iteration and experimentation before committing to heavier platform-specific investments

The app may later benefit from deeper OS integration (e.g. share menu, lock screen widgets), but these are **non-essential for the initial version**.

iOS imposes strong restrictions on:
- App distribution outside the App Store (except EU-only cases)
- Lock screen widgets and system extensions (native-only)
- External payments for digital content

These constraints materially affect architecture choices and long-term cost.

---

## Decision

**Build the application as a Progressive Web App (PWA) and use it as the primary client.**

The PWA will:
- Be installable on iOS via “Add to Home Screen”
- Be installable on Windows as a desktop app via browser support
- Share a single codebase across mobile and desktop
- Act as the foundation for potential future native wrapping (e.g. Capacitor) if needed

---

## Options Considered

### Option 1: Progressive Web App (PWA) **(Chosen)**

**Description**  
A web application enhanced with PWA features (offline support, installability, app-like UI) that runs in the browser but can be installed on devices.

**Pros**
- Single codebase for iOS, Windows, and other platforms
- No App Store submission or review required
- No Apple developer fees
- Fastest development and iteration cycle
- Easy distribution via URL
- Works globally (including outside the EU)
- Can later be wrapped into a native app if needed

**Cons**
- No access to iOS lock screen widgets
- No access to system text-selection menu integrations
- Limited background execution on iOS
- iOS PWA feature set is more restricted than native apps

**Assessment**  
Best fit for early-stage and solo development. Constraints are acceptable given current scope.

---

### Option 2: Web App Wrapped with Capacitor (Ionic-style)

**Description**  
A web app packaged inside a native shell, distributed via the App Store.

**Pros**
- Mostly shared UI code with web
- Access to native APIs via plugins
- Eligible for App Store distribution
- Can support native extensions (with additional native code)

**Cons**
- Requires Apple Developer Program membership
- App Store review and compliance overhead
- Some native Swift work still required for extensions
- Higher complexity from day one
- Still subject to Apple payment rules

**Assessment**  
Viable later if deeper iOS integration proves valuable, but premature for initial phase.

---

### Option 3: React Native / Flutter

**Description**  
Cross-platform native frameworks with a shared codebase rendering native UI components.

**Pros**
- Better native feel and performance
- Easier integration with iOS extensions than pure web
- Mature ecosystems

**Cons**
- Not web technologies
- Separate mental model and tooling
- Still requires App Store distribution
- Higher initial complexity and commitment

**Assessment**  
Overkill for a dictionary-style app at this stage.

---

### Option 4: Fully Native Apps (Swift for iOS, .NET/WPF/WinUI for Windows)

**Description**  
Separate native applications per platform.

**Pros**
- Full access to platform capabilities
- Best performance and OS integration

**Cons**
- Two separate codebases
- Highest development and maintenance cost
- Slow iteration
- Not feasible with current capacity

**Assessment**  
Rejected due to cost and complexity.

---

## Consequences

### Positive
- Fast time-to-market
- Minimal upfront cost
- One technology stack
- Global distribution without platform gatekeepers
- Architecture remains flexible for future evolution

### Negative
- Certain “power-user” features (lock screen widgets, share extensions) are unavailable initially
- Some iOS-specific UX polish is deferred
- May need future refactoring if native features become essential

---

## Follow-up / Revisit Criteria

This decision should be revisited if:
- The app gains significant traction and user demand for native integrations
- Lock screen widgets or system-level text integration become core value propositions
- Monetization requires App Store-native mechanisms
- Development capacity increases

At that point, the PWA can be wrapped using Capacitor and selectively augmented with native extensions.

---

## Notes

This decision optimizes for **learning, speed, and leverage**, not maximal platform power.
Native capabilities are intentionally deferred until there is clear evidence they are worth the cost.
