import { createDiagnostic, positionAt, XTMLDiagnosticError, type SourceSpan } from "./diagnostics";

export interface Node {
  tag: string;
  attrs: Record<string, string>;
  children: Array<Node | string>;
  loc: SourceSpan;
}

const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);

function decodeEntities(value: string): string {
  return value.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

function parseAttributes(source: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const pattern = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(source))) {
    const key = match[1];
    if (key) attrs[key] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? "true");
  }
  return attrs;
}

/** Parse the documented XML-like XTML subset into a syntax tree.
 * Closing tags must match the most recently opened element. Errors include a source location.
 */
export function parseXTML(source: string): Node {
  const root: Node = {
    tag: "#root",
    attrs: {},
    children: [],
    loc: { start: positionAt(source, 0), end: positionAt(source, source.length) }
  };
  const stack: Node[] = [root];
  const tokenPattern = /<!--[\s\S]*?-->|<\/?[A-Za-z][^>]*>|[^<]+|</g;
  for (const match of source.matchAll(tokenPattern)) {
    const token = match[0];
    const offset = match.index ?? 0;
    const fail = (message: string, code = "XTML-E003"): never => {
      throw new XTMLDiagnosticError(createDiagnostic(source, code, message, offset, offset + token.length));
    };
    if (token.startsWith("<!--")) continue;
    if (token.startsWith("</")) {
      const name = token.slice(2, -1).trim().toLowerCase();
      const current = stack[stack.length - 1];
      if (stack.length === 1) fail(`Unexpected closing tag </${name}>.`, "XTML-E001");
      if (current.tag !== name) fail(`Expected </${current.tag}> but found </${name}>.`, "XTML-E002");
      const closed = stack.pop();
      if (closed) closed.loc.end = positionAt(source, offset + token.length);
      continue;
    }
    if (token.startsWith("<") && token.endsWith(">")) {
      const inside = token.slice(1, -1).trim();
      const selfClosing = inside.endsWith("/");
      const cleaned = selfClosing ? inside.slice(0, -1).trim() : inside;
      const nameMatch = cleaned.match(/^([A-Za-z][\w:-]*)/);
      if (nameMatch === null) {
        throw new XTMLDiagnosticError(
          createDiagnostic(source, "XTML-E003", "Invalid opening tag.", offset, offset + token.length)
        );
      }
      const tagName = nameMatch[1];
      const tag = tagName.toLowerCase();
      const attrs = parseAttributes(cleaned.slice(tagName.length));
      const node: Node = {
        tag,
        attrs,
        children: [],
        loc: {
          start: positionAt(source, offset),
          end: positionAt(source, offset + token.length)
        }
      };
      stack[stack.length - 1].children.push(node);
      if (!selfClosing && !VOID_TAGS.has(tag)) stack.push(node);
      continue;
    }
    if (token) stack[stack.length - 1].children.push(token);
  }
  if (stack.length !== 1) {
    const unclosed = stack[stack.length - 1];
    throw new XTMLDiagnosticError(createDiagnostic(
      source,
      "XTML-E004",
      `missing closing tag </${unclosed.tag}>`,
      unclosed.loc.start.offset,
      source.length
    ));
  }
  return root;
}
function escapeHTML(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function attrString(attrs: Record<string, string>, omit: string[] = []): string {
  return Object.entries(attrs)
    .filter(([key]) => !omit.includes(key) && !key.startsWith("on:"))
    .map(([key, value]) => value === "true" ? key : `${key}="${escapeHTML(value)}"`)
    .join(" ");
}

function collect(root: Node, tag: string): Node[] {
  const found: Node[] = [];
  const visit = (node: Node) => {
    if (node.tag === tag) found.push(node);
    node.children.forEach((child) => { if (typeof child !== "string") visit(child); });
  };
  visit(root);
  return found;
}

function textContent(node: Node): string {
  return node.children.map((child) => typeof child === "string" ? child : textContent(child)).join("").trim();
}

function renderNode(node: Node): string {
  if (["head", "title", "theme", "script", "style"].includes(node.tag)) return "";
  if (node.tag === "app") return node.children.map((child) => typeof child === "string" ? escapeHTML(child) : renderNode(child)).join("");
  if (node.tag === "page") {
    const route = node.attrs.route ?? "/";
    return `<main data-xtml-route="${escapeHTML(route)}">${node.children.map((child) => typeof child === "string" ? escapeHTML(child) : renderNode(child)).join("")}</main>`;
  }
  if (node.tag === "container") {
    const centered = node.attrs.center === "true";
    const classes = ["xtml-container", node.attrs.class ?? ""].filter(Boolean).join(" ");
    const style = [centered ? "margin-inline:auto;text-align:center" : "", node.attrs.style ?? ""].filter(Boolean).join(";");
    const rest = attrString(node.attrs, ["center", "class", "style"]);
    return `<div class="${escapeHTML(classes)}"${style ? ` style="${escapeHTML(style)}"` : ""}${rest ? ` ${rest}` : ""}>${node.children.map((child) => typeof child === "string" ? escapeHTML(child) : renderNode(child)).join("")}</div>`;
  }
  if (node.tag === "text") {
    return `<p${attrString(node.attrs) ? " " + attrString(node.attrs) : ""}>${node.children.map((child) => typeof child === "string" ? escapeHTML(child) : renderNode(child)).join("")}</p>`;
  }
  if (node.tag === "button") {
    const action = node.attrs["on:click"];
    const attrs = { ...node.attrs };
    delete attrs["on:click"];
    if (action) attrs["data-xtml-click"] = action;
    return `<button${attrString(attrs) ? " " + attrString(attrs) : ""}>${node.children.map((child) => typeof child === "string" ? escapeHTML(child) : renderNode(child)).join("")}</button>`;
  }
  const attrs = attrString(node.attrs);
  if (VOID_TAGS.has(node.tag)) return `<${node.tag}${attrs ? " " + attrs : ""}>`;
  return `<${node.tag}${attrs ? " " + attrs : ""}>${node.children.map((child) => typeof child === "string" ? escapeHTML(child) : renderNode(child)).join("")}</${node.tag}>`;
}

export function compileXTML(source: string): string {
  const ast = parseXTML(source);
  const titleNode = collect(ast, "title")[0];
  const theme = collect(ast, "theme")[0];
  const scripts = collect(ast, "script").map((node) => node.children.map((child) => typeof child === "string" ? child : renderNode(child)).join("")).join("\n");
  const styles = collect(ast, "style").map((node) => node.children.map((child) => typeof child === "string" ? child : "").join("")).join("\n");
  const body = ast.children.map((child) => typeof child === "string" ? escapeHTML(child) : renderNode(child)).join("");
  const title = escapeHTML(titleNode ? textContent(titleNode) : "XTML App");
  const mode = theme?.attrs.mode === "dark" ? "dark" : "light";
  const background = theme?.attrs.color ?? (mode === "dark" ? "#0f172a" : "#ffffff");
  const accent = theme?.attrs.accent ?? "#2563eb";

  return `<!doctype html>
<html lang="en" data-xtml-mode="${mode}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
:root{color-scheme:${mode};--xtml-background:${escapeHTML(background)};--xtml-accent:${escapeHTML(accent)}}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:var(--xtml-background);color:${mode === "dark" ? "#f8fafc" : "#172033"};font-family:Inter,ui-sans-serif,system-ui,sans-serif}
.xtml-container{width:min(100% - 2rem,1100px);padding:2rem}
button{font:inherit;cursor:pointer;border:0;border-radius:.65rem;padding:.75rem 1rem;background:var(--xtml-accent);color:white}
${styles}
</style>
</head>
<body>
${body}
<script>
${scripts}
document.addEventListener("click",function(event){
 const button=event.target.closest("[data-xtml-click]");
 if(!button)return;
 const name=button.getAttribute("data-xtml-click");
 const action=window[name];
 if(typeof action==="function")action.call(window,event);
 else console.error("XTML: click handler not found:",name);
});
</script>
</body>
</html>`;
}
