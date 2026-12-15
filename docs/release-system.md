# XTML release and distribution system

Status: planned. This workflow must not publish placeholder or fake installers. It becomes active when the native Rust CLI and XTML Studio projects exist and build successfully.

## Release trigger

Use version tags such as \`v1.0.0\` (and later \`v1.0.1\`, \`v1.1.0\`, etc.). A release workflow should:

1. Read and validate the version from the repository's single version source.
2. Build and test the native compiler and CLI.
3. Build XTML Studio for each supported operating system.
4. Package the outputs with consistent names.
5. Generate release notes from the version's changelog section and recent commits.
6. Create or update the matching GitHub Release and upload every artifact.
7. Fail the release if any required platform build or artifact is missing.

Do not publish a release from every ordinary push to \`main\`. Pushes should run validation/CI; a version tag should create a public release.

## Planned artifacts

| Platform | Artifact | Notes |
|---|---|---|
| Windows x64 | \`XTML-Setup-<version>.exe\` | Windows installer |
| macOS | \`XTML-<version>.dmg\` | macOS disk image; signing/notarization may be required for smooth distribution |
| Linux x64 | \`XTML-<version>.AppImage\` | Portable application image |
| Linux (optional) | \`xtml_<version>_amd64.deb\` | Debian/Ubuntu package |

Also publish the native CLI as platform-specific archives or installers, for example \`xtml-cli-windows-x64.zip\`, \`xtml-cli-macos-arm64.tar.gz\`, and \`xtml-cli-linux-x64.tar.gz\`. The CLI and Studio versions must match.

## Release metadata

Each GitHub Release should contain:

- **Name:** \`XTML v<version> — <release title>\`.
- **Tag:** exact semantic version, prefixed with \`v\`.
- **Description:** generated from the matching \`CHANGELOG.md\` version section, including the latest update summary, important changes, fixes and known limitations.
- **Assets:** all successful platform installers and CLI packages, with SHA-256 checksums.
- **Prerelease/draft:** use a draft for validation before publishing stable releases; mark preview versions as prereleases.

Never label an artifact as a stable release if its version, platform, checksum or build status does not match the release metadata.

## Version source of truth

The project must adopt one canonical version source (recommended: Cargo workspace version once the Rust workspace exists). The workflow should read that version rather than hardcoding it separately in each platform job. The tag must match the canonical version. Update \`CHANGELOG.md\` before tagging.

## Build matrix

Use GitHub-hosted runners appropriate to each target:

- Windows runner for \`.exe\`.
- macOS runner for \`.dmg\`.
- Linux runner for \`.AppImage\` and optional \`.deb\`.

Use a matrix where practical, upload each build as a workflow artifact, then have a final release job download all artifacts and publish them together. Configure least-privilege workflow permissions and protect signing/notarization credentials with GitHub Actions secrets. Never commit signing keys or certificates.

## Required checks before enabling public releases

- Native compiler and Studio builds pass on all supported operating systems.
- Automated tests pass.
- Installers launch and the CLI works on clean test environments.
- App version, release tag, release title and changelog section agree.
- SHA-256 checksums are generated and verified.
- Missing platform builds fail the release instead of silently publishing a partial stable release.
- macOS signing/notarization and Windows reputation/signing strategy are documented.

## Current state

The repository currently has a TypeScript prototype CLI and HTML compiler. It does not yet contain the native Rust workspace or XTML Studio desktop application, so it cannot produce genuine Windows, macOS or Linux desktop installers yet. This document is the release design, not an active packaging workflow.
