export interface Node {
  tag: string;
  attrs: Record<string, string>;
  children: Array<Node | string>;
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
  const root: Node = { tag: "#root", attrs: {}, children: [] };
  const stack: Node[] = [root];
  const tokenPattern = /<!--[\s\S]*?-->|<\/?[A-Za-z][^>]*>|[^<]+|</g;
  for (const match of source.matchAll(tokenPattern)) {
    const token = match[0];
    const offset = match.index ?? 0;
    const before = source.slice(0, offset);
    const line = before.split("\n").length;
    const column = offset - before.lastIndexOf("\n");
    const fail = (message: string): never => { throw new Error(`XTML syntax error at ${line}:${column}: ${message}`); };
    if (token.startsWith("<!--")) continue;
    if (token.startsWith("</")) {
      const name = token.slice(2, -1).trim().toLowerCase();
      const current = stack[stack.length - 1];
      if (stack.length === 1) fail(`Unexpected closing tag </${name}>.`);
      if (current.tag !== name) fail(`Expected </${current.tag}> but found </${name}>.`);
      stack.pop();
      continue;
    }
    if (token.startsWith("<") && token.endsWith(">")) {
      const inside = token.slice(1, -1).trim();
      const selfClosing = inside.endsWith("/");
      const cleaned = selfClosing ? inside.slice(0, -1).trim() : inside;
      const nameMatch = cleaned.match(/^([A-Za-z][\w:-]*)/);
      if (nameMatch === null) {
        throw new Error(`XTML syntax error at ${line}:${column}: Invalid opening tag.`);
      }
      const tag = nameMatch[1].toLowerCase();
      const attrs = parseAttributes(cleaned.slice(nameMatch[0].length));
      const node: Node = { tag, attrs, children: [] };
      stack[stack.length - 1].children.push(node);
      if (!selfClosing && !VOID_TAGS.has(tag)) stack.push(node);
      continue;
    }
    if (token) stack[stack.length - 1].children.push(token);
  }
  if (stack.length !== 1) {
    const unclosed = stack[stack.length - 1];
    throw new Error(`XTML syntax error: missing closing tag </${unclosed.tag}>.`);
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
