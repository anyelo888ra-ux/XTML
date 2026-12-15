# XTML project routing and configuration

Status: proposed project feature for the XTML 0.2 Core milestone. The current compiler does not yet discover page folders, read this configuration file, generate a route manifest, or apply redirects.

## Project layout

The proposed default convention is:

```text
my-site/
├── xtml-config.conxtml
└── pages/
    ├── index.xtml
    ├── about.xtml
    └── blog/
        ├── index.xtml
        └── post.xtml
```

The source extension is never part of a public URL. It identifies the source format on disk only.

| Source file | Public route |
|---|---|
| `pages/index.xtml` | `/` |
| `pages/about.xtml` | `/about` |
| `pages/contact.xtml` | `/contact` |
| `pages/blog/index.xtml` | `/blog` |
| `pages/blog/post.xtml` | `/blog/post` |

## Route rules

1. The configured pages directory is scanned recursively.
2. Each `.xtml` page maps to its relative path with the extension removed.
3. A file named `index.xtml` maps to its containing directory. The root `pages/index.xtml` maps to `/`.
4. Folder names become URL path segments.
5. Route generation must normalize separators to `/` on every operating system.
6. The default URL policy is no trailing slash except for the root route.
7. Route collisions after normalization are errors, not silent overwrites.
8. The source filename and extension remain unchanged on disk.
9. Dynamic segments, layouts, middleware and API routes are not part of this first routing proposal.

## Configuration file

The project-level configuration is named exactly `xtml-config.conxtml`. It uses an XML-like XTML configuration syntax:

```xtml
<xtml-config version="1">
  <project name="my-site" />
  <pages directory="pages" index="index.xtml" />
  <routing trailing-slash="never" case-sensitive="false">
    <redirect from="/old-page" to="/about" status="301" />
    <redirect from="/temporary" to="/contact" status="302" />
  </routing>
  <build output="dist" target="html" />
</xtml-config>
```

### Initial configuration keys

| Element / attribute | Meaning | Proposed default |
|---|---|---|
| `project name` | Project display name | Folder name |
| `pages directory` | Directory scanned for pages | `pages` |
| `pages index` | Index filename | `index.xtml` |
| `routing trailing-slash` | `never`, `always` or `preserve` | `never` |
| `routing case-sensitive` | Whether route matching distinguishes case | `false` |
| `redirect from/to` | Redirect source and destination paths | Required |
| `redirect status` | HTTP redirect status: initially `301` or `302` | `301` |
| `build output` | Build output directory | `dist` |
| `build target` | Build target | `html` |

Redirect destinations must be validated. The first implementation should reject malformed paths, duplicate sources and redirect loops. Redirects are deployment output/configuration; a static HTML file alone cannot enforce server-side HTTP status codes. The build should emit a redirect manifest or provider-specific output, and clearly report when a hosting platform cannot apply it.

## Planned CLI

The future project-aware CLI is expected to support commands similar to:

```bash
xtml init my-site
xtml check
xtml routes
xtml build
```

- `init` creates a starter project and configuration.
- `check` validates project configuration and all discovered pages.
- `routes` prints the source-to-URL map and redirect rules.
- `build` compiles pages and emits the route/redirect manifest.

These commands are design targets, not current CLI commands. The existing CLI still accepts a single `.xtml` file.

## Future configuration areas

The configuration format may grow to cover aliases, assets, public files, environment profiles, localization, SEO defaults, plugins, engine selection, build optimization and deployment adapters. Each feature must be specified and validated before being advertised as supported.

## Compatibility and safety

- Unknown configuration elements should produce a diagnostic with a source location.
- Invalid paths must not escape the project root.
- Build output must not overwrite source files.
- Redirects must be checked for loops and duplicate sources.
- Configuration parsing must not execute embedded scripts.
- The configuration schema should be versioned so future XTML releases can migrate projects safely.
