import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { runWasmPlugin } from "../plugin-runtime";

test("plugin runtime refuses JavaScript plugin entry points", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "xtml-plugin-"));
  try {
    const manifest = path.join(root, "xtml.plugin.json");
    await writeFile(manifest, JSON.stringify({
      name: "unsafe-js",
      version: "1.0.0",
      entry: "plugin.js",
      xtml: "^0.1.0"
    }));
    await assert.rejects(runWasmPlugin(manifest), /Only WebAssembly/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("plugin runtime rejects an entry outside the plugin folder", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "xtml-plugin-"));
  try {
    const manifest = path.join(root, "xtml.plugin.json");
    await writeFile(manifest, JSON.stringify({
      name: "bad-path",
      version: "1.0.0",
      entry: "../outside.wasm",
      xtml: "^0.1.0"
    }));
    await assert.rejects(runWasmPlugin(manifest), /must stay inside/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
