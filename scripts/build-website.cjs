#!/usr/bin/env node
"use strict";

const { cp, mkdir, readFile, readdir, writeFile } = require("node:fs/promises");
const path = require("node:path");
const { compileXTML } = require("../dist/compiler.js");

async function findXTMLFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await findXTMLFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith(".xtml")) {
      files.push(fullPath);
    }
  }

  return files;
}

function routeFor(sourcePath, pagesDirectory) {
  const relative = path.relative(pagesDirectory, sourcePath).split(path.sep).join("/");
  const withoutExtension = relative.slice(0, -".xtml".length);
  const route = withoutExtension === "index"
    ? "/"
    : withoutExtension.endsWith("/index")
      ? "/" + withoutExtension.slice(0, -"/index".length)
      : "/" + withoutExtension;

  return route.replace(/\\/g, "/");
}

function outputFor(route, outputDirectory) {
  if (route === "/") return path.join(outputDirectory, "index.html");
  const segments = route.slice(1).split("/");
  return path.join(outputDirectory, ...segments, "index.html");
}

async function main() {
  const root = path.resolve(__dirname, "..");
  const websiteDirectory = path.join(root, "website");
  const outputDirectory = path.join(root, "site");
  const sourceFiles = await findXTMLFiles(websiteDirectory);
  const routes = new Map();

  for (const sourcePath of sourceFiles) {
    const route = routeFor(sourcePath, websiteDirectory);
    const previous = routes.get(route);
    if (previous) {
      throw new Error(`Duplicate website route "${route}": ${previous} and ${sourcePath}`);
    }
    routes.set(route, sourcePath);
  }

  if (!routes.has("/")) {
    throw new Error("Website is missing website/index.xtml");
  }

  const routeManifest = [];

  for (const [route, sourcePath] of [...routes.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const source = await readFile(sourcePath, "utf8");
    const html = compileXTML(source);
    const outputPath = outputFor(route, outputDirectory);

    await mkdir(path.dirname(outputPath), { recursive: true });
    await writeFile(outputPath, html, "utf8");

    routeManifest.push({
      route,
      source: path.relative(root, sourcePath).split(path.sep).join("/"),
      output: path.relative(root, outputPath).split(path.sep).join("/")
    });

    console.log(`  ${route.padEnd(18)} ${path.relative(root, sourcePath)} -> ${path.relative(root, outputPath)}`);
  }

  await cp(path.join(websiteDirectory, "assets"), path.join(outputDirectory, "assets"), {
    recursive: true,
    force: true
  });

  await writeFile(
    path.join(outputDirectory, "xtml-routes.json"),
    JSON.stringify({ generatedBy: "XTML website builder", routes: routeManifest }, null, 2) + "\n",
    "utf8"
  );

  console.log(`XTML website built: ${routeManifest.length} page(s).`);
  console.log("Note: xtml-config.conxtml is a design example and is not parsed by this builder yet.");
}

main().catch((error) => {
  console.error("XTML website build failed:", error);
  process.exitCode = 1;
});
