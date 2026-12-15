import { createServer } from "node:http";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { validatePackageManifest, type PackageManifest } from "./ecosystem";
import type { RegistryPackage } from "./packages";

type RegistryStore = Record<string, RegistryPackage>;
function validName(value: string): boolean { return /^[a-z0-9][a-z0-9._-]*$/.test(value); }
function safeFile(value: string): boolean {
  const normalized = path.posix.normalize(value.replace(/\\/g, "/"));
  return !!value && normalized !== "." && !normalized.startsWith("/") && normalized !== ".." && !normalized.startsWith("../") && !normalized.includes("/../");
}
async function readStore(file: string): Promise<RegistryStore> {
  try { return JSON.parse(await readFile(file, "utf8")) as RegistryStore; }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return {}; throw error; }
}
export function startRegistryServer(options: { port?: number; host?: string; storage?: string; publishToken?: string } = {}) {
  const storage = path.resolve(options.storage ?? process.env.XTML_REGISTRY_STORAGE ?? "data/registry.json");
  const token = options.publishToken ?? process.env.XTML_REGISTRY_TOKEN;
  const server = createServer(async (request, response) => {
    response.setHeader("content-type", "application/json; charset=utf-8");
    response.setHeader("access-control-allow-origin", "*");
    response.setHeader("access-control-allow-methods", "GET, PUT, OPTIONS");
    response.setHeader("access-control-allow-headers", "authorization, content-type");
    if (request.method === "OPTIONS") { response.writeHead(204).end(); return; }
    try {
      const url = new URL(request.url ?? "/", "http://localhost");
      if (request.method === "GET" && url.pathname === "/health") { response.writeHead(200).end(JSON.stringify({ name: "XTML Registry", protocol: 1 })); return; }
      const match = url.pathname.match(/^\/packages\/([a-z0-9][a-z0-9._-]*)$/);
      if (!match) { response.writeHead(404).end(JSON.stringify({ error: "Not found" })); return; }
      const name = decodeURIComponent(match[1]);
      const store = await readStore(storage);
      if (request.method === "GET") {
        const item = store[name];
        if (!item) { response.writeHead(404).end(JSON.stringify({ error: "Package not found" })); return; }
        response.writeHead(200).end(JSON.stringify(item)); return;
      }
      if (request.method !== "PUT") { response.writeHead(405).end(JSON.stringify({ error: "Method not allowed" })); return; }
      if (!token || request.headers.authorization !== "Bearer " + token) { response.writeHead(401).end(JSON.stringify({ error: "Publish authorization required" })); return; }
      let body = "";
      for await (const chunk of request) { body += chunk.toString(); if (Buffer.byteLength(body) > 5 * 1024 * 1024) { response.writeHead(413).end(JSON.stringify({ error: "Package payload exceeds 5 MiB" })); return; } }
      const payload = JSON.parse(body) as { manifest?: PackageManifest; files?: Record<string, string> };
      const manifest = payload.manifest;
      const files = payload.files;
      const errors = validatePackageManifest(manifest);
      if (errors.length || !manifest || manifest.name !== name || !files || typeof files !== "object" || Array.isArray(files)) { response.writeHead(400).end(JSON.stringify({ error: "Invalid package payload", details: errors })); return; }
      if (Object.keys(files).length > 500 || Object.entries(files).some(([file, value]) => !safeFile(file) || typeof value !== "string")) { response.writeHead(400).end(JSON.stringify({ error: "Invalid package files" })); return; }
      const pkg = store[name] ?? { name, versions: {} };
      if (pkg.versions[manifest.version]) { response.writeHead(409).end(JSON.stringify({ error: "That package version already exists" })); return; }
      pkg.versions[manifest.version] = { manifest, files };
      store[name] = pkg;
      await mkdir(path.dirname(storage), { recursive: true });
      const temporary = storage + ".tmp";
      await writeFile(temporary, JSON.stringify(store), "utf8");
      await rename(temporary, storage);
      response.writeHead(201).end(JSON.stringify({ published: name, version: manifest.version }));
    } catch (error) {
      response.writeHead(500).end(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }));
    }
  });
  server.listen(options.port ?? Number(process.env.PORT ?? 8787), options.host ?? "0.0.0.0");
  return server;
}
