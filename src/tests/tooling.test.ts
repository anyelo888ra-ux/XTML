import test from "node:test";
import assert from "node:assert/strict";
import { formatXTML } from "../formatter";
import { compileAdapter } from "../adapters";
import { satisfiesVersion } from "../packages";

test("formats nested XTML elements with stable indentation", () => {
  const formatted = formatXTML("<app><page><h1>Hello</h1></page></app>");
  assert.equal(formatted, "<app>\n  <page>\n    <h1>\n      Hello\n    </h1>\n  </page>\n</app>\n");
});

test("formats self-closing and void tags without increasing indentation", () => {
  const formatted = formatXTML('<app><img alt="Cover" /><br /></app>');
  assert.match(formatted, /  <img alt="Cover" \/>/);
  assert.match(formatted, /  <br \/>/);
});

test("supports exact, caret, tilde and minimum version ranges", () => {
  assert.equal(satisfiesVersion("1.4.2", "^1.2.0"), true);
  assert.equal(satisfiesVersion("2.0.0", "^1.2.0"), false);
  assert.equal(satisfiesVersion("1.4.2", "~1.4.0"), true);
  assert.equal(satisfiesVersion("1.5.0", "~1.4.0"), false);
  assert.equal(satisfiesVersion("1.4.2", ">=1.3.0"), true);
  assert.equal(satisfiesVersion("1.4.2", "1.4.2"), true);
});

test("generates a React component bridge", () => {
  const output = compileAdapter("<app><page><h1>Hello</h1></page></app>", "react");
  assert.match(output, /import React from "react"/);
  assert.match(output, /dangerouslySetInnerHTML/);
  assert.match(output, /export default function XTMLView/);
});

test("generates a Next.js page bridge", () => {
  const output = compileAdapter("<app><page><h1>Hello</h1></page></app>", "next");
  assert.match(output, /export default function Page/);
  assert.match(output, /dangerouslySetInnerHTML/);
});

test("generates a Svelte component bridge", () => {
  const output = compileAdapter("<app><page><h1>Hello</h1></page></app>", "svelte");
  assert.match(output, /<script>/);
  assert.match(output, /\{@html html\}/);
});
