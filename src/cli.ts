#!/usr/bin/env node
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { compileXTML, parseXTML, type Node } from "./compiler";

const VERSION = "0.1.0";
type Command = (args: string[]) => Promise<void>;

function option(args: string[], ...names: string[]): string | undefined {
  for (let i = 0; i < args.length; i++) {
    if (names.includes(args[i])) return args[i + 1];
  }
  return undefined;
}

function sourceArgument(args: string[]): string | undefined {
  const valueOptions = new Set(["-o", "--output", "--target"]);
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (valueOptions.has(arg)) {
      i++;
      continue;
    }
    if (arg.startsWith("-")) continue;
    return arg;
  }
  return undefined;
}

function countNodes(node: Node): number {
  return node.children.reduce((total, child) =>
    total + (typeof child === "string" ? 0 : 1 + countNodes(child)), 0);
}

function printHelp(): void {
  console.log([
    "XTML " + VERSION,
    "",
    "Usage: xtml <command> [options]",
    "",
    "Commands:",
    "  build <file.xtml> [-o output.html] [--target html]  Compile XTML",
    "  check <file.xtml>                                  Validate XTML syntax",
    "  inspect <file.xtml>                                Show parsed document summary",
    "  help                                               Show this help",
    "  version                                            Show compiler version",
    "",
    "Options:",
    "  -o, --output <file>   Output file for build",
    "  --target <engine>     Output target (currently: html)",
    "  -h, --help            Show command help",
    "",
    "Framework targets are planned; only html is currently implemented."
  ].join("\n"));
}

const commands: Record<string, Command> = {
  async help() {
    printHelp();
  },

  async version() {
    console.log("XTML " + VERSION);
  },

  async check(args) {
    const input = sourceArgument(args);
    if (!input) throw new Error("Usage: xtml check <file.xtml>");
    const source = await readFile(resolve(input), "utf8");
    parseXTML(source);
    console.log("XTML check passed: " + input);
  },

  async inspect(args) {
    const input = sourceArgument(args);
    if (!input) throw new Error("Usage: xtml inspect <file.xtml>");
    const source = await readFile(resolve(input), "utf8");
    const ast = parseXTML(source);
    console.log("File: " + input);
    console.log("Top-level nodes: " + ast.children.filter((child) => typeof child !== "string").length);
    console.log("Total elements: " + countNodes(ast));
    console.log("Syntax: valid");
  },

  async build(args) {
    const input = sourceArgument(args);
    if (!input) throw new Error("Usage: xtml build <file.xtml> [-o output.html]");
    const target = option(args, "--target") ?? "html";
    if (target !== "html") {
      throw new Error("Target '" + target + "' is not implemented yet. Available target: html.");
    }

    const output = option(args, "-o", "--output") ?? input.replace(/\.xtml$/i, ".html");
    if (output === input) throw new Error("Choose a different output file; XTML never overwrites its source.");

    const source = await readFile(resolve(input), "utf8");
    const html = compileXTML(source);
    const destination = resolve(output);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, html, "utf8");
    console.log("XTML build successful");
    console.log("  source: " + input);
    console.log("  target: " + target);
    console.log("  output: " + output);
  }
};

export async function runCommand(argv: string[]): Promise<void> {
  const [name = "help", ...args] = argv;
  if (args.includes("--help") || args.includes("-h")) {
    printHelp();
    return;
  }
  const command = commands[name];
  if (!command) throw new Error("Unknown command '" + name + "'. Run 'xtml help' to see available commands.");
  await command(args);
}

if (require.main === module) {
  runCommand(process.argv.slice(2)).catch((error: unknown) => {
    console.error("XTML error: " + (error instanceof Error ? error.message : String(error)));
    process.exitCode = 1;
  });
}
