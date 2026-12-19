import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { curriculum } from "../src/lib/learning-curriculum.ts";
import { newExploration, captureContext, questionPacket } from "../src/lib/exploration.ts";
import { encounterClaims } from "../src/lib/reading-route.ts";
import { chooseInput, newSession, focusEncounter, moveRoute, branch, returnFrom, explore, changeCase, restoreSession, setSignalStation, signalStation } from "../src/lib/learning-session.ts";
import { selectedSample, curveArt, effectContent } from "../src/lib/learning-effects.ts";
import { gaugeArt } from "../src/lib/explainer-art.mjs";
const world = JSON.parse(await readFile(new URL("../public/worlds/glp1.json", import.meta.url), "utf8"));
const fresh = () => newSession(world, newExploration(world).view);

test("every encounter focus, claim and relationship resolves in the current world", () => {
  for (const encounter of Object.values(curriculum.encounters)) {
    assert.ok(encounter.focus.entity === "agent" || world.entities.some(x => x.id === encounter.focus.entity));
    if (encounter.focus.mechanism) assert.ok(world.mechanisms.some(x => x.id === encounter.focus.mechanism));
    for (const claim of encounter.claims) assert.ok(world.claims.some(x => x.id === claim));
    for (const scenario of world.scenarios) {
      const s = focusEncounter(changeCase(fresh(), scenario.id, world), encounter.id, world);
      const content = effectContent(encounter, s, world);
      assert.ok(content.visual && content.controls && content.boundary);
      for (const claim of content.claims) assert.ok(world.claims.some(x => x.id === claim));
    }
  }
  for (const route of Object.values(curriculum.routes)) for (const id of route.encounters) assert.ok(curriculum.encounters[id]);
  for (const edge of curriculum.relationships) {
    assert.ok(curriculum.encounters[edge.from] && curriculum.encounters[edge.to]);
    if (edge.route) assert.ok(curriculum.routes[edge.route]);
  }
});

test("a shared encounter continues along its selected story", () => {
  let s = branch(fresh(), "entry", world, "formulations");
  s = moveRoute(s, 1, world);
  assert.equal(s.encounter, "persistence");
  assert.equal(s.route, "formulations");
  assert.equal(moveRoute(s, -1, world).encounter, "entry");
  const duration = branch(fresh(), "persistence", world, "duration");
  assert.equal(moveRoute(duration, -1, world), duration);
  assert.equal(moveRoute(s, 1, world).encounter, "whole");
});

test("nested detours and explorer returns restore exact case, day, selection and station", () => {
  let s = setSignalStation(focusEncounter(changeCase(fresh(), "oral", world), "cell", world), world, 2);
  s.view.day = 14;
  const original = structuredClone(s);
  s = branch(s, "persistence", world, "duration");
  const timeFrame = structuredClone(s);
  s = explore(s);
  s = changeCase(s, "injection", world);
  s.view.day = 28; s.view.scale = "body"; s.view.selected_entity_id = "blood";
  s = returnFrom(s);
  assert.deepEqual(s, timeFrame);
  s = returnFrom(s);
  assert.deepEqual(s, original);
  assert.equal(signalStation(s, world), 2);
});

test("reload keeps nested return paths and never mutates the saved input", () => {
  let s = branch(fresh(), "cell", world);
  s = branch(s, "relay", world);
  const raw = structuredClone(s);
  const restored = restoreSession(raw, world);
  restored.view.day = 19;
  assert.notEqual(raw.view.day, 19);
  assert.equal(returnFrom(restored).encounter, "cell");
  assert.equal(returnFrom(returnFrom(restored)).encounter, "origin");
});

test("case changes match ordinal event identity; drug conversion starts a new clock", () => {
  let s = setSignalStation(focusEncounter(fresh(), "cell", world), world, 2);
  s.view.day = 17;
  s = changeCase(s, "oral", world);
  assert.equal(s.view.day, 0);
  assert.match(s.notice, /different molecule/);
  assert.equal(signalStation(s, world), 2);
  s.view.day = 14;
  s = changeCase(s, "injection", world);
  assert.equal(s.view.day, 14);
  assert.equal(signalStation(s, world), 2);
  assert.match(s.notice, /Same molecule/);
});

