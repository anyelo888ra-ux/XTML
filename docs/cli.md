# XTML command-line interface

The CLI is the first user-facing client of the XTML command engine. The desktop application is planned to call the same command layer rather than implementing a second set of build behaviors.

## Commands

| Command | Purpose |
|---|---|
| \`xtml help\` | Show available commands and options |
| \`xtml version\` | Print the CLI version |
| \`xtml build <file.xtml>\` | Compile to HTML |
| \`xtml check <file.xtml>\` | Parse the source and validate its current syntax |
| \`xtml inspect <file.xtml>\` | Show a small AST summary |
| \`xtml lint <file.xtml>\` | Run markup and accessibility checks |
| \`xtml init [name]\` | Create a project package manifest |
| \`xtml package check\` | Validate package metadata |
| \`xtml packages\` | List declared dependencies |
| \`xtml plugin check\` | Validate plugin metadata |

## Examples

\`\`\`bash
xtml help
xtml version
xtml check examples/hello.xtml
xtml inspect examples/hello.xtml
xtml build examples/hello.xtml --target html -o dist/index.html
xtml lint examples/hello.xtml
xtml init my-site
xtml package check
xtml packages
xtml plugin check
\`\`\`

## Ecosystem commands

The prototype includes a first set of ecosystem foundations: project/package manifest validation, declared dependency listing, plugin manifest validation and a non-mutating linter. See [ecosystem.md](ecosystem.md) for manifest formats, lint rules and current limitations. Package installation, registry publishing and plugin execution are not implemented.

## Targets

Only \`html\` is implemented by the current compiler. React, Svelte, Next.js and hybrid output are planned adapters. Asking for an unavailable target returns an explicit error instead of silently generating the wrong output.

## Command engine direction

Commands are registered in one dispatcher. Future Studio actions should invoke the same command definitions and receive structured diagnostics and exit statuses. The long-term native implementation is planned in Rust; this CLI remains part of the existing TypeScript prototype until the Rust compiler can replace it without breaking current output.
