# XTML syntax — current prototype

XTML is an XML-like authoring format. A single source document begins with an `app` root element.

## Document structure

- `<app name="..." version="...">`: application root.
- `<head>`: metadata container.
- `<title>`: document title.
- `<theme mode="dark|light" color="..." accent="..."/>`: generated page theme.
- `<page route="/">`: page content. The route is currently emitted as `data-xtml-route`; the single-file compiler does not implement a router.
- `<container center="true">`: responsive content wrapper.
- `<text>`: paragraph element.
- `<button on:click="functionName">`: button with a named JavaScript click handler.
- `<script>`: ordinary JavaScript included in the generated document.
- `<style>`: ordinary CSS included in the generated document.

Standard HTML elements such as `h1`, `img`, `a`, `input`, and `ul` can be used.

## Events

In the current prototype, buttons support the `on:click` attribute. The named function must be defined in a script block:

```xtml
<button on:click="greet">Say hello</button>
<script>
  function greet() {
    alert("Hello!");
  }
</script>
```

## Compilation

`xtml build input.xtml -o output.html`

The compiler produces a standalone HTML document. It does not bundle external assets or dependencies.

## Project pages and clean URLs — proposed

A future project-aware build will discover pages from a directory instead of requiring every page to be compiled individually.

| Source file | Generated public URL |
|---|---|
| `pages/index.xtml` | `/` |
| `pages/about.xtml` | `/about` |
| `pages/blog/index.xtml` | `/blog` |
| `pages/blog/post.xtml` | `/blog/post` |

The `.xtml` extension remains on disk and is never included in the generated URL. Folder names become URL segments, and `index.xtml` represents its folder.

The proposed project configuration file is named exactly `xtml-config.conxtml`. It will define the pages directory, index filename, URL normalization, redirects and build output. See [routing.md](routing.md) and [the example config](../examples/xtml-config.conxtml).

These project-level features are not implemented by the current single-file compiler or CLI yet.

## Limitations and safety

The parser supports quoted attributes, comments, self-closing elements, standard HTML void elements such as `img`, `br` and `input`, and XML-style closing tags. Closing tags must match the most recently opened element; unexpected, mismatched and unclosed tags produce structured diagnostics with stable error codes and source positions. Every AST node includes a source span. See [diagnostics.md](diagnostics.md) for the current diagnostic catalog.

The parser is intentionally small and not a full HTML parser. Embedded JavaScript executes with normal browser permissions. Do not compile or publish untrusted XTML source as a privileged application.

## Multi-engine direction (planned)

XTML is intended to support four integrations: `html`, `react`, `next` and `svelte`. The planned project modes are `auto`, `single` and `hybrid`.

These are design goals, not accepted engine syntax in the current prototype. The current parser does not yet interpret engine declarations or compile framework components. Follow [engine-system.md](engine-system.md) for the proposed architecture and milestones.
