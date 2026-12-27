#!/usr/bin/env node
/** Exercise the built atlas using the repository's disposable Journey browser harness.
 * Start python3 preview.py first. No personal profile or remote navigation is used. */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { inspectPacket } from "../web/src/atlas/questions.ts";
import { catalog } from "../web/src/atlas/catalog.ts";
import { storageKey } from "../web/src/atlas/journal.ts";

const { chromium } = createRequire(new URL("../journeys/source/package.json", import.meta.url))("playwright");
const port = Number(process.argv[2] || 4321);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error("Expected a local port number.");
const base = `http://127.0.0.1:${port}/`;
const capture = process.argv.includes("--capture");
const out = fileURLToPath(new URL("../.artifacts/open-atlas/", import.meta.url));
if (capture) await mkdir(out, { recursive: true });
const world = async (key) =>
  JSON.parse(await readFile(new URL("../web/public/worlds/" + key + ".json", import.meta.url)));
const c = catalog(await world("atlas"), await world("glp1"));
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
const count = { films: 0, steps: 0 };
const shot = async (page, key) => {
  if (capture) await page.screenshot({ path: out + key + ".png", animations: "disabled" });
};

async function openPage(width = 1360, height = 864) {
  const page = await browser.newPage({
    viewport: { width, height },
    reducedMotion: "reduce",
    acceptDownloads: true,
  });
  page.setDefaultTimeout(7500);
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("request", (req) => {
    if (/^https?:/.test(req.url()) && !req.url().startsWith(base)) errors.push("Unexpected network request");
  });
  const go = (action, root = "#atlas") => page.locator(`${root} [data-go="${action}"]`).first().click();
  const sheet = (action) => go(action, "#sheet");
  const jump = async (hash) => {
    await page.goto(base + "#" + hash);
    await page.locator("#atlas[aria-busy=false] .rail").waitFor();
    await page.waitForFunction((h) => location.hash === "#" + h, hash);
  };
  const at = async (hash) => page.waitForFunction((h) => location.hash === "#" + h, hash);
  const frame = () => page.evaluate(() => history.state.frame);
  const journal = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), storageKey);
  return { page, go, sheet, jump, at, frame, journal };
}

