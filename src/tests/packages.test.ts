import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { installPackages, verifyLockfile } from "../packages";

test("installs a registry package and verifies the generated lockfile", async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), "xtml-packages-"));
  const release = {
    manifest: { name: "hello-lib", version: "1.2.0", dependencies: {} },
    files: {
      "xtml.package.json": JSON.stringify({ name: "hello-lib", version: "1.2.0", dependencies: {} }),
      "index.xtml": "<component><text>Hello</text></component>"
    }
  };
  const server = createServer((request, response) => {
    if (request.url === "/packages/hello-lib" && request.method === "GET") {
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ name: "hello-lib", versions: { "1.2.0": release } }));
      return;
    }
    response.writeHead(404).end();
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  assert.ok(address && typeof address !== "string");
  try {
    await writeFile(path.join(root, "xtml.package.json"), JSON.stringify({
      name: "sample-app", version: "0.1.0", dependencies: { "hello-lib": "^1.0.0" }
    }));
    const lock = await installPackages({ cwd: root, registry: "http://127.0.0.1:" + address.port });
    assert.equal(lock.packages["hello-lib"].version, "1.2.0");
    assert.equal(await readFile(path.join(root, "node_modules/hello-lib/index.xtml"), "utf8"), release.files["index.xtml"]);
    assert.deepEqual(await verifyLockfile(root), []);
    await writeFile(path.join(root, "node_modules/hello-lib/index.xtml"), "tampered");
    assert.ok((await verifyLockfile(root)).some((issue) => issue.includes("Integrity mismatch")));
  } finally {
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await rm(root, { recursive: true, force: true });
  }
});
