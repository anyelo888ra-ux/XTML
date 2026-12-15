import test from "node:test";
import assert from "node:assert/strict";
import { createServer as unused } from "node:http";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { startRegistryServer } from "../registry-server";

test("registry requires a publish token and serves published package metadata", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "xtml-registry-"));
  const server = startRegistryServer({ port: 0, host: "127.0.0.1", storage: path.join(root, "registry.json"), publishToken: "test-secret" });
  try {
    await new Promise<void>((resolve) => server.once("listening", resolve));
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    const base = "http://127.0.0.1:" + address.port;
    const payload = {
      manifest: { name: "sample-lib", version: "1.0.0", dependencies: {} },
      files: { "xtml.package.json": JSON.stringify({ name: "sample-lib", version: "1.0.0", dependencies: {} }) }
    };
    const denied = await fetch(base + "/packages/sample-lib", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    assert.equal(denied.status, 401);
    const published = await fetch(base + "/packages/sample-lib", {
      method: "PUT",
      headers: { authorization: "Bearer test-secret", "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    assert.equal(published.status, 201);
    const retrieved = await fetch(base + "/packages/sample-lib");
    assert.equal(retrieved.status, 200);
    const data = await retrieved.json() as { name: string; versions: Record<string, unknown> };
    assert.equal(data.name, "sample-lib");
    assert.ok(data.versions["1.0.0"]);
  } finally {
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await rm(root, { recursive: true, force: true });
  }
});
