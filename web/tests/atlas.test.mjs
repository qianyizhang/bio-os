import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parseCommand, run, UsageError } from "../src/atlas/inspect.ts";
import { bodyKeys, orbit } from "../src/atlas/body.ts";
import { catalog, changeSample, scaleChoices } from "../src/atlas/catalog.ts";
import { annotate, blank, mergeVisits, queue, readJournal, reconcile, record, review } from "../src/atlas/journal.ts";
import { closestMoment, filmList } from "../src/atlas/journey.ts";
import { inspectPacket, packet, search, suggestions } from "../src/atlas/questions.ts";
import { comparison, journalSheet } from "../src/atlas/sheets.ts";
import { sourceLink } from "../src/atlas/ui.ts";
import { picture, renderWorld, scene } from "../src/atlas/views.ts";

const read = async (p) => JSON.parse(await readFile(new URL("../public/" + p, import.meta.url)));
const atlas = await read("worlds/atlas.json");
const seed = await read("worlds/glp1.json");
const structures = await read("anatomy/structures.json");
const c = catalog(atlas, seed);
const view = (frame, journal = blank(c)) => ({
  frame,
  structures,
  films: {},
  c,
  journal,
  quiet: true,
  expanded: false,
  trail: [],
});

test("peer entrances and questions have direct, bounded links independent of a starting report", () => {
  assert.throws(() => catalog({ ...atlas, seed_revision: "other" }, seed), /different builds/);
  assert.deepEqual(new Set(bodyKeys), new Set(c.anchors("body").map((m) => m.id)));
  for (const mark of atlas.landmarks) {
    const f = c.landmark(mark.id);
    assert.deepEqual(c.fromUrl(c.url(f)), f);
    assert.ok(renderWorld(view(c.initial(c.url(f)))).includes(mark.label));
  }
  for (const hash of ["#desk/heart", "#body/lungs/other", "#q/codon/rewrite", "#q/__proto__", "#z"]) {
    assert.throws(() => c.fromUrl(hash));
  }
  const organ = c.destination("body", c.landmark("report"));
  assert.equal(organ.id, "circulation");
  assert.equal(c.destination("blood", organ).id, "cells");
  assert.equal(c.relatedLandmark("body", c.study("prediction")), undefined);
});

test("all illustrated steps render with resolved references and actionable zoom levels", () => {
  for (const q of atlas.investigations)
    for (const s of q.steps) {
      const f = c.study(q.id, s.id);
      const frame = c.initial(c.url(f));
      assert.deepEqual(c.parseFrame(frame), frame);
      const current = c.current(f);
      assert.ok(scaleChoices(c, f, current.scale).some((choice) => choice.q === q && choice.step === s));
      const { html } = picture(scene(view(frame), f));
      assert.doesNotMatch(html, /undefined|NaN|Infinity/);
      for (const match of html.matchAll(/data-go="([^"]+)"/g)) {
        const [op, key, step] = match[1].split(":");
        if (op === "q") c.study(key, step);
        if (op === "step") c.study(f.id, key);
        if (op === "entity") c.entity(key);
        if (op === "claim") c.claim(key);
      }
    }
});

test("a catalog-only investigation displays the native control, step and claim scope", () => {
  const frame = c.initial("#q/readings/amount");
  const first = picture(scene(view(frame), frame.focus));
  assert.match(first.controls, /sample:hemoglobin_g_dl/);
  assert.match(first.html, /data-go="q:delivery:minute"/);
  const last = c.move(frame, c.study("readings", "exposure"));
  assert.match(picture(scene(view(last), last.focus)).controls, /age:young/);
  assert.equal(c.current(last.focus).scale, "cell");
  const exported = packet(c, blank(c), last, "Can a younger cell change the result?", false);
  assert.equal(exported.context.age, "mixed");
  assert.equal(exported.capabilities[0].steps.at(-1).illustration.investigation, "a1c");
});