test("stale or malformed saved routes reject all return contexts", () => {
  for (const mutate of [
    s => s.revision = "older", s => s.worldId = "other", s => s.encounter = "missing",
    s => s.route = "toString", s => s.view.day = NaN, s => s.view.scale = "universe",
    s => s.view.day = 999, s => s.view.step_index = 999, s => s.view.scenario_id = "missing", s => s.returns.push({ ...s, encounter: "missing" }),
    s => s.view.selected_mechanism_id = "oral_absorption",
    s => s.returns = Array(9).fill(s),
  ]) { const s = fresh(); mutate(s); assert.throws(() => restoreSession(s, world)); }
});

test("detour depth is bounded with a reachable return", () => {
  let s = fresh();
  for (let i = 0; i < 8; i++) s = branch(s, "cell", world);
  assert.throws(() => branch(s, "relay", world), /Return/);
  assert.throws(() => explore(s), /Return/);
  assert.equal(branch(returnFrom(s), "relay", world).returns.length, 8);
});

test("a new question and route use existing effects without changing the engine", () => {
  const catalog = structuredClone(curriculum);
  catalog.encounters.revisit = { ...catalog.encounters.persistence, id: "revisit", question: "How much remains one week later?" };
  catalog.routes.revisit = { id: "revisit", label: "Revisit time", reason: "Reuse a sample", encounters: ["revisit", "whole"] };
  catalog.entryRoute = "revisit";
  let s = newSession(world, newExploration(world).view, catalog);
  s = changeCase(s, "oral", world); s.view.day = 14;
  assert.match(effectContent(catalog.encounters.revisit, s, world).controls, /25%/);
  s = restoreSession(JSON.parse(JSON.stringify(s)), world, catalog);
  assert.equal(moveRoute(s, 1, world, catalog).encounter, "whole");
  assert.equal(moveRoute(s, 1, world, catalog).route, "revisit");
});

test("native and missing numerical data show unavailable, never substituted samples", () => {
  const s = focusEncounter(fresh(), "persistence", world);
  assert.match(effectContent(curriculum.encounters.persistence, s, world).controls, /No numerical curve/);
  assert.equal(selectedSample(null, 7), undefined);
  const missing = structuredClone(world);
  missing.scenarios.find(x => x.id === "injection").persistence.points = [];
  assert.match(effectContent(curriculum.encounters.persistence, changeCase(s, "injection", missing), missing).controls, /No numerical curve/);
});

test("curve and gauge read the same compiled endpoints and interior samples", () => {
  const model = world.scenarios.find(x => x.id === "injection").persistence;
  const oral = world.scenarios.find(x => x.id === "oral").persistence;
  for (const [day, fraction] of [[0, 1], [7, .5], [14, .25], [28, .0625]]) {
    const point = selectedSample(model, day);
    assert.equal(point.fraction, fraction);
    assert.deepEqual(selectedSample(oral, day), point);
    const svg = curveArt(model, day, oral);
    assert.match(svg, /data-comparison-curve/);
    assert.match(svg, new RegExp(`cx="${65 + day / 28 * 490}" cy="${225 - fraction * 175}"`));
    const gauge = gaugeArt(fraction);
    assert.ok(gauge.svg.includes(`translate:${gauge.pose(fraction).split(" ").join("px ")}px`));
  }
  assert.equal(selectedSample(model, 100).day, 28);
  assert.equal(selectedSample(model, -10).day, 0);
});

test("gauge index intersects its labeled tick in the scale plane, including both endpoints", () => {
  const segment = tag => {
    const d = tag.match(/\bd="([^"]+)"/)[1];
    assert.match(d, /^M/, "SVG geometry must be a path, not an array string");
    return d.match(/-?\d+(?:\.\d+)?/g).map(Number);
  };
  for (const fraction of [0, .25, .5, .75, 1]) {
    const gauge = gaugeArt(fraction);
    const ticks = [...gauge.svg.matchAll(/<path[^>]*class="iso-line gauge-tick"[^>]*>/g)];
    const tick = segment(ticks[Math.round(fraction * 20)][0]);
    const index = segment(gauge.svg.match(/<path[^>]*class="iso-line gauge-index"[^>]*>/)[0]);
    const [dx, dy] = gauge.pose(fraction).split(" ").map(Number);
    const a = [index[0] + dx, index[1] + dy], b = [index[2] + dx, index[3] + dy];
    const midpoint = [(tick[0] + tick[2]) / 2, (tick[1] + tick[3]) / 2];
    const vx = b[0] - a[0], vy = b[1] - a[1];
    const t = ((midpoint[0] - a[0]) * vx + (midpoint[1] - a[1]) * vy) / (vx * vx + vy * vy);
    assert.ok(t >= 0 && t <= 1, "numbered tick lies within index span");
    assert.ok(Math.hypot(a[0] + t * vx - midpoint[0], a[1] + t * vy - midpoint[1]) < .15, "index meets fixed tick within two 0.1px path roundings");
  }
});

