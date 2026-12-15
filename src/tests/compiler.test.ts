import test from "node:test";
import assert from "node:assert/strict";
import { compileXTML, parseXTML } from "../compiler";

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
      && error.message.includes("XTML syntax error at 2:")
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
  assert.match(html, /title="A &amp;amp; B"/);
  assert.match(html, /href="\/search\?q=&amp;quot;xtml&amp;quot;"/);
});