test("each link can be previewed side by side without nested live controls or duplicate gradients", () => {
  for (const q of atlas.investigations)
    for (const link of q.nearby) {
      const frame = c.initial("#q/" + q.id);
      const before = structuredClone(frame);
      const html = comparison(view(frame), q.id, link.target);
      assert.match(html, /Shared subject/);
      assert.doesNotMatch(html, /data-go="step:/);
      const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
      assert.equal(ids.length, new Set(ids).size);
      assert.deepEqual(frame, before);
    }
});

test("model input changes preserve other inputs and measurements across topic boundaries", () => {
  const frame = c.initial("#q/pump/minute");
  const before = c.sample(frame.settings.transport);
  frame.settings.transport = changeSample(c, frame, "beats_per_min", 90);
  const delivery = c.move(frame, c.study("delivery", "minute"));
  const after = c.sample(delivery.settings.transport);
  assert.equal(before.hemoglobin_g_dl, after.hemoglobin_g_dl);
  assert.equal(before.stroke_ml, after.stroke_ml);
  assert.ok(after.delivery_ml_min > before.delivery_ml_min);
  assert.throws(() => changeSample(c, frame, "filling_ml", 101), /No compiled/);
  assert.deepEqual(
    catalog({ ...atlas, transport: [...atlas.transport].reverse() }, seed).parseFrame(delivery),
    delivery,
  );
  const frame2 = c.initial("#q/routes/native");
  assert.equal(frame2.settings.route, "native");
  assert.equal(c.scenario(frame2.settings.route).persistence, null);
  assert.equal(c.move(frame2, c.study("routes", "oral")).settings.route, "oral");
});

test("familiarity, saved interests, recall and visits are independent", () => {
  const j = blank(c),
    original = c.initial("#q/division/share");
  record(j, original, 1000);
  assert.equal(suggestions(c, j).length, 0);
  assert.equal(queue(j).length, 0);
  const mark = j.visits[0];
  mark.saved = true;
  assert.equal(mark.familiar, false);
  assert.ok(suggestions(c, j).some((s) => s.target.id === "globin" && s.via.id === "hbb"));
  record(j, c.initial("#q/globin/dna"), 2000);
  assert.ok(!suggestions(c, j).some((s) => s.target.id === "globin"));
  assert.equal(queue(j).length, 1);
  review(mark, true, 3000);
  assert.equal(queue(j, 86402999).length, 0);
  assert.equal(queue(j, 86403000).length, 1);
  assert.equal(mark.familiar, false);
  review(mark, false, 4000);
  assert.equal(queue(j, 603999).length, 0);
  assert.equal(queue(j, 604000).length, 1);
  mark.paused = true;
  assert.equal(queue(j).length, 0);
  assert.ok(mark.saved);
});

test("saved views round trip and invalid settings, repeated visits and stale imports are rejected", () => {
  const frame = c.initial("#q/codon/read"),
    j = blank(c);
  record(j, frame);
  annotate(j, frame, "One base", "note");
  const raw = JSON.stringify(j);
  assert.deepEqual(readJournal(c, raw), j);
  for (const settings of [
    { codon: "XXX" },
    { read: 8 },
    { codon: "UAG", read: 4 },
    { transport: "missing" },
    { day: 45 },
    { route: "stomach" },
    { age: "other" },
    { signal: "absent" },
  ]) {
    const edited = structuredClone(j);
    Object.assign(edited.entries[0].view.settings, settings);
    assert.throws(() => readJournal(c, JSON.stringify(edited)));
  }
  assert.throws(() => readJournal(c, JSON.stringify({ ...j, visits: [...j.visits, ...j.visits] })));
  assert.throws(() => readJournal(c, JSON.stringify({ ...j, revision: "prior" })), /another atlas revision/);
  assert.throws(() => readJournal(c, "{"));
  assert.throws(() => readJournal(c, JSON.stringify(seed)));
  assert.throws(() => readJournal(c, "x".repeat(3000001)), /3 MB/);
  assert.equal(JSON.stringify(j), raw);
});

test("explicit reconciliation validates every reference and preserves new notes without mutating the originals", () => {
  const old = blank(c),
    recent = blank(c),
    frame = c.initial("#q/codon/read");
  record(old, frame);
  old.visits[0].familiar = true;
  old.revision = "0123456789abcdef";
  annotate(old, frame, "Earlier", "note");
  annotate(recent, frame, "Now", "question");
  record(recent, frame);
  const { journal, previous } = reconcile(c, JSON.stringify(old));
  assert.equal(previous, old.revision);
  assert.equal(journal.revision, c.atlas.revision);
  assert.equal(mergeVisits(journal, recent).entries.length, 2);
  assert.ok(mergeVisits(journal, recent).visits[0].familiar);
  assert.equal(old.entries.length, 1);
  old.entries[0].view.focus.step = "removed";
  assert.throws(() => reconcile(c, JSON.stringify(old)), /Unknown reference/);
});

test("notes and external source labels remain text, including untrusted imports", () => {
  const frame = c.initial("#q/a1c/cell"),
    j = blank(c);
  annotate(j, frame, '<img src=x onerror="alert(1)">', "question");
  const html = journalSheet(view(frame, readJournal(c, JSON.stringify(j))), "", false);
  assert.match(html, /&lt;img/);
  assert.doesNotMatch(html, /<img /);
  assert.equal(sourceLink("javascript:alert(1)", "<test>"), "&lt;test&gt;");
  assert.doesNotMatch(sourceLink("data:text/html,test", "title"), /href/);
});

test("matching finds relevant questions in English or Chinese and admits an unknown", () => {
  for (const [query, id] of [
    ["Why copy DNA if we lose the nucleus?", "division"],
    ["UAU", "codon"],
    ["肝纤维化", "fibrosis"],
    ["呕吐", "emesis"],
    ["How can a molecule's shape predict binding?", "binding"],
    ["blood donation", "donation"],
  ]) {
    assert.equal(search(c, query)[0]?.q.id, id, query);
  }
  assert.equal(search(c, "chromatophores in octopuses").length, 0);
});

test("a handoff omits private annotations and unrelated history, validates context and reconstructs capabilities", () => {
  const frame = c.initial("#q/a1c/cell"),
    j = blank(c);
  annotate(j, frame, "hidden personal note", "note");
  record(j, c.initial("#q/binding/pocket"));
  record(j, c.initial("#q/prediction/pair"));
  j.visits.forEach((v) => (v.familiar = true));
  const query = "A new question about a red cell";
  assert.deepEqual(packet(c, j, frame, query, false).interests, []);
  const exportData = packet(c, j, frame, query, true);
  assert.doesNotMatch(JSON.stringify(exportData), /hidden personal note/);
  assert.deepEqual(
    exportData.interests.map((mark) => mark.id),
    ["binding"],
  );
  assert.deepEqual(inspectPacket(c, JSON.parse(JSON.stringify(exportData))), exportData);
  assert.throws(() => inspectPacket(c, { ...exportData, seed_revision: "stale" }), /Revision mismatch/);
  assert.throws(() => inspectPacket(c, { ...exportData, capabilities: [] }), /inconsistent/);
  assert.throws(() => inspectPacket(c, { ...exportData, context: { claims: ["missing"] } }), /inconsistent/);
});

test("Journey availability is an allowlist, prompts stay near authored film moments", () => {
  const file = atlas.films.find((f) => f.id === "dna").file;
  assert.deepEqual(filmList(c, { dna: file, rbc: "../outside.html", cycle: "arbitrary.html", x: "x.html" }), {
    dna: file,
  });
  assert.deepEqual(filmList(c, null), {});
  assert.equal(closestMoment(c, "dna", 57).q.id, "globin");
  assert.equal(closestMoment(c, "dna", 57, "globin"), undefined);
  assert.equal(closestMoment(c, "cycle", 300), undefined);
  assert.deepEqual(orbit({ yaw: 0, zoom: 1 }, "minus"), { yaw: 0, zoom: 1 });
  assert.equal(orbit({ yaw: 179, zoom: 2.5 }, "right").yaw, -161);
});

test("agent inspection lists capabilities, checks the required input and rejects conflicting arguments", () => {
  assert.equal(run(c, parseCommand(["list"])).catalog.length, atlas.investigations.length);
  assert.equal(run(c, parseCommand(["inspect", "readings"])).renderer, "reuse");
  assert.equal(run(c, parseCommand(["search", "UAU codon"])).matches[0].id, "codon");
  const valid = packet(c, blank(c), c.initial("#q/codon/read"), "Can this protein fold?", false);
  assert.deepEqual(run(c, parseCommand(["check", "-"]), valid), valid);
  for (const args of [["inspect"], ["list", "--file"], ["search", "one", "two"], ["check", "--help"], ["__proto__"]])
    assert.throws(() => parseCommand(args), UsageError);
});

test("specific questions outrank the name of an organ, assay or medicine in the same request", () => {
  const examples = [
    ["Can I trust an ejection fraction if the heart is visible but its border is missing?", "echo"],
    ["Two hearts eject 60%. Do they pump the same amount of blood?", "pump"],
    ["Could two people have the same oxygen saturation but deliver different amounts of oxygen?", "delivery"],
    ["Can hemoglobin rise at altitude before the marrow has made more red cells?", "altitude"],
    ["Could a blood donor’s HbA1c fall even if average glucose stayed the same?", "donation"],
    ["Would a lower HbA1c prove that a GLP-1 drug increased insulin secretion?", "lower_a1c"],
    ["If half the semaglutide remains after a week, is half the effect left?", "persistence"],
    ["Why can the same simvastatin dose become unsafe when an antibiotic is added?", "interaction"],
    ["If an AI predicts a known interaction, can it do the same for a new drug?", "prediction"],
    ["Does a kidney benefit from semaglutide tell us why it works?", "kidney_outcome"],
    [
      "When two molecules bind, what can I predict from their shape, and what do I have to zoom in further to explain?",
      "binding",
    ],
    [
      "If I change one letter in an mRNA codon, when does the protein stay the same, when does one amino acid change, and when does translation stop?",
      "codon",
    ],
    [
      "Pick one protein in a cell. Where was its recipe read, where was it assembled, and how did it get to the place it works?",
      "globin",
    ],
    ["When a stomach disturbance makes you vomit, does the stomach do the work itself?", "emesis"],
    ["Where does liver scarring stop being a local patch and start changing how the whole organ works?", "fibrosis"],
    [
      "Wait, if a red blood cell eventually loses its nucleus, why did it go through all that trouble copying its DNA?",
      "division",
    ],
  ];
  for (const [query, expected] of examples) {
    assert.equal(search(c, query)[0]?.q.id, expected, query);
  }
});

test("Place uses only authored sites, even with a navigable neighbor", () => {
  for (const q of atlas.investigations) {
    for (const step of q.steps) {
      const frame = c.move(c.initial(), c.study(q.id, step.id), "place");
      const html = renderWorld(view(frame));
      if ((step.place_id ?? q.place_id) === "body" || ["trial", "routes"].includes(q.scene))
        assert.ok(!html.includes("data-selected="), q.id + "/" + step.id);
      const before = structuredClone(frame);
      for (const lens of ["place", "time"]) {
        const visual = renderWorld(view({ ...frame, lens }));
        for (const target of q.steps) assert.ok(visual.includes('data-go="step:' + target.id + '"'), q.id + "/" + lens);
        assert.ok(!/undefined|NaN|Infinity/.test(visual), q.id + "/" + step.id + "/" + lens);
        assert.deepEqual(frame, before);
      }
    }
  }
  for (const [id, step, pin] of [
    ["kidney_signal", "travel", "circulation"],
    ["kidney_signal", "respond", "marrow"],
    ["breath", "air", "lungs"],
    ["breath", "carry", "circulation"],
  ]) {
    const html = renderWorld(view(c.move(c.initial(), c.study(id, step), "place")));
    assert.ok(html.includes('data-selected="' + pin + '"'));
  }
});

test("incidental words leave the browser, CLI and export with no match", () => {
  const frame = c.initial("#body/circulation");
  for (const query of ["What gives a chameleon its colours?", "How do octopuses coordinate their chromatophores?"]) {
    assert.deepEqual(search(c, query), []);
    assert.deepEqual(run(c, parseCommand(["search", query])).matches, []);
    const data = packet(c, blank(c), frame, query, false);
    assert.deepEqual(inspectPacket(c, data).matches, []);
    assert.equal(data.context.landmark, "circulation");
  }
});

test("the drug comparison preserves the warning and round-trips its condition", () => {
  const frame = c.initial("#q/interaction/path");
  for (const pair of ["alone", "together"]) {
    frame.settings.pair = pair;
    const data = packet(c, blank(c), frame, "Simvastatin", false);
    assert.equal(inspectPacket(c, data).context.pair, pair);
    const html = picture(scene(view(frame), frame.focus)).html;
    assert.match(html, /contraindicated/);
    assert.equal(html.includes("Can rise"), pair === "together");
  }
  frame.settings.pair = "safe";
  assert.throws(() => c.parseFrame(frame));
});
