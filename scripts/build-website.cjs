#!/usr/bin/env node
"use strict";

const { mkdir, readFile, writeFile } = require("node:fs/promises");
const path = require("node:path");
const { compileXTML } = require("../dist/compiler.js");

async function main() {
  const root = path.resolve(__dirname, "..");
  const sourcePath = path.join(root, "website", "index.xtml");
  const outputPath = path.join(root, "site", "index.html");

  const source = await readFile(sourcePath, "utf8");
  const html = compileXTML(source);

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, html, "utf8");

  console.log("XTML website built:");
  console.log("  source: website/index.xtml");
  console.log("  output: site/index.html");
}

main().catch((error) => {
  console.error("XTML website build failed:", error);
  process.exitCode = 1;
});
