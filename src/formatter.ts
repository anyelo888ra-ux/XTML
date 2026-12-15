const VOID = new Set(["area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"]);
export interface FormatOptions { indent?: number; }
export function formatXTML(source: string, options: FormatOptions = {}): string {
  const width = Math.max(1, Math.min(8, options.indent ?? 2));
  const unit = " ".repeat(width);
  const tokens = source.split(/(<[^>]*>)/g).filter(Boolean);
  const output: string[] = [];
  let depth = 0;
  let rawTag: string | null = null;
  for (const raw of tokens) {
    if (!raw) continue;
    if (raw.startsWith("<!--")) { output.push(unit.repeat(depth) + raw.trim()); continue; }
    if (raw.startsWith("<") && raw.endsWith(">")) {
      const closing = raw.startsWith("</");
      const namePart = raw.slice(closing ? 2 : 1).trim();
      let end = namePart.length;
      for (let i = 0; i < namePart.length; i++) if ([" ", "\t", "\r", "\n", "/", ">"].includes(namePart[i])) { end = i; break; }
      const tag = namePart.slice(0, end).toLowerCase();
      if (closing) {
        if (rawTag === tag) rawTag = null;
        depth = Math.max(0, depth - 1);
        output.push(unit.repeat(depth) + raw.trim());
      } else {
        output.push(unit.repeat(depth) + raw.trim());
        const selfClosing = raw.trimEnd().endsWith("/>") || VOID.has(tag);
        if (!selfClosing) { depth++; if (tag === "script" || tag === "style") rawTag = tag; }
      }
      continue;
    }
    if (rawTag) {
      for (const line of raw.split(String.fromCharCode(10))) if (line.trim()) output.push(unit.repeat(depth) + line.trimEnd());
    } else {
      for (const line of raw.split(String.fromCharCode(10))) if (line.trim()) output.push(unit.repeat(depth) + line.trim());
    }
  }
  return output.join(String.fromCharCode(10)).trim() + String.fromCharCode(10);
}