test("a detour restores disclosures while new encounters start with a small surface", () => {
  const s = fresh(); s.disclosures = ["nearby", "gauge"];
  const child = branch(s, "persistence", world, "duration");
  assert.deepEqual(child.disclosures, []);
  assert.deepEqual(returnFrom(restoreSession(JSON.parse(JSON.stringify(child)), world)).disclosures, s.disclosures);
});

test("entry comparison highlights the changing entry without changing the saved signal stage", () => {
  const s = setSignalStation(focusEncounter(changeCase(fresh(), "injection", world), "cell", world), world, 2);
  s.view.day = 14;
  const entry = branch(s, "entry", world, "formulations");
  for (const id of ["injection", "oral"]) {
    const changed = changeCase(entry, id, world);
    const content = effectContent(curriculum.encounters.entry, changed, world);
    assert.match(content.visual, /data-route-stop="0" class="is-current"/);
    assert.equal(signalStation(changed, world), 2);
    assert.equal(changed.view.day, 14);
    assert.deepEqual(returnFrom(changed), s);
  }
});

test("an explorer save without a return is rejected instead of trapping navigation", () => {
  assert.throws(() => restoreSession({ ...fresh(), surface: "explore" }, world), /return point/);
  assert.equal(restoreSession(explore(fresh()), world).surface, "explore");
});

test("authored questions survive reload and detours with their view; case changes clear the answer", () => {
  const original = explore(fresh());
  original.questionId = world.questions[0].id;
  const restored = restoreSession(JSON.parse(JSON.stringify(original)), world);
  assert.equal(restored.questionId, original.questionId);
  const detour = branch(restored, "relay", world);
  assert.equal(detour.questionId, null);
  assert.deepEqual(returnFrom(detour), original);
  assert.equal(changeCase(restored, "oral", world).questionId, null);
  assert.throws(() => restoreSession({ ...original, questionId: "retired-question" }, world), /authored question/);
});

test("a fresh story starts at oral entry while Return restores the cell experiment", () => {
  const cell = setSignalStation(focusEncounter(changeCase(fresh(), "oral", world), "cell", world), world, 2);
  cell.view.day = 14;
  const original = chooseInput(cell, world, "glucose", "unspecified");
  const entry = branch(original, "origin", world, "signal");
  assert.equal(entry.view.step_index, 0);
  assert.equal(entry.view.day, 14);
  assert.equal(encounterClaims(entry, world)[0], "c_oral_absorption");
  assert.ok(!encounterClaims(entry, world).includes("c_native_release"));
  assert.equal(encounterClaims(original, world)[0], "c_glucose_dependence");
  assert.deepEqual(returnFrom(restoreSession(JSON.parse(JSON.stringify(entry)), world)), original);
});

test("changing glucose keeps the relay supported, while missing upstream context changes both", () => {
  const start = focusEncounter(fresh(), "cell", world);
  const glucose = chooseInput(start, world, "glucose", "unspecified");
  const effect = s => effectContent(curriculum.encounters.cell, s, world).visual;
  assert.match(effect(start), /Increased insulin release supported/);
  assert.match(effect(glucose), /cAMP relay, supported/);
  assert.match(effect(glucose), /Insulin response not predicted/);
  for (const key of ["exposure", "receptor"]) {
    const missing = chooseInput(start, world, key, "unspecified");
    assert.match(effect(missing), /cAMP relay, not predicted/);
    assert.match(effect(missing), /Unknown ≠ zero/);
    assert.equal(effect(chooseInput(missing, world, key, "available")), effect(start));
  }
  const context = captureContext({ ...newExploration(world), view: glucose.view });
  assert.equal(questionPacket("Why?", context, world).context.signal_case, glucose.view.signal_case);
  assert.throws(() => chooseInput(start, world, "glucose", "low"), /unavailable/);
  const invalid = structuredClone(explore(glucose));
  invalid.returns[0].view.signal_case = "unknown";
  assert.throws(() => restoreSession(invalid, world), /signal case/);
});

test("an absent cell experiment cannot silently display the baseline response", () => {
  const result = effectContent(curriculum.encounters.cell, fresh(), { ...world, signal_cases: [] });
  assert.match(result.controls, /Retry cell/);
  assert.doesNotMatch(result.visual, /supported/);
});