async function walkthrough() {
  const { page, go, sheet, jump, at, frame, journal } = await openPage();
  await jump("body/kidneys");
  await page.locator(".body-model.ready").waitFor();
  await shot(page, "body");
  await page.locator("canvas").press("ArrowLeft");
  assert.equal((await frame()).camera.yaw, -20);
  await go("orbit:plus");
  assert.equal((await frame()).camera.zoom, 1.5);
  await go("orbit:reset");
  await go("land:brain", ".body-model");
  for (let i = 0; i < 3; i++) await go("orbit:plus");
  const canvas = page.locator(".body-model.ready canvas");
  await canvas.press("ArrowRight");
  assert.equal((await frame()).camera.zoom, 2.5);
  // The brain previously stayed so close to the top that the crown was clipped.
  const locator = await canvas.boundingBox();
  const pin = await page.locator(".leaders .selected circle").boundingBox();
  assert.ok(pin.y > locator.y + locator.height * 0.2 && pin.y < locator.y + locator.height * 0.7);
  await shot(page, "brain-zoom");
  await go("orbit:reset");
  await go("surface:desk");
  await go("land:report", ".desk-plate");
  await at("desk/report");
  await shot(page, "desk");
  await go("surface:body");
  await at("body/circulation");
  await go("surface:blood");
  await at("blood/cells");
  await shot(page, "blood");
  await go("q:a1c", ".rail");
  await go("age:old");
  const selected = await frame();
  assert.equal(selected.settings.age, "old");
  await go("save");
  await go("familiar");
  await go("note");
  const note = "<img src=x onerror=alert(1)> an example to remember";
  await page.fill("#note", note);
  await page.click("#note-form button[type=submit]");
  assert.equal((await journal()).entries[0].text, note);
  await go("compare:a1c:donation", ".rail");
  assert.equal(await page.locator(".compare-side").count(), 2);
  await shot(page, "compare");
  await sheet("follow:a1c:donation");
  await at("q/donation/before");
  await go("step:recover", ".steps");
  await shot(page, "donation");
  await go("evidence", ".rail");
  assert.match(await page.locator("#sheet").innerText(), /12 donors/);
  assert.match(await page.locator("#sheet .source a").first().getAttribute("href"), /^https:/);
  await page.keyboard.press("Escape");
  await go("back");
  await at("q/donation/before");
  await go("back");
  await at("q/a1c/cell");
  assert.deepEqual(await frame(), selected);
  await page.reload();
  await page.waitForSelector(".left-here");
  assert.equal(await page.locator(".left-here img").count(), 0);
  assert.equal((await frame()).settings.age, "old");
  await go("trail");
  await page.locator("#sheet .question-link").filter({ hasText: "HbA1c" }).first().click();
  await at("desk/report");
  assert.match(await page.locator(".rail h1").innerText(), /5.4%/);
  await page.locator(".reflection button").waitFor();
  await shot(page, "return");
  await go("notes");
  await sheet("review:a1c");
  await sheet("reveal:a1c");
  await sheet("grade:remember:a1c");
  let v = (await journal()).visits.find((x) => x.view.focus.id === "a1c");
  assert.equal(v.review.interval, 1);
  await sheet("unschedule:a1c");
  v = (await journal()).visits.find((x) => x.view.focus.id === "a1c");
  assert.ok(v.familiar && v.saved && v.paused);
  await sheet("close");
  await page.keyboard.press("/");
  await page.fill("#query", "Why does a red cell copy DNA if it loses the nucleus?");
  assert.equal(await page.locator("#matches .question-link").first().getAttribute("data-go"), "q:division");
  await page.fill("#query", "HbA1c after a week at a different altitude?");
  await sheet("preview");
  await page.check("#interests");
  const exported = page.waitForEvent("download");
  await sheet("handoff");
  const file = await exported;
  const raw = await readFile(await file.path(), "utf8");
  assert.ok(!raw.includes("onerror"));
  const packet = inspectPacket(c, JSON.parse(raw));
  assert.equal(packet.interests[0].id, "a1c");
  await page.fill("#query", "How do octopuses coordinate their chromatophores?");
  await page.waitForSelector("#matches .empty");
  await page.click("#ask-form button[type=submit]");
  assert.equal((await journal()).entries[0].kind, "question");
  await go("notes");
  const exporting = page.waitForEvent("download");
  await sheet("download");
  const notebook = await readFile(await (await exporting).path());
  await page
    .locator("#import")
    .setInputFiles({ name: "bad.json", mimeType: "application/json", buffer: Buffer.from("{") });
  await page.waitForSelector("#sheet [role=alert]");
  assert.equal((await journal()).entries.length, 2);
  await page.locator("#import").setInputFiles({ name: "journal.json", mimeType: "application/json", buffer: notebook });
  await sheet("confirm");
  assert.equal((await journal()).entries[1].text, note);
  await sheet("close");
  await page.close();
  console.log(
    "PASS  Desk → body → blood → cell age → donor study → exact return, notebook, recall and private handoff",
  );
}

