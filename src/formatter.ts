const VOID = new Set(["area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"]);
export interface FormatOptions { indent?: number; }
export function formatXTML(source: string, options: FormatOptions = {}): string {
  const width = Math.max(1, Math.min(8, options.indent ?? 2));
  const unit = " ".repeat(width);
  const tokens = source.match(/<!--[\\s\\S]*?-->|<\\/?[A-Za-z][^>]*>|[^<]+|</g) ?? [];
  const output: string[] = [];
  let depth = 0;
  let rawTag: string | null = null;
  for (const raw of tokens) {
    if (!raw) continue;
    if (raw.startsWith("<!--")) { output.push(unit.repeat(depth) + raw.trim()); continue; }
    if (raw.startsWith("<") && raw.endsWith(">")) {
      const closing = raw.match(/^<\\/\\s*([A-Za-z][\\w:-]*)/);
      const opening = raw.match(/^<\\s*([A-Za-z][\\w:-]*)/);
      if (closing) {
        const tag = closing[1].toLowerCase();
        if (rawTag === tag) rawTag = null;
        depth = Math.max(0, depth - 1);
        output.push(unit.repeat(depth) + raw.trim());
      } else if (opening) {
        const tag = opening[1].toLowerCase();
        output.push(unit.repeat(depth) + raw.trim());
        const selfClosing = /\\/\\s*>$/.test(raw) || VOID.has(tag);
        if (!selfClosing) {
          depth++;
          if (tag === "script" || tag === "style") rawTag = tag;
        }
      } else output.push(unit.repeat(depth) + raw.trim());
      continue;
    }
    const value = rawTag ? raw : raw.trim();
    if (!value) continue;
    if (rawTag) {
      const lines = value.replace(/\\r\\n/g, "\\n").split("\\n");
      for (const line of lines) if (line.trim()) output.push(unit.repeat(depth) + line.trimEnd());
    } else {
      for (const line of value.split(/\\r?\\n/)) if (line.trim()) output.push(unit.repeat(depth) + line.trim());
    }
  }
  return output.join("\\n").trim() + "\\n";
}
