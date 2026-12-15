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
  ].join("\\n");
  if (target === "next") return [
    'import React from "react";',
    "const html = " + encoded + ";",
    "export default function Page() {",
    "  return React.createElement('div', { dangerouslySetInnerHTML: { __html: html } });",
    "}",
    ""
  ].join("\\n");
  return [
    "<script>",
    "  const html = " + encoded + ";",
    "</script>",
    "<div>{@html html}</div>",
    ""
  ].join("\\n");
}
