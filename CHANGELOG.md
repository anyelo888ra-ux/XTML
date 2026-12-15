# Changelog

## Unreleased

### XTML 0.2 Core — in development

- Added structured parser diagnostics with stable codes `XTML-E001` through `XTML-E004`.
- Added source spans to AST nodes, including line, column and offset positions.
- Added regression tests for diagnostic codes, severity and AST source locations.
- Documented the diagnostic model and reserved warning-code namespace; warning emission is not implemented yet.

- Fixed strict TypeScript nullability errors when parsing opening-tag names.
- Added regression coverage for self-closing tags, HTML void elements and escaped attribute values.
- Documented the parser's current supported element behavior and strict TypeScript guard.

- Fixed parser behavior so mismatched, unexpected and unclosed tags produce clear syntax errors.
- Added parser regression tests for malformed nesting, comments and literal less-than text.
- Fixed CLI positional file detection when options appear before the input path.

- Added the planned cross-platform release pipeline design for Windows installers, macOS disk images, Linux AppImages and optional Debian packages.
- Specified tag-based GitHub Releases, canonical versioning, changelog-derived release descriptions, checksums and required platform build validation.
- Documented that automated desktop packaging will be enabled after the native Rust compiler and XTML Studio exist.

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