async function discovery() {
  const { page, jump, go, sheet, frame, journal } = await openPage(1380, 878);
  await jump("q/routes/injection");
  await go("lens:place");
  assert.match(await page.locator(".entry-site[aria-pressed=true]").innerText(), /Under the skin/);
  assert.equal(await page.locator(".pin").count(), 0);
  await shot(page, "entry-sites");
  await go("step:oral", ".time-view");
  assert.equal((await frame()).settings.route, "oral");
  await jump("q/kidney_signal/sense");
  await go("lens:place");
  await go("step:travel", ".place-trail");
  assert.equal(await page.locator(".body-model").getAttribute("data-selected"), "circulation");
  await jump("q/a1c/cell");
  await go("lens:place");
  await go("step:pool", ".steps");
  assert.equal((await frame()).lens, "place");
  await jump("q/prediction/drug");
  await go("lens:place");
  assert.equal(await page.locator(".body-model").count(), 0);
  await jump("q/persistence/start");
  await go("lens:time");
  await go("day:7");
  assert.equal((await frame()).settings.day, 7);
  await go("route:native");
  assert.equal(await page.locator(".scrub").count(), 0);
  await jump("q/interaction/path");
  await go("pair:alone");
  assert.match(await page.locator(".viewport").innerText(), /Reference/);
  await go("pair:together");
  assert.match(await page.locator(".viewport").innerText(), /Can rise/);
  await shot(page, "drug-pair");
  await go("claim:c_interaction", ".viewport");
  assert.match(await page.locator(".source a").first().getAttribute("href"), /dailymed/);
  await sheet("close");
  await jump("q/a1c/cell");
  await go("lens:time");
  await go("age:old");
  const [young, old] = await page
    .locator(".cell-age svg")
    .evaluateAll((cells) => cells.map((cell) => cell.querySelectorAll('path[fill$="-sugar)"]').length));
  assert.ok(young > 0 && old > young, "Age contrast needs visible glucose attachments");
  await shot(page, "age-time");
  await go("familiar");
  await jump("q/donation/before");
  await go("save");
  await jump("body/circulation");
  await go("connections");
  await page.locator(".body-model.ready").waitFor();
  await shot(page, "my-connections");
  for (const width of [320, 390, 591, 720, 791, 851, 941, 1111, 1151, 1200, 1291, 1380]) {
    await page.setViewportSize({ width, height: 878 });
    const fits = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll(".top button"), (b) => b.getBoundingClientRect());
      return (
        document.documentElement.scrollWidth <= innerWidth &&
        buttons.every((a, i) =>
          buttons
            .slice(i + 1)
            .every((b) => a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom),
        )
      );
    });
    assert.ok(fits, "Header controls overlap at " + width);
  }
  await go("overview");
  assert.equal(await page.locator(".connection-pair").count(), 2);
  await shot(page, "notebook-pairs");
  await page.setViewportSize({ width: 390, height: 844 });
  assert.ok(await page.locator("#sheet").evaluate((el) => el.scrollWidth <= el.clientWidth + 1));
  await sheet("overview:1");
  await page.locator(".connection-pair .plain").first().click();
  assert.equal(await page.locator(".compare-side").count(), 2);
  await sheet("close");
  await page.setViewportSize({ width: 1380, height: 878 });
  await go("ask");
  const query = "What gives a chameleon its colours?";
  await page.fill("#query", query);
  await page.locator("#matches .empty").waitFor();
  await shot(page, "no-match");
  await page.click("#ask-form button[type=submit]");
  await go("notes");
  await sheet("reask:0");
  await sheet("preview");
  const data = JSON.parse(await page.locator("#payload pre").textContent());
  assert.deepEqual(inspectPacket(c, data).matches, []);
  assert.equal(data.question, query);
  const download = page.waitForEvent("download");
  await sheet("handoff");
  const bytes = await readFile(await (await download).path(), "utf8");
  assert.deepEqual(JSON.parse(bytes), data);
  await sheet("close");
  await go("journeys");
  await shot(page, "collections");
  const editions = await page.locator(".editions a").evaluateAll((links) => links.map((a) => a.href));
  for (const url of editions) {
    const response = await page.request.get(url);
    assert.ok(response.ok(), url);
    // The bilingual edition stores its alternate title on the title element.
    const title = await page.evaluate(
      (html) => new DOMParser().parseFromString(html, "text/html").title.trim(),
      await response.text(),
    );
    assert.ok(title, "Missing collection title at " + url);
  }
  await sheet("close");
  const before = await journal();
  await page.goto(base + "glp1/#notebook");
  await page.fill("#notebook-note", "Remember the signal case");
  await page.click("#note-form button[type=submit]");
  await jump("desk/report");
  await go("notes");
  await sheet("seed-notes");
  await page.locator("#sheet article a").first().click();
  await page.waitForSelector("#journal-dialog[open] .journal-entry:focus");
  assert.match(await page.locator(".journal-entry:focus").innerText(), /Remember the signal case/);
  assert.deepEqual(await journal(), before);
  await page.close();
  console.log(
    "PASS  Adaptive lenses, personal connections, open questions, GLP-1 entry and",
    editions.length,
    "public editions",
  );
}

