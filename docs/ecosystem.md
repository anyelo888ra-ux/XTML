# XTML Ecosystem

Status: initial foundations are implemented in the TypeScript prototype. This is not yet a public package registry or a remote plugin marketplace.

## Project packages

Every project can use an `xtml.package.json` manifest:

```json
{
  "name": "my-site",
  "version": "0.1.0",
  "description": "An XTML project",
  "dependencies": {
    "xtml-ui": "^0.5.0"
  },
  "devDependencies": {}
}
```

Supported fields:

- `name`: lowercase package identifier using letters, numbers, dots, underscores or hyphens.
- `version`: semantic version.
- `description`: optional string.
- `dependencies` and `devDependencies`: optional maps of package identifiers to non-empty version/range strings.

Commands:

```bash
xtml init my-site
xtml package check
xtml packages
```

The current package command validates and lists declarations. It does not download, install, resolve, publish or execute packages. A lockfile and registry protocol are future work.

## Plugins

Plugins describe their metadata in `xtml.plugin.json`:

```json
{
  "name": "my-plugin",
  "version": "0.1.0",
  "description": "An example XTML plugin",
  "entry": "dist/index.js",
  "xtml": "^0.5.0"
}
```

Validate a plugin manifest with:

```bash
xtml plugin check
```

The current command validates metadata only. It does not load plugin code. Plugin permissions, sandboxing, lifecycle hooks, compatibility negotiation and distribution are not implemented.

## Linter

Run:

```bash
xtml lint pages/index.xtml
```

Initial rules:

| Code | Severity | Rule |
|---|---|---|
| `XTML-W001` | warning | Images should include descriptive `alt` text. |
| `XTML-W002` | warning | Links should include an `href`. |
| `XTML-E005` | error | Element IDs must be unique within a document. |

The linter reports source locations and does not modify source files. Parser errors are still reported by the parser.

## Next ecosystem stages

- Dependency resolution and a reproducible lockfile.
- Local package linking and package installation.
- A versioned package registry and publishing workflow.
- Plugin API, declared permissions and a safe execution model.
- Formatter, analyzer, templates and framework adapters.
- Automated compatibility tests for HTML, React, Next.js and Svelte.

These are not advertised as available until implemented and tested.
