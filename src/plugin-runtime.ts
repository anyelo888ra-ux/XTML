import { Worker } from "node:worker_threads";
import { lstat, readFile } from "node:fs/promises";
import path from "node:path";
import { validatePluginManifest } from "./ecosystem";

export interface PluginRunResult { exitCode: number; }
export async function runWasmPlugin(manifestPath: string, timeoutMs = 1000): Promise<PluginRunResult> {
  const absoluteManifest = path.resolve(manifestPath);
  const manifest = JSON.parse(await readFile(absoluteManifest, "utf8")) as Record<string, unknown>;
  const errors = validatePluginManifest(manifest);
  if (errors.length) throw new Error("Invalid plugin manifest:\n" + errors.join("\n"));
  if (typeof manifest.entry !== "string" || !manifest.entry.endsWith(".wasm")) throw new Error("Only WebAssembly (.wasm) plugins are supported. JavaScript plugins are not executed.");
  const base = path.dirname(absoluteManifest) + path.sep;
  const entry = path.resolve(path.dirname(absoluteManifest), manifest.entry);
  if (!entry.startsWith(base)) throw new Error("Plugin entry must stay inside its plugin directory.");
  if ((await lstat(entry)).isSymbolicLink()) throw new Error("Plugin entry cannot be a symbolic link.");
  const bytes = await readFile(entry);
  const workerCode = [
    "const { parentPort, workerData } = require(\"node:worker_threads\");",
    "(async () => {",
    "  try {",
    "    const module = await WebAssembly.compile(workerData);",
    "    const imports = WebAssembly.Module.imports(module);",
    "    if (imports.length !== 1 || imports[0].module !== \"env\" || imports[0].name !== \"memory\" || imports[0].kind !== \"memory\") throw new Error(\"Plugin must import only env.memory; host APIs are unavailable.\");",
    "    const memory = new WebAssembly.Memory({ initial: 1, maximum: 256 });",
    "    const instance = await WebAssembly.instantiate(module, { env: { memory } });",
    "    if (typeof instance.exports.run !== \"function\") throw new Error(\"Plugin must export a run function.\");",
    "    const value = instance.exports.run();",
    "    if (typeof value !== \"number\") throw new Error(\"Plugin run() must return an integer.\");",
    "    parentPort.postMessage({ ok: true, exitCode: value | 0 });",
    "  } catch (error) { parentPort.postMessage({ ok: false, error: error instanceof Error ? error.message : String(error) }); }",
    "})();"
  ].join("\n");
  const limit = Math.max(100, Math.min(10000, timeoutMs));
  return new Promise((resolve, reject) => {
    const worker = new Worker(workerCode, { eval: true, workerData: bytes, resourceLimits: { maxOldGenerationSizeMb: 32, maxYoungGenerationSizeMb: 8, stackSizeMb: 2 } });
    let settled = false;
    const finish = (error?: Error, result?: PluginRunResult) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      void worker.terminate();
      if (error) reject(error); else resolve(result ?? { exitCode: 0 });
    };
    const timer = setTimeout(() => finish(new Error("Plugin exceeded its execution time limit.")), limit);
    worker.once("message", (message: { ok: boolean; exitCode?: number; error?: string }) => {
      if (message.ok) finish(undefined, { exitCode: message.exitCode ?? 0 });
      else finish(new Error(message.error ?? "Plugin execution failed."));
    });
    worker.once("error", (error) => finish(error));
    worker.once("exit", (code) => { if (!settled && code !== 0) finish(new Error("Plugin worker stopped unexpectedly (" + code + ").")); });
  });
}