async function experiments() {
  const { page, go, jump, at, frame } = await openPage();
  await jump("q/globin/cell");
  for (const step of c.question("globin").steps) {
    await go("step:" + step.id, ".steps");
    assert.match(await page.locator(".viewport").innerText(), /µm|nm/);
  }
  await go("step:assembly", ".steps");
  await go("lens:time");
  assert.equal(await page.locator(".moment-card").count(), 6);
  await shot(page, "sequence");
  await go("lens:place");
  await page.locator(".body-model.ready").waitFor();
  await go("lens:mechanism");
  await go("scales");
  await page.locator('#sheet [data-go="q:globin:dna"]').click();
  await at("q/globin/dna");
  await go("q:codon", ".rail");
  for (const t of c.atlas.translations) {
    await go("codon:" + t.codon);
    assert.equal((await frame()).settings.read, t.stop_index);
    const label = await page.locator(".read-control output").innerText();
    assert.ok(label.includes(t.meaning));
  }
  await go("codon:UAA");
  await go("step:compare", ".steps");
  await shot(page, "codon");
  await go("replay");
  await page.waitForFunction(() => history.state.frame.settings.read === 2);
  await jump("q/pump/minute");
  await go("sample:filling_ml:150");
  await go("sample:beats_per_min:90");
  const transport = (await frame()).settings.transport;
  await go("q:delivery:minute", ".rail");
  assert.equal((await frame()).settings.transport, transport);
  const sample = c.sample(transport);
  assert.ok((await page.locator(".stage").textContent()).includes(String(sample.delivery_ml_min)));
  await go("sample:hemoglobin_g_dl:10");
  assert.notEqual((await frame()).settings.transport, transport);
  await jump("q/persistence/compare");
  const bar = await page.locator("[data-input=day]").boundingBox();
  await page.mouse.move(bar.x + bar.width * 0.36, bar.y + bar.height / 2);
  await page.mouse.down();
  await page.mouse.move(bar.x + bar.width - 1, bar.y + bar.height / 2, { steps: 12 });
  await page.mouse.up();
  assert.equal((await frame()).settings.day, 28);
  await page.locator("[data-input=day]").press("Home");
  assert.equal((await frame()).settings.day, 0);
  await page.locator("[data-input=day]").press("End");
  assert.equal((await frame()).settings.day, 28);
  await go("route:native");
  assert.match(await page.locator(".stage").innerText(), /No native/);
  await go("route:oral");
  assert.equal((await frame()).settings.day, 28);
  await jump("q/beta_signal/secretion");
  await go("signal:glucose:unspecified");
  assert.match(await page.locator(".stage").innerText(), /unpredicted/);
  await go("signal:glucose:elevated");
  assert.match(await page.locator(".stage").innerText(), /Potentiation supported/);
  await jump("q/fibrosis/architecture");
  await go("scar:bridges");
  await go("step:flow", ".steps");
  await shot(page, "fibrosis");
  assert.equal((await frame()).settings.scar, "bridges");
  await jump("q/emesis/compare");
  await go("limit", ".rail");
  assert.match(await page.locator("#sheet").innerText(), /Scientific uncertainty/i);
  await sheetClose(page);
  await jump("q/binding/contact");
  await go("limit", ".rail");
  assert.match(await page.locator("#sheet").innerText(), /Outside this model/i);
  await sheetClose(page);
  await shot(page, "contact");
  await jump("q/binding/apart");
  const rotation = page.locator("[data-input=rotation]");
  const slider = await rotation.boundingBox();
  await page.mouse.move(slider.x + slider.width / 2, slider.y + slider.height / 2);
  await page.mouse.down();
  await page.mouse.move(slider.x + slider.width * 0.75, slider.y + slider.height / 2, { steps: 10 });
  await page.mouse.up();
  const angle = (await frame()).settings.rotation;
  assert.ok(angle >= 80 && angle <= 105);
  await go("step:pocket", ".steps");
  assert.equal((await frame()).settings.rotation, angle);
  await shot(page, "rotation");
  await go("step:contact", ".steps");
  assert.equal(await rotation.count(), 0);
  await go("back");
  await at("q/binding/pocket");
  assert.equal((await frame()).settings.rotation, angle);
  await jump("q/readings/amount");
  await go("sample:hemoglobin_g_dl:10");
  const borrowed = (await frame()).settings.transport;
  await go("q:delivery:minute", ".viewport");
  assert.equal((await frame()).settings.transport, borrowed);
  await go("back");
  await at("q/readings/amount");
  await go("step:occupied", ".steps");
  assert.match(await page.locator(".stage").innerText(), /1.78 Å/);
  await go("step:exposure", ".steps");
  await go("age:young");
  assert.equal((await frame()).settings.age, "young");
  await jump("q/lower_a1c/reading");
  await go("step:alternative", ".steps");
  await go("step:secretion", ".steps");
  await go("signal:glucose:unspecified");
  assert.match(await page.locator(".stage").innerText(), /unpredicted/);
  await go("q:beta_signal:secretion", ".rail");
  assert.match(await page.locator(".stage").innerText(), /unpredicted/);
  await go("back");
  await at("q/lower_a1c/secretion");
  assert.equal((await frame()).settings.signal, "available_available_unspecified");
  await page.close();
  console.log("PASS  Scale, time, place, all codons, oxygen transfer, GLP-1, model and evidence limits");
}
async function sheetClose(page) {
  await page.locator('#sheet [data-go="close"]').first().click();
}
async function journeys() {
  const { page, jump, go, sheet, frame } = await openPage();
  const available = await (await page.request.get(base + "films/index.json")).json();
  await jump("q/globin/assembly");
  const initial = await frame();
  if (available.dna) {
    await go("journeys", ".rail");
    await sheet("film:dna:401:explore");
    await page.locator('#invitation [data-go="detour:binding:pocket:dna"]').click();
    await page.waitForFunction(() => location.hash === "#q/binding/pocket");
    await go("film:dna:401:explore", ".rail");
    await page.frameLocator("iframe").locator("#play svg").waitFor();
    assert.equal(Number(await page.frameLocator("iframe").locator("#scrub").inputValue()), 401);
    await sheet("close");
    await go("back");
    await page.waitForFunction(() => location.hash === "#q/globin/assembly");
    assert.deepEqual(await frame(), initial);
  }
  for (const film of c.atlas.films) {
    if (!available[film.id]) {
      console.log("SKIP missing optional film", film.id);
      continue;
    }
    const anchor = c.atlas.investigations.flatMap((q) => q.moments ?? []).find((m) => m.film === film.id);
    assert.ok(anchor);
    const question = c.atlas.investigations.find((q) => q.moments?.some((m) => m === anchor));
    const hash = c.url(c.study(question.id)).slice(1);
    await jump(hash);
    const before = await frame();
    await go("journeys", ".rail");
    await sheet("film:" + film.id + ":" + anchor.seconds + ":explore");
    const player = page.frameLocator("iframe");
    const stage = player.locator("#film");
    await stage.waitFor({ timeout: 18000 });
    await player.locator("#play svg").waitFor({ timeout: 18000 });
    const siblings = await player
      .locator("#journeys button[data-to]")
      .evaluateAll((nodes) => nodes.map((b) => b.dataset.to));
    assert.ok(
      siblings.every((id) => available[id]),
      "All companion routes need a local file.",
    );
    assert.equal(await player.locator("#error").isVisible(), false);
    assert.ok(!/running|cinema/.test((await stage.getAttribute("class")) || ""));
    const scrub = player.locator("#scrub");
    assert.ok(Math.abs(+(await scrub.inputValue()) - anchor.seconds) < 0.1, film.id + " time");
    assert.equal(Number(await scrub.getAttribute("max")), film.duration, film.id + " duration");
    await page.waitForSelector("#invitation button");
    if (film.id === "dna") await shot(page, "film-interactive");
    if (film.id === "rbc") {
      await player.locator("#world").focus();
      await page.keyboard.press("Escape");
      await page.locator(".screen").waitFor({ state: "detached" });
    } else await sheet("close");
    assert.equal(await page.locator("iframe").count(), 0);
    assert.deepEqual(await frame(), before);
    await go("journeys", ".rail");
    await sheet("film:" + film.id + ":" + anchor.seconds + ":cinema");
    await player.locator("#film.cinema.running").waitFor({ timeout: 18000 });
    await player.locator("#scrub").evaluate(
      (el) =>
        new Promise((resolve) => {
          const initial = +el.value;
          const id = setInterval(() => {
            if (+el.value > initial + 0.15) {
              clearInterval(id);
              resolve();
            }
          }, 100);
          setTimeout(() => {
            clearInterval(id);
            resolve();
          }, 4000);
        }),
    );
    assert.ok(+(await scrub.inputValue()) > anchor.seconds, film.id + " plays");
    assert.equal(await page.locator("#invitation button").count(), 0);
    if (film.id === "rbc") await shot(page, "film-cinema");
    await sheet("close");
    assert.deepEqual(await frame(), before);
    count.films++;
    console.log("Checked film", film.id, anchor.seconds);
  }
  await jump("q/globin/assembly");
  assert.deepEqual(await frame(), initial);
  await page.close();
  console.log("PASS ", count.films, "standalone films at real offsets, paused, quiet playback and return");
}

