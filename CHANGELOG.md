# Changelog

## Unreleased

### XTML 0.5 Ecosystem — foundations in development

- Added `xtml.package.json` validation and `xtml init` project-manifest scaffolding.
- Added `xtml packages` to list declared dependencies without pretending to install them.
- Added `xtml.plugin.json` validation through `xtml plugin check`; plugin code is not loaded or executed.
- Added `xtml lint` with image alt-text, link-href and duplicate-ID diagnostics.
- Added automated tests, manifest examples and ecosystem documentation for package, plugin and lint foundations.
- Kept the official package version at 0.1.0; the 0.5 milestone is not declared complete.


### XTML 0.2 Core — in development

- Redesigned the official XTML website to introduce file-based pages, clean URLs and project configuration.
- Proposed `xtml-config.conxtml` as the central project configuration file.
- Documented folder-based route mapping, index pages, URL normalization and redirect validation.
- Added an example project configuration file and routing architecture reference.
- Aligned the public roadmap to the agreed 0.2 Core, 0.5 Ecosystem, 0.8 Studio and 1.0 Launch milestones.
- Clarified that project routing and config-driven redirects are planned and are not yet implemented by the current single-file compiler.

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
- Added a centralized CLI command dispatcher with `help`, `version`, `check`, `inspect` and `build` commands.
- Added explicit `--target html` selection and clear errors for framework targets that are not implemented yet.
- Documented the command engine and the planned native Rust compiler/CLI and cross-platform XTML Studio.
- Preserved the existing HTML compiler and website build workflow.
- Defined XTML's planned multi-engine direction: HTML, React, Next.js and Svelte.
- Documented automatic, single-engine and hybrid modes, including the distinction between component integrations and application frameworks.
- Clarified that framework integrations are not implemented in the current compiler yet.
- Added a build script that compiles `website/index.xtml` into `site/index.html`.
- Added an npm command for building the official website.
- Updated GitHub Actions to run compiler tests and build the XTML website.

## 0.1.0 — Initial development

- Defined the first XTML document structure.
- Added a small parser and HTML compiler.
- Added a command-line build command.
- Added a starter example and the official website source in XTML.
- Documented the initial syntax and current limitations.
