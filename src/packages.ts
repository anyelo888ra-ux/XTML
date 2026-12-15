import { createHash } from "node:crypto";
import { lstat, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { validatePackageManifest, type PackageManifest } from "./ecosystem";

export interface RegistryPackage {
  name: string;
  versions: Record<string, { manifest: PackageManifest; files: Record<string, string> }>;
}
export interface LockEntry { version: string; resolved: string; integrity: string; dependencies: Record<string, string>; }
export interface XTMLLockfile { lockfileVersion: 1; packages: Record<string, LockEntry>; }

function parseVersion(value: string): [number, number, number] | null {
  const match = value.match(/^(\d+)\.(\d+)\.(\d+)(?:-[0-9A-Za-z.-]+)?$/);
  return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : null;
}
function compare(a: string, b: string): number {
  const av = parseVersion(a), bv = parseVersion(b);
  if (!av || !bv) return 0;
  for (let i = 0; i < 3; i++) if (av[i] !== bv[i]) return av[i] - bv[i];
  return 0;
}
export function satisfiesVersion(version: string, range: string): boolean {
  const v = parseVersion(version);
  if (!v) return false;
  const r = range.trim();
  if (r === "*" || r === "latest") return true;
  if (r.startsWith("^") || r.startsWith("~")) {
    const base = parseVersion(r.slice(1));
    if (!base || compare(version, r.slice(1)) < 0) return false;
    return r[0] === "^" ? (base[0] > 0 ? v[0] === base[0] : base[1] > 0 ? v[0] === 0 && v[1] === base[1] : v[0] === 0 && v[1] === 0 && v[2] === base[2])
      : v[0] === base[0] && v[1] === base[1];
  }
  if (r.startsWith(">=")) return compare(version, r.slice(2).trim()) >= 0;
  return compare(version, r) === 0;
}
function safePackageName(name: string): boolean {
  return /^[a-z0-9][a-z0-9._-]*$/.test(name);
}
function safeRelativeFile(file: string): string {
  const normalized = path.posix.normalize(file.replace(/\\/g, "/"));
  if (!file || normalized === "." || normalized.startsWith("../") || normalized.startsWith("/") || normalized.includes("/../")) {
    throw new Error("Registry package contains an unsafe file path: " + file);
  }
  return normalized;
}
function digest(files: Record<string, string>): string {
  const hash = createHash("sha256");
  for (const key of Object.keys(files).sort()) hash.update(key).update("\0").update(files[key]).update("\0");
  return "sha256-" + hash.digest("hex");
}
async function fetchPackage(registry: string, name: string): Promise<RegistryPackage> {
  const url = registry.replace(/\/+$/, "") + "/packages/" + encodeURIComponent(name);
  const response = await fetch(url, { headers: { accept: "application/vnd.xtml.registry+json, application/json" } });
  if (!response.ok) throw new Error("Registry request failed (" + response.status + "): " + url);
  const data = await response.json() as RegistryPackage;
  if (data.name !== name || !data.versions || typeof data.versions !== "object") throw new Error("Invalid registry metadata for " + name);
  return data;
}
async function readManifest(pathname: string): Promise<PackageManifest> {
  const manifest = JSON.parse(await readFile(pathname, "utf8")) as unknown;
  const errors = validatePackageManifest(manifest);
  if (errors.length) throw new Error("Invalid package manifest:\n" + errors.join("\n"));
  return manifest as PackageManifest;
}

export async function installPackages(options: { cwd?: string; registry: string }): Promise<XTMLLockfile> {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const manifest = await readManifest(path.join(cwd, "xtml.package.json"));
  const lockPath = path.join(cwd, "xtml.lock.json");
  const lock: XTMLLockfile = { lockfileVersion: 1, packages: {} };
  const pending = Object.entries(manifest.dependencies ?? {});
  const selected = new Map<string, string>();
  const registry = options.registry.replace(/\/+$/, "");
  while (pending.length) {
    const [name, range] = pending.shift()!;
    if (!safePackageName(name)) throw new Error("Invalid package name: " + name);
    const already = selected.get(name);
    if (already) {
      if (!satisfiesVersion(already, range)) throw new Error("Conflicting version ranges for " + name + ": " + already + " does not satisfy " + range);
      continue;
    }
    const metadata = await fetchPackage(registry, name);
    const versions = Object.keys(metadata.versions).filter((version) => satisfiesVersion(version, range)).sort(compare);
    const version = versions[versions.length - 1];
    if (!version) throw new Error("No version of " + name + " satisfies " + range);
    const release = metadata.versions[version];
    const errors = validatePackageManifest(release.manifest);
    if (errors.length || release.manifest.name !== name || release.manifest.version !== version || !release.files || typeof release.files !== "object") throw new Error("Registry returned an invalid manifest for " + name + "@" + version);
    if (typeof release.files["xtml.package.json"] !== "string") throw new Error("Registry package is missing xtml.package.json: " + name);
    selected.set(name, version);
    const integrity = digest(release.files);
    const packageDir = path.join(cwd, "node_modules", name);
    await rm(packageDir, { recursive: true, force: true });
    for (const [file, content] of Object.entries(release.files)) {
      const safe = safeRelativeFile(file);
      if (typeof content !== "string") throw new Error("Invalid file content in " + name + ": " + file);
      const destination = path.resolve(packageDir, safe);
      if (!destination.startsWith(packageDir + path.sep)) throw new Error("Package path escapes installation directory.");
      await mkdir(path.dirname(destination), { recursive: true });
      const bytes = file.endsWith(".wasm") && content.startsWith("base64:") ? Buffer.from(content.slice(7), "base64") : Buffer.from(content, "utf8");
      await writeFile(destination, bytes, { flag: "w" });
    }
    const deps = release.manifest.dependencies ?? {};
    lock.packages[name] = { version, resolved: registry + "/packages/" + encodeURIComponent(name), integrity, dependencies: deps };
    for (const dependency of Object.entries(deps)) pending.push(dependency);
  }
  await writeFile(lockPath, JSON.stringify(lock, null, 2) + "\n", "utf8");
  return lock;
}

async function collectInstalledFiles(root: string, current = root): Promise<Record<string, string>> {
  const files: Record<string, string> = {};
  for (const entry of await readdir(current, { withFileTypes: true })) {
    const full = path.join(current, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) Object.assign(files, await collectInstalledFiles(root, full));
    else if (entry.isFile()) {
      const relative = path.relative(root, full).split(path.sep).join("/");
      const bytes = await readFile(full);
      files[relative] = relative.endsWith(".wasm") ? "base64:" + bytes.toString("base64") : bytes.toString("utf8");
    }
  }
  return files;
}

async function collectInstalledFiles(root: string, current = root): Promise<Record<string, string>> {
  const files: Record<string, string> = {};
  for (const entry of await readdir(current, { withFileTypes: true })) {
    const full = path.join(current, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) Object.assign(files, await collectInstalledFiles(root, full));
    else if (entry.isFile()) {
      const relative = path.relative(root, full).split(path.sep).join("/");
      const bytes = await readFile(full);
      files[relative] = relative.endsWith(".wasm") ? "base64:" + bytes.toString("base64") : bytes.toString("utf8");
    }
  }
  return files;
}

export async function verifyLockfile(cwd = process.cwd()): Promise<string[]> {
  const root = path.resolve(cwd);
  const lock = JSON.parse(await readFile(path.join(root, "xtml.lock.json"), "utf8")) as XTMLLockfile;
  const issues: string[] = [];
  if (lock.lockfileVersion !== 1 || !lock.packages || typeof lock.packages !== "object") return ["Unsupported or invalid XTML lockfile."];
  for (const [name, entry] of Object.entries(lock.packages)) {
    const packageDir = path.join(root, "node_modules", name);
    if (!safePackageName(name)) { issues.push("Invalid package name in lockfile: " + name); continue; }
    try {
      const files = await collectInstalledFiles(packageDir);
      const installed = JSON.parse(files["xtml.package.json"] ?? "null") as PackageManifest | null;
      if (!installed || installed.name !== name || installed.version !== entry.version) {
        issues.push("Installed package metadata mismatch: " + name + "@" + entry.version);
        continue;
      }
      if (digest(files) !== entry.integrity) issues.push("Integrity mismatch: " + name + "@" + entry.version);
      for (const dependency of Object.keys(entry.dependencies ?? {})) {
        if (!safePackageName(dependency)) issues.push("Invalid dependency name in " + name + ": " + dependency);
        else if (!lock.packages[dependency]) issues.push("Missing dependency in lockfile: " + dependency + " (required by " + name + ")");
      }
    } catch {
      issues.push("Missing or unreadable installed package: " + name + "@" + entry.version);
    }
  }
  return issues;
}

async function collectPackageFiles(root: string, current = root): Promise<Record<string, string>> {
  const files: Record<string, string> = {};
  for (const entry of await readdir(current, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git" || entry.name === "coverage" || entry.name === "data" || entry.name === "secrets" || entry.name === "credentials" || entry.name.startsWith(".env")) continue;
    const full = path.join(current, entry.name);
    if (entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) Object.assign(files, await collectPackageFiles(root, full));
    else if (entry.isFile()) {
      const relative = path.relative(root, full).split(path.sep).join("/");
      if (relative === "xtml.lock.json" || relative.endsWith(".pem") || relative.endsWith(".key") || relative.includes("/.env")) continue;
      const content = await readFile(full);
      if (content.length > 1024 * 1024) throw new Error("Package file exceeds 1 MiB: " + relative);
      files[relative] = relative.endsWith(".wasm") ? "base64:" + content.toString("base64") : content.toString("utf8");
    }
  }
  return files;
}

export async function publishPackage(options: { cwd?: string; registry: string; token: string }): Promise<void> {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const manifest = await readManifest(path.join(cwd, "xtml.package.json"));
  if (!options.token) throw new Error("Set XTML_REGISTRY_TOKEN before publishing.");
  const files = await collectPackageFiles(cwd);
  files["xtml.package.json"] = JSON.stringify(manifest, null, 2) + "\n";
  const url = options.registry.replace(/\/+$/, "") + "/packages/" + encodeURIComponent(manifest.name);
  const response = await fetch(url, {
    method: "PUT",
    headers: { authorization: "Bearer " + options.token, "content-type": "application/json" },
    body: JSON.stringify({ manifest, files })
  });
  if (!response.ok) throw new Error("Publish failed (" + response.status + "): " + await response.text());
}
