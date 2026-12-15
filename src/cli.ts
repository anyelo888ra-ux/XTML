#!/usr/bin/env node
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { compileXTML } from "./compiler";

async function main(): Promise<void> {
  const [command, input, ...rest] = process.argv.slice(2);
  if (command !== "build" || !input) {
    console.log("XTML compiler v0.1.0\n\nUsage: xtml build <input.xtml> [-o output.html]");
    process.exitCode = command ? 1 : 0;
    return;
  }

  const outputFlag = rest.indexOf("-o");
  const output = outputFlag >= 0 && rest[outputFlag + 1]
    ? rest[outputFlag + 1]
    : input.replace(/\.xtml$/i, ".html");
  if (output === input) throw new Error("Choose an output file with -o; XTML never overwrites its source.");

  const source = await readFile(resolve(input), "utf8");
  const html = compileXTML(source);
  const target = resolve(output);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html, "utf8");
  console.log(`XTML: ${input} -> ${output}`);
}

main().catch((error: unknown) => {
  console.error("XTML build failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
