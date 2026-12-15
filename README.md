# XTML

**XTML (Extended HyperText Markup Language)** is an experimental web programming language for describing web pages and projects with a readable, HTML-inspired syntax.

XTML source pages use the `.xtml` extension. The planned project router maps files to clean public URLs, so visitors never need to see the source extension.

> **Status:** early development (v0.1.0). XTML 0.2 Core remains the prerequisite milestone; initial XTML 0.5 Ecosystem foundations are now being developed in parallel. Project routing and configuration are not implemented yet.

## Quick start

Requirements: Node.js 20 or newer.

```bash
npm install
npm test
npm run build
node dist/cli.js help
node dist/cli.js check examples/hello.xtml
node dist/cli.js build examples/hello.xtml -o dist/hello.html
```

Open `dist/hello.html` in a browser.

## CLI commands

The current command engine provides:

- `xtml help` — list commands and options.
- `xtml version` — print the CLI version.
- `xtml check <file.xtml>` — validate the currently supported syntax.
- `xtml inspect <file.xtml>` — summarize the parsed document.
- `xtml build <file.xtml> --target html` — compile to HTML.

Only the HTML build target is implemented today. Manifest and lint commands are available; full project builds and framework targets are still planned.

See [the CLI reference](docs/cli.md), [routing proposal](docs/routing.md) and the [automated release plan](docs/release-system.md).

## Ecosystem foundations

The CLI now includes:

- `xtml init [name]` — create `xtml.package.json`.
- `xtml install` / `xtml verify` — install dependencies and verify `xtml.lock.json`.
- `xtml publish` / `xtml registry serve` — publish packages to a self-hosted registry.
- `xtml plugin check` / `xtml plugin run` — validate and run restricted WebAssembly plugins.
- `xtml format` — format XTML source.
- `xtml build --target react|next|svelte` — generate sandboxed iframe bridges for framework projects.
- `xtml lint` — check basic accessibility and markup rules.

The registry service is implemented but not deployed as a shared public service. Framework targets are iframe bridges, not native component compilation. Plugins are compute-only WASM modules with no host APIs. See [the ecosystem guide](docs/ecosystem.md).

## Planned file-based routing

XTML's project convention keeps source files in a `pages/` directory. The `.xtml` extension is removed when generating public routes:

| Source file | Public URL |
|---|---|
| `pages/index.xtml` | `/` |
| `pages/about.xtml` | `/about` |
| `pages/blog/index.xtml` | `/blog` |
| `pages/blog/post.xtml` | `/blog/post` |

The project-level file `xtml-config.conxtml` is proposed as the place to configure the pages directory, index filename, trailing-slash policy, redirects and build output.

Example:

```xtml
<xtml-config version="1">
  <project name="my-site" />
  <pages directory="pages" index="index.xtml" />
  <routing trailing-slash="never" case-sensitive="false">
    <redirect from="/old-page" to="/about" status="301" />
  </routing>
  <build output="dist" target="html" />
</xtml-config>
```

This is a documented design proposal. The current CLI still builds a single source file and does not yet read this config or generate routes. See [docs/routing.md](docs/routing.md) for the full rules.

## Build the official website

The website's source of truth is `website/index.xtml`. It is compiled by XTML into `site/index.html`:

```bash
npm run build:website
```

GitHub Actions builds the site and publishes the `site/` directory with GitHub Pages when Pages is enabled for the repository. To configure it, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source.

## One language, four web technologies

XTML is designed to become a unified authoring layer for **HTML, React, Next.js and Svelte**. Planned project modes are:

- `auto`: analyze the project and recommend compatible integrations.
- `single`: use one selected engine.
- `hybrid`: combine multiple engines through explicit adapters and component boundaries.

HTML remains the universal output and fallback. React and Svelte are component/UI integrations. Next.js is a full application framework with routing and server-rendering requirements.

**Honest status:** the current compiler generates standalone HTML, CSS and JavaScript. It does not yet bundle React, Next.js or Svelte. See [the engine-system design](docs/engine-system.md).

## Planned native toolchain

The long-term architecture separates the compiler core, command engine and desktop application. Rust is the planned implementation language for the native compiler and CLI so XTML builds will not depend on TypeScript or Node.js. The current TypeScript CLI is a prototype and remains until the native implementation reaches feature parity.

Planned distribution: XTML CLI and XTML Studio for Windows, macOS and Linux.

## Project layout

- `src/compiler.ts` — current parser and HTML compiler.
- `src/cli.ts` — current command dispatcher.
- `src/tests/` — compiler tests.
- `examples/` — sample XTML applications and proposed config.
- `website/index.xtml` — official website source.
- `docs/` — language and architecture references.

## Current limitations

XTML is not a replacement for HTML, JavaScript, or a mature framework yet. The current prototype does not provide project-wide file routing, config-driven redirects, server-side rendering, a component system, or a security sandbox. Embedded scripts are ordinary JavaScript; only compile source you trust.

## License

MIT. See [LICENSE](LICENSE).
