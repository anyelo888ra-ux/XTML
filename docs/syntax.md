# XTML syntax — v0.1

XTML is an XML-like authoring format. A document begins with an `app` root element.

## Document structure

- `<app name="..." version="...">`: application root.
- `<head>`: metadata container.
- `<title>`: document title.
- `<theme mode="dark|light" color="..." accent="..."/>`: generated page theme.
- `<page route="/">`: page content. The route is emitted as `data-xtml-route`; v0.1 does not implement a router.
- `<container center="true">`: responsive content wrapper.
- `<text>`: paragraph element.
- `<button on:click="functionName">`: button with a named JavaScript click handler.
- `<script>`: ordinary JavaScript included in the generated document.
- `<style>`: ordinary CSS included in the generated document.

Standard HTML elements such as `h1`, `img`, `a`, `input`, and `ul` can be used.

## Events

In v0.1, buttons support the `on:click` attribute. The named function must be defined in a script block:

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

## Limitations and safety

The parser supports quoted attributes, comments, self-closing elements, standard HTML void elements such as `img`, `br` and `input`, and XML-style closing tags. Closing tags must match the most recently opened element; unexpected, mismatched and unclosed tags produce structured diagnostics with stable error codes and source positions. Every AST node now includes a source span. See [diagnostics.md](diagnostics.md) for the current diagnostic catalog. The parser is intentionally small and not a full HTML parser. Embedded JavaScript executes with normal browser permissions. Do not compile or publish untrusted XTML source as a privileged application.


## Multi-engine direction (planned)

XTML is intended to support four integrations: `html`, `react`, `next` and `svelte`. The planned project modes are `auto`, `single` and `hybrid`.

These are design goals, not accepted syntax in v0.1. The current parser does not yet interpret engine declarations or compile framework components. Do not add pretend framework tags expecting them to work. Follow [engine-system.md](engine-system.md) for the proposed architecture and implementation stages.
