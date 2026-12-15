# XTML

**XTML (Extended HyperText Markup Language)** is an experimental web programming language for describing complete web pages with a readable, HTML-inspired syntax.

XTML source files use the \`.xtml\` extension and compile into standard HTML, CSS, and JavaScript that browsers can run.

> **Status:** early development (v0.1.0). Syntax and compiler behavior may change.

## Quick start

Requirements: Node.js 20 or newer.

\`\`\`bash
npm install
npm test
npm run build
node dist/cli.js help
node dist/cli.js check examples/hello.xtml
node dist/cli.js build examples/hello.xtml -o dist/hello.html
\`\`\`

Open \`dist/hello.html\` in a browser.

## CLI commands

The current command engine provides:

- \`xtml help\` — list commands and options.
- \`xtml version\` — print the CLI version.
- \`xtml check <file.xtml>\` — validate the currently supported syntax.
- \`xtml inspect <file.xtml>\` — summarize the parsed document.
- \`xtml build <file.xtml> --target html\` — compile to HTML.

Only the HTML target is implemented today. Other framework targets report that they are unavailable rather than pretending to compile.

See [the CLI reference](docs/cli.md) and the [automated release plan](docs/release-system.md) for the future Windows, macOS and Linux installers.

## Build the official website

The website's source of truth is \`website/index.xtml\`. It is compiled by XTML into \`site/index.html\`:

\`\`\`bash
npm run build:website
\`\`\`

GitHub Actions builds the site and publishes the \`site/\` directory with GitHub Pages when Pages is enabled for the repository. To configure it, open **Settings → Pages** and select **GitHub Actions** as the build and deployment source.

## Example

\`\`\`xtml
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
\`\`\`

## One language, four web technologies

XTML is designed to become a unified authoring layer for **HTML, React, Next.js and Svelte**. Planned project modes are:

- \`auto\`: analyze the project and recommend compatible integrations.
- \`single\`: use one selected engine.
- \`hybrid\`: combine multiple engines through explicit adapters and component boundaries.

HTML remains the universal output and fallback. React and Svelte are component/UI integrations. Next.js is a full application framework with routing and server-rendering requirements.

**Honest status:** the current compiler still generates standalone HTML, CSS and JavaScript. It does not yet bundle React, Next.js or Svelte. See [the engine-system design](docs/engine-system.md).

## Planned native toolchain

The long-term architecture separates the compiler core, command engine and desktop application. Rust is the planned implementation language for the native compiler and CLI so XTML builds will not depend on TypeScript or Node.js. The current TypeScript CLI is a prototype and remains until the native implementation reaches feature parity.

Planned distribution: XTML CLI and XTML Studio for Windows, macOS and Linux.

## Project layout

- \`src/compiler.ts\` — current parser and HTML compiler.
- \`src/cli.ts\` — current command dispatcher.
- \`src/tests/\` — compiler tests.
- \`examples/\` — sample XTML applications.
- \`website/index.xtml\` — official website source.
- \`docs/\` — language and architecture references.

## Current limitations

XTML is not a replacement for HTML, JavaScript, or a mature framework yet. Version 0.1 focuses on a small, documented subset. It does not provide server-side rendering, a component system, a router, or a security sandbox. Embedded scripts are ordinary JavaScript; only compile source you trust.

## License

MIT. See [LICENSE](LICENSE).
