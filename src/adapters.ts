import { compileXTML } from "./compiler";
export type FrameworkTarget = "react" | "next" | "svelte";
export function compileAdapter(source: string, target: FrameworkTarget): string {
  const html = compileXTML(source);
  const encoded = JSON.stringify(html);
  if (target === "react") return [
    'import React from "react";',
    "const html = " + encoded + ";",
    "export default function XTMLView() {",
    "  return React.createElement('div', { dangerouslySetInnerHTML: { __html: html } });",
    "}",
    ""
  ].join(String.fromCharCode(10));
  if (target === "next") return [
    'import React from "react";',
    "const html = " + encoded + ";",
    "export default function Page() {",
    "  return React.createElement('div', { dangerouslySetInnerHTML: { __html: html } });",
    "}",
    ""
  ].join(String.fromCharCode(10));
  return [
    "<script>",
    "  const html = " + encoded + ";",
    "</script>",
    "<div>{@html html}</div>",
    ""
  ].join(String.fromCharCode(10));
}
