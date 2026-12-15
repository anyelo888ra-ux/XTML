# XTML Ecosystem

This guide documents the working ecosystem foundations in the TypeScript prototype. The official package version remains 0.1.0; the XTML 0.5 milestone is not declared complete.

## 1. Package manifests and dependency installation

Create a project manifest:

```bash
xtml init my-site
```

The command creates `xtml.package.json`. Declare dependencies using exact, caret, tilde or minimum-version ranges:

```json
{
  "name": "my-site",
  "version": "0.1.0",
  "description": "An XTML project",
  "dependencies": {
    "xtml-ui": "^0.5.0"
  }
}
```

Configure a registry and install:

```bash
# Linux/macOS
export XTML_REGISTRY_URL="https://your-registry.example"
xtml install
xtml verify
```

`xtml install` resolves transitive dependencies, selects the newest matching version, installs package files under `node_modules/`, and writes `xtml.lock.json` with versions and SHA-256 integrity hashes. `xtml verify` checks installed manifests, dependency presence and file integrity.

The current resolver supports exact versions, `*`, `latest`, `^`, `~` and `>=` ranges. It intentionally fails on conflicting requirements for the same package rather than silently choosing an incompatible version. It does not yet support scoped package names, optional/peer dependencies, platform-specific packages or multiple versions of one dependency.

## 2. Self-hosted package registry

XTML includes a small registry API that can be hosted by the project owner:

```bash
# Set a long, private publish token before starting the service.
export XTML_REGISTRY_TOKEN="replace-with-a-private-random-token"
export XTML_REGISTRY_STORAGE="./data/registry.json"
node dist/cli.js registry serve --port 8787
```

The service exposes:

- `GET /health` — health and protocol version.
- `GET /packages/:name` — public package metadata and version file contents.
- `PUT /packages/:name` — publish a new version (Bearer token required).

Publish from a package directory:

```bash
export XTML_REGISTRY_URL="https://your-registry.example"
export XTML_REGISTRY_TOKEN="your-private-publish-token"
xtml publish
```

The registry rejects duplicate versions, unsafe file paths, more than 500 files, and payloads larger than 5 MiB. The registry stores data in a JSON file, so production hosting needs persistent storage, HTTPS, backups, rate limiting and a proper secret manager. Do not expose the publish token in client-side code or commit it to Git.

**Availability:** the registry server implementation is in this repository, but no shared public registry instance is hosted by the XTML project yet. You must deploy your own instance and set `XTML_REGISTRY_URL`.

## 3. Plugin runtime

A plugin manifest is named `xtml.plugin.json`:

```json
{
  "name": "example-wasm-plugin",
  "version": "0.1.0",
  "description": "A minimal WebAssembly plugin",
  "entry": "plugin.wasm",
  "xtml": "^0.1.0"
}
```

Validate and run:

```bash
xtml plugin check
xtml plugin run
```

The runtime accepts WebAssembly plugins only. A plugin must export a `run` function and import exactly one item: `env.memory`. XTML supplies bounded memory (up to 16 MiB), no filesystem, network, process or host-function imports, a worker thread, and a short execution timeout. JavaScript plugin files are rejected and are never evaluated.

This is a deliberately small compute-only plugin ABI, not a general extension API. Plugins cannot currently add compiler passes, register CLI commands or access project files. Treat third-party binaries as untrusted and review them before running; the worker boundary is a defense-in-depth measure, not a formal security certification.

## 4. Formatter

Format to standard output:

```bash
xtml format pages/index.xtml
```

Write a separate file or explicitly update the source:

```bash
xtml format pages/index.xtml -o pages/index.formatted.xtml
xtml format pages/index.xtml --write
```

The formatter normalizes indentation and places tags on separate lines. It is an initial structural formatter; it does not yet provide configurable quote styles, wrapping, editor integrations or a guarantee of formatting every unusual mixed-content construct without changes.

## 5. React, Next.js and Svelte adapters

Generate a framework bridge:

```bash
xtml build pages/home.xtml --target react -o src/XTMLView.tsx
xtml build pages/home.xtml --target next -o app/page.tsx
xtml build pages/home.xtml --target svelte -o src/XTMLView.svelte
```

The React and Next.js targets generate TSX components that render the compiled full document in a sandboxed iframe. The Svelte target generates an iframe-based Svelte component. React/Next.js output requires React in the host project.

These are HTML bridge adapters, not native framework component compilation. They do not yet translate XTML components into idiomatic React/Svelte components, provide hydration boundaries, map server/client components, or configure a complete Next.js application. Only include trusted XTML source in HTML bridge output because embedded scripts and HTML are part of the generated document.

## 6. Current limitations and next work

- One active version per package name in a project; conflicts fail explicitly.
- The registry is self-hostable but has no official public deployment.
- Package archives are JSON file maps with size limits, not compressed binary archives.
- Plugins are compute-only WebAssembly modules with no host capability API.
- Framework targets are HTML bridges rather than native component adapters.
- Formatter behavior needs broader syntax fixtures and editor support.
- The next steps are registry deployment, stronger package signatures/provenance, richer plugin capabilities with explicit permissions, native framework transforms and full compatibility tests.

Do not describe any of these limitations as completed features.
