# XTML Registry Service

This folder documents the self-hosted registry implementation in `src/registry-server.ts`.

## Run locally

Build the project, set a private publishing token, then start the service:

```bash
npm install
npm run build
# Linux/macOS
export XTML_REGISTRY_TOKEN="use-a-long-random-secret"
export XTML_REGISTRY_STORAGE="./data/registry.json"
node dist/cli.js registry serve --port 8787
```

Health check: `GET http://localhost:8787/health`.

## Publish and install

In a package project:

```bash
export XTML_REGISTRY_URL="http://localhost:8787"
export XTML_REGISTRY_TOKEN="the-same-private-secret"
xtml publish
```

In a consumer project:

```bash
export XTML_REGISTRY_URL="http://localhost:8787"
xtml install
xtml verify
```

## API

- `GET /packages/:name` returns the package and all published versions.
- `PUT /packages/:name` publishes a version. Send JSON `{ "manifest": ..., "files": { "relative/path": "UTF-8 content" } }` with `Authorization: Bearer <token>`.
- `GET /health` returns service health.

The service is a minimal prototype: it stores the registry index as one JSON file, allows public reads and token-authenticated writes, and rejects unsafe paths, duplicate versions and oversized payloads. It is not a managed public registry. For internet deployment, use HTTPS, persistent storage, backups, request rate limits, monitoring, a strong secret stored outside source control, and a single-writer or database-backed storage layer. Never commit registry data or tokens.
