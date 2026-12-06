import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const registry = JSON.parse(await readFile(new URL("../src/services/master-agent-registry.json", import.meta.url), "utf8"));

test("master registry defines sixteen distinct specialist roles", () => {
  assert.equal(registry.length, 16);
  assert.equal(new Set(registry.map(agent => agent.id)).size, 16);
});

test("each role has a distinct domain and non-empty specialty", () => {
  assert.equal(new Set(registry.map(agent => agent.domain)).size, 16);
  for (const agent of registry) {
    assert.ok(agent.id && agent.name && agent.domain && agent.specialty);
    assert.ok(Array.isArray(agent.capabilities) && agent.capabilities.length > 0);
  }
});

test("no executable tools are claimed before adapters are implemented", () => {
  for (const agent of registry) {
    assert.equal(agent.executionMode, "analysis-only");
    assert.deepEqual(agent.executableTools, []);
  }
});
