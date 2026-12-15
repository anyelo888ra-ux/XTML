import { compileXTML } from "./compiler";

export type FrameworkTarget = "react" | "next" | "svelte";

export function compileAdapter(source: string, target: FrameworkTarget): string {
  const html = compileXTML(source);
  const slash = String.fromCharCode(92);
  const encoded = JSON.stringify(html).replaceAll("<", slash + "u003c").replaceAll(">", slash + "u003e").replaceAll("&", slash + "u0026");
  const lines = target === "react" || target === "next"
    ? [
        'import React from "react";',
        "const html = " + encoded + ";",
        "export default function " + (target === "next" ? "Page" : "XTMLView") + "() {",
        '  return React.createElement("iframe", { title: "XTML document", srcDoc: html, sandbox: "allow-scripts", style: { width: "100%", minHeight: "100vh", border: 0 } });',
        "}",
        ""
      ]
    : [
        "<script>",
        "  const html = " + encoded + ";",
        "</script>",
        '<iframe title="XTML document" srcdoc={html} sandbox="allow-scripts" style="width:100%;min-height:100vh;border:0"></iframe>',
        ""
      ];
  return lines.join(String.fromCharCode(10));
}