async function narrow() {
  const { page, jump, go, sheet } = await openPage(390, 844);
  const fits = async () =>
    assert.ok(
      await page.evaluate(
        () => document.body.scrollWidth <= innerWidth && document.documentElement.scrollWidth <= innerWidth,
      ),
      page.url(),
    );
  for (const mark of c.atlas.landmarks) {
    await jump(c.url(c.landmark(mark.id)).slice(1));
    await fits();
  }
  for (const q of c.atlas.investigations)
    for (const step of q.steps) {
      await jump(c.url(c.study(q.id, step.id)).slice(1));
      await page.waitForSelector('.step[aria-pressed=true][data-go="step:' + step.id + '"]');
      await fits();
      count.steps++;
      if (step === q.steps[0]) {
        await go("evidence", ".stage-foot");
        assert.ok((await page.locator(".source a").count()) > 0);
        assert.equal(await page.locator(".sheet").evaluate((el) => el.scrollWidth <= el.clientWidth + 1), true);
        await sheet("close");
      }
    }
  await jump("q/codon/read");
  await go("codon:UAC");
  await shot(page, "narrow");
  await page.goto(base + "glp1/");
  await page.waitForSelector("#chapter-title");
  await page.goto(base + "explainers/");
  await page.waitForSelector("#chapter-title");
  await page.close();
  console.log("PASS ", count.steps, "illustrated states, all landmarks and sources at 390 px, both GLP-1 routes");
}

