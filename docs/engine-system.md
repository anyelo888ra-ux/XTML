# XTML multi-engine system

Status: architecture proposal for future versions. This is not a claim that the current v0.1 compiler already bundles these frameworks.

## Goal

One `.xtml` project and one repository should target four established web technologies:

| Engine | Role in XTML |
|---|---|
| HTML | Native markup, semantics, forms and browser baseline |
| React | Interactive component UI and its ecosystem |
| Next.js | Application framework: routing, server rendering, server/client boundaries and deployment |
| Svelte | Compiled reactive components |

XTML is the authoring language and coordinator. It should not fork into four separate languages or require four repositories.

## Three project modes

- **auto** — inspect project features and dependencies, then propose/select compatible engines. Show the build plan so developers understand and can override it. Never silently change architecture.
- **single** — use one chosen engine for the whole application.
- **hybrid** — use more than one engine in explicitly bounded parts of the application.

Illustrative future configuration (not supported by v0.1):

```json
{
  "mode": "auto",
  "engines": ["html", "react", "next", "svelte"],
  "fallback": "html"
}
```

A developer could narrow this to one engine, such as `engines: ["svelte"]`, or request a hybrid project. XTML should report which engines were selected and why.

## Important technical boundaries

1. HTML is the common output and interoperability layer, not a framework competing with the others.
2. React and Svelte are UI/component systems. They can coexist through deliberate boundaries, such as isolated islands or custom-element adapters; they should not be merged into one runtime.
3. Next.js is an application framework, not just another component compiler. It owns routing, server rendering, server/client component rules and deployment conventions. XTML must integrate with its project/build pipeline rather than pretending a static HTML file provides Next.js features.
4. Hybrid builds must define how props, events, styles, shared state, hydration and errors cross engine boundaries.
5. Builds must be reproducible and explainable. Auto mode should produce a visible plan and allow explicit overrides.
6. Never evaluate untrusted scripts as a security shortcut. Framework integrations do not create a sandbox.

## Proposed architecture

- **XTML parser and AST:** parse source and preserve source locations for diagnostics.
- **Project analyzer:** inspect XTML declarations, dependencies and requested capabilities.
- **Build planner:** resolve auto/single/hybrid mode and validate combinations.
- **Engine adapters:** separate adapters for native HTML, React, Next.js and Svelte. Each owns version checks, transforms and output contracts.
- **Boundary/runtime layer:** define how hybrid islands mount, receive props/events and clean up.
- **Output orchestrator:** emit static files for HTML-only projects, or framework build artifacts when a framework is selected.
- **Diagnostics and cache:** explain decisions, cache deterministic transforms and show useful errors.

## Suggested rollout

1. **0.2 — language foundations:** stronger parser diagnostics, source locations, configuration, validation and snapshots.
2. **0.3 — engine planner:** implement auto/single/hybrid configuration and a readable build-plan command. Initially keep HTML as the only executable adapter.
3. **0.4 — React adapter:** compile and test isolated React components with pinned dependencies.
4. **0.5 — Svelte adapter:** add Svelte component builds and explicit island boundaries.
5. **0.6 — Next.js adapter:** integrate a Next.js application structure, routing and server/client boundaries.
6. **0.7 — hybrid mode:** combine tested adapters with documented interoperability limits.
7. **1.0 — stability:** compatibility matrix, migration guide, performance tests, security review and production documentation.

## Non-goals

- Do not claim XTML is automatically faster than all four technologies.
- Do not bundle every framework into every website.
- Do not silently convert a static site into a server application.
- Do not claim Next.js server features when producing only static HTML.
- Do not create a separate repository or language for each engine.

## Current implementation

The v0.1 compiler parses a small XML-like XTML subset and emits a standalone HTML document with CSS and JavaScript. React, Next.js and Svelte adapters, engine selection and hybrid runtime are not implemented yet.
