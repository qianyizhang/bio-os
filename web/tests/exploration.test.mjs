import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  newExploration, importExploration, captureContext, questionPacket, questionMarkdown,
} from "../src/lib/exploration.ts";

// Use the real compiler artifact: these checks cover the public interchange
// boundary, not a second hand-maintained schema or a parallel biological model.
const world = JSON.parse(await readFile(new URL("../public/worlds/glp1.json", import.meta.url), "utf8"));
const fresh = () => newExploration(world);
const note = exploration => ({
  id: "note-1", kind: "note", text: "A role and a composition are different axes.",
  created_at: "2026-11-05T12:00:00.000Z", context: captureContext(exploration), question_id: null,
});

test("personal state round-trips without altering the world definition", () => {
  const before = JSON.stringify(world);
  const exploration = fresh();
  exploration.journal.push(note(exploration));
  exploration.view.lens = "mechanism";
  const imported = importExploration(JSON.parse(JSON.stringify(exploration)), world);
  assert.deepEqual(imported.exploration, exploration);
  assert.equal(imported.revisionChanged, false);
  assert.equal(JSON.stringify(world), before);
});

test("an import cannot substitute a world bundle or unknown schema", () => {
  assert.throws(() => importExploration(world, world), /not a Bio OS exploration/);
  assert.throws(() => importExploration({ ...fresh(), schema_version: 99 }, world), /version 1/);
  assert.throws(() => importExploration({ ...fresh(), world_id: "another-world" }, world), /different world/);
});

test("view time and scale are validated before applying an import", () => {
  for (const [key, value] of [["day", -1], ["day", Infinity], ["step_index", 1.5], ["lens", "anything"], ["scale", "planet"]]) {
    const exploration = fresh(); exploration.view[key] = value;
    assert.throws(() => importExploration(exploration, world));
  }
});

test("unknown current-revision references are rejected", () => {
  const selected = fresh(); selected.view.selected_entity_id = "not-in-world";
  assert.throws(() => importExploration(selected, world), /Unknown selected entity/);
  const discovery = fresh(); discovery.discovered_entity_ids.push("not-in-world");
  assert.throws(() => importExploration(discovery, world), /Unknown entity/);
  const scenario = fresh(); scenario.view.scenario_id = "not-in-world";
  assert.throws(() => importExploration(scenario, world), /Unknown scenario/);
});

test("changed revisions reconcile references but preserve historical contexts", () => {
  const old = fresh();
  old.world_revision = "previous-revision";
  old.journal.push(note(old));
  old.view.selected_entity_id = "retired-entity";
  old.view.selected_mechanism_id = "retired-mechanism";
  old.view.scenario_id = "retired-scenario";
  old.view.step_index = 100;
  old.discovered_entity_ids.push("retired-entity");
  const result = importExploration(old, world);
  assert.equal(result.revisionChanged, true);
  assert.equal(result.removedReferences, 4);
  assert.equal(result.exploration.world_revision, world.world.revision);
  assert.equal(result.exploration.view.selected_entity_id, world.world.entry_entity_id);
  assert.equal(result.exploration.view.selected_mechanism_id, null);
  assert.equal(result.exploration.view.scenario_id, world.world.default_scenario_id);
  assert.equal(result.exploration.journal[0].context.world_revision, "previous-revision");
  assert.equal(old.view.selected_entity_id, "retired-entity", "the caller's input is not mutated");
});

test("a journal entry cannot silently claim another world's context", () => {
  const exploration = fresh();
  exploration.journal.push({ ...note(exploration), context: { ...captureContext(exploration), world_id: "other" } });
  assert.throws(() => importExploration(exploration, world), /another world/);
});

test("duplicate journal identities and invalid timestamps are rejected", () => {
  const duplicate = fresh(); duplicate.journal.push(note(duplicate), note(duplicate));
  assert.throws(() => importExploration(duplicate, world), /Duplicate/);
  const timestamp = fresh(); timestamp.journal.push({ ...note(timestamp), created_at: "yesterday-ish" });
  assert.throws(() => importExploration(timestamp, world), /timestamp/);
});

test("a full valid journal still round-trips", () => {
  const exploration = fresh();
  exploration.journal = Array.from({ length: 500 }, (_, i) => ({ ...note(exploration), id: `note-${i}`, text: "x".repeat(10000) }));
  const result = importExploration(exploration, world);
  assert.equal(result.exploration.journal.length, 500);
  assert.equal(result.exploration.journal[499].text.length, 10000);
  exploration.journal.push({ ...note(exploration), id: "too-many" });
  assert.throws(() => importExploration(exploration, world), /at most 500/);
});

test("a question export binds the question to the exact scenario and revision", () => {
  const exploration = fresh(); exploration.view.scenario_id = "oral"; exploration.view.lens = "time";
  const context = captureContext(exploration);
  const packet = questionPacket("What is the start of this clock?", context, world);
  assert.equal(packet.context.world_revision, world.world.revision);
  assert.equal(packet.scenario.route, "oral");
  assert.equal(packet.kind, "bio-os.question");
  assert.match(packet.time_interpretation, /ordered explanation, not elapsed time/);
  assert.ok(packet.relevant_claim_ids.length > 0);
  const markdown = questionMarkdown(packet.question, context, world);
  assert.match(markdown, /AGENTS\.md/);
  assert.match(markdown, /Generated bundles are outputs/);
  assert.match(markdown, /has not sent it to an AI service/);
});

test("historical questions retain their revision when exported again", () => {
  const context = { ...captureContext(fresh()), world_revision: "older-revision" };
  const packet = questionPacket("Why was this omitted?", context, world);
  assert.equal(packet.context.world_revision, "older-revision");
  assert.equal(packet.current_context_matches_revision, false);
});
