# XTML

**XTML (Extended HyperText Markup Language)** is an experimental web programming language for describing complete web pages with a readable, HTML-inspired syntax.

XTML source files use the `.xtml` extension and compile into standard HTML, CSS, and JavaScript that browsers can run.

> **Status:** early development (v0.1.0). Syntax and compiler behavior may change.

## Quick start

Requirements: Node.js 20 or newer.

```bash
npm install
npm test
npm run build
node dist/cli.js build examples/hello.xtml -o dist/hello.html
```

Open `dist/hello.html` in a browser.

## Build the official website

The website's source of truth is `website/index.xtml`. It is compiled by XTML into `site/index.html`:

```bash
npm run build:website
```

GitHub Actions builds the site and publishes the `site/` directory with GitHub Pages when Pages is enabled for the repository. To configure it, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source.

After editing `website/index.xtml`, the workflow rebuilds the published HTML automatically.

## Example

```xtml
<app name="HelloXTML" version="0.1">
  <head>
    <title>My first XTML page</title>
    <theme mode="dark" color="#0f172a" accent="#38bdf8" />
  </head>

  <page route="/">
    <container center="true">
      <h1>Hello from XTML!</h1>
      <text>This page was compiled to regular web technologies.</text>
      <button on:click="sayHello">Click me</button>
    </container>
  </page>

  <script>
    function sayHello() {
      alert("XTML works!");
    }
  </script>
</app>
```

## One language, four web technologies

XTML is designed to become a unified authoring layer for **HTML, React, Next.js and Svelte**. You should be able to use one technology by itself, combine compatible parts, or let XTML recommend a build plan.

Planned project modes:

- `auto`: analyze the project and recommend compatible integrations.
- `single`: use one selected engine.
- `hybrid`: combine multiple engines through explicit adapters and component boundaries.

HTML remains the universal output and fallback. React and Svelte are component/UI integrations. Next.js is a full application framework with routing and server-rendering requirements, so it must be integrated at the application/build level.

**Honest status:** the current v0.1 compiler still generates standalone HTML, CSS and JavaScript. It does not yet execute or bundle React, Next.js or Svelte projects. The multi-engine system is the development direction, not a feature already shipped. See [the engine-system design](docs/engine-system.md).

## Project layout

- `src/compiler.ts` — XTML parser and HTML compiler.
- `src/cli.ts` — command-line interface.
- `src/tests/` — compiler tests.
- `examples/` — sample XTML applications.
- `website/index.xtml` — official website source, written in XTML.
- `scripts/build-website.cjs` — generates the Pages-ready website.
- `docs/` — language reference.

## Current limitations

XTML is not a replacement for HTML, JavaScript, or a mature framework yet. Version 0.1 focuses on a small, documented subset. It does not provide server-side rendering, a component system, a router, or a security sandbox. Embedded scripts are ordinary JavaScript; only compile source you trust.

## License

MIT. See [LICENSE](LICENSE).
