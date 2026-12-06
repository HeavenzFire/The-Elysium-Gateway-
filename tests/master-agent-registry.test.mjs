import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const registry = JSON.parse(await readFile(new URL("../src/services/master-agent-registry.json", import.meta.url), "utf8"));
const sources = JSON.parse(await readFile(new URL("../src/services/master-source-registry.json", import.meta.url), "utf8"));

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

test("source inventory preserves all known AI Studio and GitHub versions", () => {
  const ids = new Set(sources.map(source => source.id));
  for (const id of [
    "aistudio-elysium-legacy",
    "aistudio-the-elysium-gateway",
    "aistudio-genesis-gold",
    "aistudio-spiritus-animus",
    "aistudio-sovereign-neural",
    "aistudio-symbolic-synthesis",
    "aistudio-autonomous-rd",
    "aistudio-ai-physics-lab",
    "github-elysium-pwa",
    "github-elysium-react",
    "github-unified-field"
  ]) assert.ok(ids.has(id), `missing source record: ${id}`);
  for (const source of sources) assert.equal(source.preserveOriginal, true);
});

test("AI Studio project to GitHub mappings remain explicitly unverified", () => {
  const aiStudio = sources.filter(source => source.kind === "Google AI Studio app");
  assert.ok(aiStudio.length >= 8);
  for (const source of aiStudio) assert.equal(source.repositoryMappingVerified, false);
});
