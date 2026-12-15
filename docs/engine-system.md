# XTML multi-engine system

Status: architecture proposal for future versions. This is not a claim that the current compiler already bundles these frameworks.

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

Illustrative future configuration (not supported by the current prototype):

```json
{
  "mode": "auto",
  "engines": ["html", "react", "next", "svelte"],
  "fallback": "html"
}
```

A developer could narrow this to one engine, such as `engines: ["svelte"]`, or request a hybrid project. XTML should report which engines were selected and why.

## Project configuration and routing

The project-level configuration filename is `xtml-config.conxtml`. The proposed schema defines project metadata, a pages directory, URL rules, redirects and build output. Page files use a file-based route convention: `pages/index.xtml` maps to `/`, `pages/about.xtml` maps to `/about`, and `pages/blog/index.xtml` maps to `/blog`. The source extension is never exposed in public URLs.

See [routing.md](routing.md) for the complete proposal and validation requirements. The current compiler does not yet load project configuration or generate a route manifest.

## Important technical boundaries

1. HTML is the common output and interoperability layer, not a framework competing with the others.
2. React and Svelte are UI/component systems. They can coexist through deliberate boundaries, such as isolated islands or custom-element adapters; they should not be merged into one runtime.
3. Next.js is an application framework, not just another component compiler. It owns routing, server rendering, server/client component rules and deployment conventions. XTML must integrate with its project/build pipeline rather than pretending a static HTML file provides Next.js features.
4. Hybrid builds must define how props, events, styles, shared state, hydration and errors cross engine boundaries.
5. Builds must be reproducible and explainable. Auto mode should produce a visible plan and allow explicit overrides.
6. Never evaluate untrusted scripts as a security shortcut. Framework integrations do not create a sandbox.

## Proposed architecture

- **XTML parser and AST:** parse source and preserve source locations for diagnostics.
- **Project/config parser:** load and validate `xtml-config.conxtml` without executing scripts.
- **Page discovery and route planner:** scan configured page roots, normalize paths, detect collisions and build a source-to-route manifest.
- **Redirect validator:** validate redirect paths, duplicate sources and loops; emit hosting-compatible redirect output.
- **Project analyzer:** inspect XTML declarations, dependencies and requested capabilities.
- **Build planner:** resolve auto/single/hybrid mode and validate combinations.
- **Engine adapters:** separate adapters for native HTML, React, Next.js and Svelte. Each owns version checks, transforms and output contracts.
- **Boundary/runtime layer:** define how hybrid islands mount, receive props/events and clean up.
- **Output orchestrator:** emit static files for HTML-only projects, or framework build artifacts when a framework is selected.
- **Diagnostics and cache:** explain decisions, cache deterministic transforms and show useful errors.

## Agreed release milestones

1. **XTML 0.2 — Core:** robust language foundations, structured diagnostics, source locations, project configuration, page discovery, clean file-based routes, redirect validation, CLI project checks and core tests.
2. **XTML 0.5 — Ecosystem:** package/plugin foundations, framework adapters for HTML/React/Next.js/Svelte, hybrid boundaries and project tooling.
3. **XTML 0.8 — Studio:** cross-platform XTML Studio with editor, terminal, preview, diagnostics, project navigation and debugging workflows.
4. **XTML 1.0 — Launch:** stable language and config specifications, migration guide, compatibility matrix, performance tests, security review and production documentation.

Milestones are delivered in this order. A feature is not considered implemented until it has working code and automated tests.

## Non-goals

- Do not claim XTML is automatically faster than all four technologies.
- Do not bundle every framework into every website.
- Do not silently convert a static site into a server application.
- Do not claim Next.js server features when producing only static HTML.
- Do not create a separate repository or language for each engine.

## Current implementation

The current prototype parses a small XML-like XTML subset and emits a standalone HTML document with CSS and JavaScript. Project config loading, file-based routing, redirect output, React, Next.js and Svelte adapters, engine selection and hybrid runtime are not implemented yet.
