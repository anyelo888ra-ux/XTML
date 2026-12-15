# XTML

**XTML (Extended HyperText Markup Language)** is an experimental web programming language for describing complete web pages with a readable, HTML-inspired syntax.

XTML source files use the `.xtml` extension and compile into standard HTML, CSS, and JavaScript that browsers can run.

> **Status:** early development (v0.1.0). Syntax and compiler behavior may change.

## Quick start

Requirements: Node.js 20 or newer.

```bash
npm install
npm run build
node dist/cli.js build examples/hello.xtml -o dist/hello.html
```

Open `dist/hello.html` in a browser.\n\nTo compile the official website source (also written in XTML):\n\n```bash\nnpm run build:website\n```\n\nThe generated site is written to `site/index.html`. GitHub Actions builds and deploys it with GitHub Pages.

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

## Project goals

- Readable, HTML-inspired syntax.
- Compile to standards-based HTML, CSS, and JavaScript.
- A small command-line compiler.
- Useful defaults for layouts, themes, and interactive elements.
- Build the official XTML website using XTML itself.

## Repository layout

- `src/` — compiler and command-line interface.
- `examples/` — sample XTML applications.
- `website/` — official website source, written in XTML.
- `docs/` — language reference and design notes.
- `tests/` — compiler tests.

## Current limitations

XTML is not a replacement for HTML, JavaScript, or a mature framework yet. Version 0.1 focuses on a small, documented subset. It does not provide server-side rendering, a component system, or a security sandbox. Embedded scripts are ordinary JavaScript; only compile source you trust.

## License

MIT. See [LICENSE](LICENSE).
