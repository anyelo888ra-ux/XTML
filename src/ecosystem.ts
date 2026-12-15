import { createDiagnostic, type XTMLDiagnostic } from "./diagnostics";
import { parseXTML, type Node } from "./compiler";

export interface PackageManifest {
  name: string;
  version: string;
  description?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
}

export interface PluginManifest {
  name: string;
  version: string;
  description?: string;
  entry: string;
  xtml: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validName(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9._-]*$/.test(value);
}

function validVersion(value: unknown): value is string {
  return typeof value === "string" && /^(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)(?:-[0-9A-Za-z.-]+)?$/.test(value);
}

function validateDependencyMap(value: unknown, field: string, errors: string[]): void {
  if (value === undefined) return;
  if (!isRecord(value)) {
    errors.push(`"${field}" must be an object mapping package names to version ranges.`);
    return;
  }
  for (const [name, version] of Object.entries(value)) {
    if (!validName(name) || typeof version !== "string" || version.trim() === "") {
      errors.push(`"${field}" contains an invalid package name or version for "${name}".`);
    }
  }
}

export function validatePackageManifest(value: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(value)) return ["Package manifest must contain a JSON object."];
  if (!validName(value.name)) errors.push('"name" must use lowercase letters, numbers, dots, underscores or hyphens.');
  if (!validVersion(value.version)) errors.push('"version" must be a semantic version such as 0.1.0.');
  if (value.description !== undefined && typeof value.description !== "string") errors.push('"description" must be a string.');
  validateDependencyMap(value.dependencies, "dependencies", errors);
  validateDependencyMap(value.devDependencies, "devDependencies", errors);
  return errors;
}

export function validatePluginManifest(value: unknown): string[] {
  const errors: string[] = [];
  if (!isRecord(value)) return ["Plugin manifest must contain a JSON object."];
  if (!validName(value.name)) errors.push('"name" must use lowercase letters, numbers, dots, underscores or hyphens.');
  if (!validVersion(value.version)) errors.push('"version" must be a semantic version such as 0.1.0.');
  if (typeof value.entry !== "string" || value.entry.trim() === "") errors.push('"entry" must point to the plugin entry file.');
  if (typeof value.xtml !== "string" || value.xtml.trim() === "") errors.push('"xtml" must declare the compatible XTML version range.');
  if (value.description !== undefined && typeof value.description !== "string") errors.push('"description" must be a string.');
  return errors;
}

function visit(node: Node, callback: (node: Node) => void): void {
  callback(node);
  for (const child of node.children) if (typeof child !== "string") visit(child, callback);
}

/** Run lightweight, non-mutating accessibility and markup checks on XTML source. */
export function lintXTML(source: string): XTMLDiagnostic[] {
  const ast = parseXTML(source);
  const diagnostics: XTMLDiagnostic[] = [];
  const ids = new Map<string, Node>();

  visit(ast, (node) => {
    if (node.tag === "#root") return;
    const offset = node.loc.start.offset;
    if (node.tag === "img" && !node.attrs.alt?.trim()) {
      diagnostics.push(createDiagnostic(source, "XTML-W001", '<img> should include a descriptive "alt" attribute.', offset, node.loc.end.offset, "warning"));
    }
    if (node.tag === "a" && !node.attrs.href?.trim()) {
      diagnostics.push(createDiagnostic(source, "XTML-W002", '<a> should include an "href" attribute.', offset, node.loc.end.offset, "warning"));
    }
    const id = node.attrs.id;
    if (id) {
      const previous = ids.get(id);
      if (previous) {
        diagnostics.push(createDiagnostic(source, "XTML-E005", `Duplicate id "${id}".`, offset, node.loc.end.offset, "error"));
      } else {
        ids.set(id, node);
      }
    }
  });

  return diagnostics;
}
