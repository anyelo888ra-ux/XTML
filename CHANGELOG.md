# Changelog

## Unreleased

- Added a centralized CLI command dispatcher with \`help\`, \`version\`, \`check\`, \`inspect\` and \`build\` commands.
- Added explicit \`--target html\` selection and clear errors for framework targets that are not implemented yet.
- Documented the command engine and the planned native Rust compiler/CLI and cross-platform XTML Studio.
- Preserved the existing HTML compiler and website build workflow.

- Defined XTML's planned multi-engine direction: HTML, React, Next.js and Svelte.
- Documented automatic, single-engine and hybrid modes, including the distinction between component integrations and application frameworks.
- Clarified that framework integrations are not implemented in the current compiler yet.
- Added a build script that compiles \`website/index.xtml\` into \`site/index.html\`.
- Added an npm command for building the official website.
- Updated GitHub Actions to run compiler tests and build the XTML website.

## 0.1.0 — Initial development

- Defined the first XTML document structure.
- Added a small parser and HTML compiler.
- Added a command-line build command.
- Added a starter example and the official website source in XTML.
- Documented the initial syntax and current limitations.
