#!/usr/bin/env node
import { access, readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { compileXTML, parseXTML, type Node } from "./compiler";
import { lintXTML, validatePackageManifest, validatePluginManifest } from "./ecosystem";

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
    if (valueOptions.has(arg)) { i++; continue; }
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
    "  lint <file.xtml>                                   Run markup and accessibility checks",
    "  init [name]                                        Create xtml.package.json",
    "  package check [manifest]                           Validate a package manifest",
    "  packages                                           List declared local dependencies",
    "  plugin check [manifest]                            Validate a plugin manifest",
    "  help                                               Show this help",
    "  version                                            Show compiler version",
    "",
    "Options:",
    "  -o, --output <file>   Output file for build",
    "  --target <engine>     Output target (currently: html)",
    "  -h, --help            Show command help",
    "",
    "Package/plugin commands validate manifests only; downloading and publishing are not implemented."
  ].join("\n"));
}

async function readJSON(path: string): Promise<unknown> {
  try {
    return JSON.parse(await readFile(resolve(path), "utf8")) as unknown;
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error(`Invalid JSON in ${path}: ${error.message}`);
    throw error;
  }
}

function reportManifest(path: string, errors: string[]): void {
  if (errors.length) {
    console.error(`Manifest invalid: ${path}`);
    for (const message of errors) console.error("  - " + message);
    process.exitCode = 1;
  } else {
    console.log(`Manifest valid: ${path}`);
  }
}

const commands: Record<string, Command> = {
  async help() { printHelp(); },
  async version() { console.log("XTML " + VERSION); },

  async check(args) {
    const input = sourceArgument(args);
    if (!input) throw new Error("Usage: xtml check <file.xtml>");
    parseXTML(await readFile(resolve(input), "utf8"));
    console.log("XTML check passed: " + input);
  },

  async inspect(args) {
    const input = sourceArgument(args);
    if (!input) throw new Error("Usage: xtml inspect <file.xtml>");
    const ast = parseXTML(await readFile(resolve(input), "utf8"));
    console.log("File: " + input);
    console.log("Top-level nodes: " + ast.children.filter((child) => typeof child !== "string").length);
    console.log("Total elements: " + countNodes(ast));
    console.log("Syntax: valid");
  },

  async lint(args) {
    const input = sourceArgument(args);
    if (!input) throw new Error("Usage: xtml lint <file.xtml>");
    const source = await readFile(resolve(input), "utf8");
    const diagnostics = lintXTML(source);
    if (!diagnostics.length) {
      console.log("XTML lint passed: " + input);
      return;
    }
    for (const item of diagnostics) {
      console.log(`${item.severity.toUpperCase()} ${item.code} ${item.span.start.line}:${item.span.start.column} ${item.message}`);
    }
    const errors = diagnostics.filter((item) => item.severity === "error").length;
    const warnings = diagnostics.filter((item) => item.severity === "warning").length;
    console.log(`XTML lint: ${errors} error(s), ${warnings} warning(s).`);
    if (errors) process.exitCode = 1;
  },

  async init(args) {
    const name = args.find((arg) => !arg.startsWith("-")) ?? "my-xtml-project";
    const path = resolve("xtml.package.json");
    try {
      await access(path);
      throw new Error("xtml.package.json already exists; refusing to overwrite it.");
    } catch (error) {
      if (error instanceof Error && error.message.includes("refusing")) throw error;
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
    const manifest = {
      name,
      version: "0.1.0",
      description: "An XTML project",
      dependencies: {}
    };
    await writeFile(path, JSON.stringify(manifest, null, 2) + "\n", { flag: "wx" });
    console.log("Created xtml.package.json");
  },

  async package(args) {
    if (args[0] !== "check") throw new Error("Usage: xtml package check [xtml.package.json]");
    const path = args[1] ?? "xtml.package.json";
    reportManifest(path, validatePackageManifest(await readJSON(path)));
  },

  async packages() {
    const path = "xtml.package.json";
    const manifest = await readJSON(path);
    const errors = validatePackageManifest(manifest);
    if (errors.length) { reportManifest(path, errors); return; }
    const data = manifest as { dependencies?: Record<string, string>; devDependencies?: Record<string, string> };
    const entries = [
      ...Object.entries(data.dependencies ?? {}).map(([name, version]) => ({ name, version, kind: "dependency" })),
      ...Object.entries(data.devDependencies ?? {}).map(([name, version]) => ({ name, version, kind: "devDependency" }))
    ];
    console.log(`Declared packages: ${entries.length}`);
    for (const item of entries) console.log(`  ${item.name}@${item.version} (${item.kind})`);
    if (!entries.length) console.log("  (none)");
    console.log("Note: this command reads the manifest; it does not install packages.");
  },

  async plugin(args) {
    if (args[0] !== "check") throw new Error("Usage: xtml plugin check [xtml.plugin.json]");
    const path = args[1] ?? "xtml.plugin.json";
    reportManifest(path, validatePluginManifest(await readJSON(path)));
  },

  async build(args) {
    const input = sourceArgument(args);
    if (!input) throw new Error("Usage: xtml build <file.xtml> [-o output.html]");
    const target = option(args, "--target") ?? "html";
    if (target !== "html") throw new Error("Target '" + target + "' is not implemented yet. Available target: html.");
    const output = option(args, "-o", "--output") ?? input.replace(/\.xtml$/i, ".html");
    if (output === input) throw new Error("Choose a different output file; XTML never overwrites its source.");
    const html = compileXTML(await readFile(resolve(input), "utf8"));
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
  if (args.includes("--help") || args.includes("-h")) { printHelp(); return; }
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
