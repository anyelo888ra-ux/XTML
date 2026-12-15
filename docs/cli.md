# XTML command-line interface

The CLI is the first user-facing client of the XTML command engine. The desktop application is planned to call the same command layer rather than implementing a second set of build behaviors.

## Commands

| Command | Purpose |
|---|---|
| `xtml help` | Show available commands and options |
| `xtml version` | Print the CLI version |
| `xtml build <file.xtml> --target <target>` | Compile to HTML, React bridge, Next.js bridge or Svelte bridge |
| `xtml check <file.xtml>` | Parse and validate XTML syntax |
| `xtml inspect <file.xtml>` | Show a small AST summary |
| `xtml lint <file.xtml>` | Run markup and accessibility checks |
| `xtml format <file.xtml>` | Format XTML source |
| `xtml init [name]` | Create a project package manifest |
| `xtml package check` | Validate package metadata |
| `xtml packages` | List declared dependencies |
| `xtml install` | Resolve dependencies, install files and write a lockfile |
| `xtml verify` | Verify installed package files against the lockfile |
| `xtml publish` | Publish a new package version |
| `xtml plugin check` | Validate plugin metadata |
| `xtml plugin run` | Run a restricted WebAssembly plugin |
| `xtml registry serve` | Start a self-hosted registry service |

## Examples

```bash
xtml help
xtml check examples/hello.xtml
xtml lint examples/hello.xtml
xtml format examples/hello.xtml
xtml build examples/hello.xtml --target html
xtml build examples/hello.xtml --target react -o src/XTMLView.tsx
xtml build examples/hello.xtml --target next -o app/page.tsx
xtml build examples/hello.xtml --target svelte -o src/XTMLView.svelte
xtml init my-site
```

## Package registry

Set `XTML_REGISTRY_URL` to a deployed XTML registry. Use `xtml registry serve` to run the included self-hosted service. Publishing also requires `XTML_REGISTRY_TOKEN`. See [ecosystem.md](ecosystem.md) for deployment, package format, security and limitations.

```bash
xtml install
xtml verify
xtml publish
```

## Plugins

Only WebAssembly plugins are accepted by `xtml plugin run`. The current ABI exports `run` and imports only the bounded `env.memory`; no filesystem, network or general host APIs are provided. See [ecosystem.md](ecosystem.md).

## Framework targets

The React and Next.js targets currently generate TSX HTML-bridge components; Svelte generates a component using `{@html}`. They are not native component transforms yet. HTML remains the full compiler target.

## Command engine direction

Commands are registered in one dispatcher. Future Studio actions should invoke the same command definitions and receive structured diagnostics and exit statuses. The long-term native implementation is planned in Rust; this CLI remains part of the existing TypeScript prototype until the Rust compiler can replace it without breaking current output.