async function recovery() {
  const { page, jump, go } = await openPage(1024, 760);
  await page.addInitScript((key) => localStorage.setItem(key, '{"revision":"previous"}'), storageKey);
  await page.route("**/atlas.bin", (r) => r.abort());
  await jump("body/lungs");
  await page.locator(".flat-body").waitFor();
  await go("q:breath", ".rail");
  await go("notes");
  await page.waitForSelector('[data-go="original"]');
  assert.equal(await page.evaluate((key) => localStorage.getItem(key), storageKey), '{"revision":"previous"}');
  await sheetClose(page);
  await page.route("**/worlds/atlas.json", (r) => r.fulfill({ status: 503 }));
  await page.reload();
  await page.waitForSelector(".boot a");
  await page.unroute("**/worlds/atlas.json");
  await page.locator(".boot a").first().click();
  await page.waitForSelector(".rail");
  await page.close();
  const tab = await openPage();
  await tab.jump("q/binding/pocket");
  await tab.go("familiar");
  const old = await tab.journal();
  old.revision = "1234567812345678";
  await tab.page.evaluate(([key, raw]) => localStorage.setItem(key, raw), [storageKey, JSON.stringify(old)]);
  await tab.page.reload();
  await tab.page.waitForSelector(".rail");
  await tab.go("notes");
  assert.equal((await tab.journal()).revision, old.revision);
  await tab.sheet("reconcile");
  assert.equal((await tab.journal()).revision, c.atlas.revision);
  assert.ok((await tab.journal()).visits[0].familiar);
  const previous = await tab.page.evaluate(
    (key) => localStorage.getItem(key),
    storageKey + ":previous:" + old.revision,
  );
  assert.equal(previous, JSON.stringify(old));
  await tab.page.close();
  const blocked = await openPage();
  await blocked.page.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Storage disabled");
      },
    }),
  );
  await blocked.jump("q/globin/cell");
  await blocked.go("save");
  await blocked.go("notes");
  assert.match(await blocked.page.locator("#sheet").innerText(), /Storage disabled/);
  await blocked.page.close();
  console.log("PASS  Preserved invalid notebook, missing anatomy fallback and retrieval failure recovery");
}

try {
  for (const fn of [walkthrough, discovery, experiments, journeys, narrow, recovery]) {
    if (!process.argv[4] || process.argv[4] === fn.name) await fn();
  }
  assert.deepEqual(errors, []);
} catch (error) {
  console.error(error.message);
  for (const context of browser.contexts())
    for (const page of context.pages()) {
      console.error(page.url(), errors);
      await shot(page, "failed");
    }
  throw error;
} finally {
  await browser.close();
}
