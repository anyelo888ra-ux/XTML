import test from "node:test";
import assert from "node:assert/strict";
import { lintXTML, validatePackageManifest, validatePluginManifest } from "../ecosystem";

test("accepts a valid XTML package manifest", () => {
  assert.deepEqual(validatePackageManifest({
    name: "demo-site",
    version: "0.5.0",
    dependencies: { "xtml-ui": "^0.5.0" }
  }), []);
});

test("rejects invalid package names, versions and dependency maps", () => {
  const errors = validatePackageManifest({
    name: "Demo Site",
    version: "latest",
    dependencies: []
  });
  assert.equal(errors.length, 3);
});

test("accepts a valid XTML plugin manifest", () => {
  assert.deepEqual(validatePluginManifest({
    name: "image-tools",
    version: "1.2.0",
    entry: "dist/index.js",
    xtml: "^0.5.0"
  }), []);
});

test("requires plugin entry and XTML compatibility", () => {
  const errors = validatePluginManifest({ name: "plugin", version: "0.1.0" });
  assert.equal(errors.length, 2);
});

test("lints missing image alt text and anchor href", () => {
  const diagnostics = lintXTML('<app><img src="cover.png" /><a>Open</a></app>');
  assert.deepEqual(diagnostics.map((item) => item.code), ["XTML-W001", "XTML-W002"]);
  assert.ok(diagnostics.every((item) => item.severity === "warning"));
});

test("reports duplicate IDs as errors", () => {
  const diagnostics = lintXTML('<app><div id="same" /><section id="same" /></app>');
  assert.equal(diagnostics.length, 1);
  assert.equal(diagnostics[0].code, "XTML-E005");
  assert.equal(diagnostics[0].severity, "error");
});
