import test from "node:test";
import assert from "node:assert/strict";
import { compileXTML, parseXTML } from "../compiler";
import { XTMLDiagnosticError } from "../diagnostics";

test("parses nested XTML elements", () => {
  const tree = parseXTML('<app><page><h1>Hello</h1></page></app>');
  assert.equal(tree.children.length, 1);
});

test("compiles title, theme, route and click handler", () => {
  const html = compileXTML(`<app>
    <head><title>Test page</title><theme mode="dark" accent="#00ffaa" /></head>
    <page route="/"><container center="true"><button on:click="go">Go</button></container></page>
    <script>function go(){}</script>
  </app>`);
  assert.match(html, /<title>Test page<\/title>/);
  assert.match(html, /data-xtml-route="\/">/);
  assert.match(html, /data-xtml-click="go"/);
  assert.match(html, /function go\(\)/);
  assert.match(html, /--xtml-accent:#00ffaa/);
});

test("escapes plain text", () => {
  const html = compileXTML("<app><page><text>1 < 2 & 3</text></page></app>");
  assert.match(html, /1 &lt; 2 &amp; 3/);
});

test("rejects mismatched closing tags with a source location", () => {
  assert.throws(
    () => parseXTML("<app>\n  <page></app>"),
    (error: unknown) => error instanceof Error
      && error instanceof XTMLDiagnosticError
      && error.diagnostic.code === "XTML-E002"
      && error.diagnostic.span.start.line === 2
      && error.message.includes("Expected </page> but found </app>")
  );
});

test("rejects unclosed elements", () => {
  assert.throws(
    () => parseXTML("<app><page>"),
    (error: unknown) => error instanceof Error
      && error.message.includes("missing closing tag </page>")
  );
});

test("rejects unexpected closing tags", () => {
  assert.throws(
    () => parseXTML("</app>"),
    /Unexpected closing tag/
  );
});

test("accepts comments and literal less-than text", () => {
  const html = compileXTML("<app><!-- note --><page><text>1 < 2 & 3</text></page></app>");
  assert.match(html, /1 &lt; 2 &amp; 3/);
});

test("supports self-closing and void elements", () => {
  const html = compileXTML('<app><page><img src="photo.png" alt="Photo" /><br /><input disabled /></page></app>');
  assert.match(html, /<img src="photo\.png" alt="Photo">/);
  assert.match(html, /<br>/);
  assert.match(html, /<input disabled>/);
});

test("escapes attribute values in generated HTML", () => {
  const html = compileXTML('<app><page><a title="A &amp; B" href="/search?q=&quot;xtml&quot;">Link</a></page></app>');
  assert.match(html, /title="A &amp; B"/);
  assert.match(html, /href="\/search\?q=&quot;xtml&quot;"/);
});

test("exposes source spans on parsed AST nodes", () => {
  const tree = parseXTML("<app>\n  <page>Hi</page>\n</app>");
  const app = tree.children[0];
  assert.equal(typeof app, "object");
  if (typeof app !== "string") {
    assert.equal(app.loc.start.line, 1);
    assert.equal(app.loc.start.column, 1);
    assert.equal(app.loc.end.line, 3);
    assert.equal(app.loc.end.column, 7);
    const page = app.children.find((child) => typeof child !== "string");
    assert.ok(page);
    if (page && typeof page !== "string") {
      assert.equal(page.loc.start.line, 2);
      assert.equal(page.loc.start.column, 3);
    }
  }
});

test("assigns stable diagnostic codes to malformed XTML", () => {
  const cases = [
    { source: "</app>", code: "XTML-E001" },
    { source: "<app><page></app>", code: "XTML-E002" },
    { source: "<app><page>", code: "XTML-E004" }
  ];

  for (const item of cases) {
    assert.throws(
      () => parseXTML(item.source),
      (error: unknown) => error instanceof XTMLDiagnosticError
        && error.diagnostic.code === item.code
        && error.diagnostic.severity === "error"
    );
  }
});
