import { mountAnatomy } from "../lib/anatomy";
import { readingContent, encounterClaims } from "../lib/reading-route";
import { curriculum } from "../lib/learning-curriculum";
import { signalFor, chooseInput, newSession, restoreSession, focusEncounter, moveRoute, branch, returnFrom, explore, changeCase, setSignalStation, type LearningSession } from "../lib/learning-session";
import { effectContent, selectedSample, percent } from "../lib/learning-effects";
import type { WorldBundle, Entity, Mechanism, Lens, Scale, Claim } from "../generated/world";
import {
  explorationKey, newExploration, importExploration, captureContext, questionPacket, questionMarkdown,
  type Exploration, type JournalEntry, type QuestionContext,
} from "../lib/exploration";

const app = document.querySelector<HTMLDivElement>("#app")!;
let world: WorldBundle;
let exploration: Exploration;
let entityById: Map<string, Entity>;
let mechanismById: Map<string, Mechanism>;
let claimById: Map<string, Claim>;
let allQuestions = false;
let guideIndex = 0;
let learning: LearningSession;
let saveAvailable = true;
let routeSaveAvailable = true;
let unreadableSaved: string | null = null;
let noticeTimer: ReturnType<typeof setTimeout> | undefined;

const escape = (value: unknown) => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]!));
const pretty = (value: string) => value.replace(/_/g, " ");
const short = (value: string, length = 56) => value.length > length ? `${value.slice(0, length - 1)}…` : value;
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const activeScenario = () => world.scenarios.find(s => s.id === exploration.view.scenario_id)!;
const entityName = (id: string) => entityById.get(id)?.label ?? pretty(id);
const currentEntity = () => entityById.get(exploration.view.selected_entity_id)!;
const storageKey = () => explorationKey(world);
const sourceUrl = (value: string) => {
  try { const url = new URL(value); return ["https:", "http:"].includes(url.protocol) ? url.href : "#"; }
  catch { return "#"; }
};

function icon(name: string, cls = ""): string {
  const paths: Record<string, string> = {
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    external: '<path d="M14 4h6v6m0-6L10 14M9 4H4v16h16v-5"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    book: '<path d="M12 6v15M3 4c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2Z"/>',
    note: '<path d="M5 3h14v18H5zM9 8h6M9 12h6M9 16h4"/>',
    spark: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z"/>',
    place: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    mechanism: '<circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="m7 8 3.5 7.5M17 8l-3.5 7.5M8 6h8"/>',
    time: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 17v4h16v-4"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    circle: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2"/>',
    reset: '<path d="M4 10a8 8 0 1 1 1 7M4 4v6h6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
  };
  return `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] ?? paths.circle}</svg>`;
}

function notify(message: string) {
  document.querySelectorAll(".dialog-status").forEach(item => item.remove());
  const openDialog = document.querySelector<HTMLDialogElement>("dialog[open]");
  if (openDialog) {
    const status = document.createElement("p");
    status.className = "dialog-status";
    status.setAttribute("role", "status");
    status.textContent = message;
    openDialog.append(status);
    if (noticeTimer) clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => status.remove(), 8500);
    return;
  }
  const notice = $("notice");
  notice.textContent = message;
  notice.hidden = false;
  if (noticeTimer) clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => { notice.hidden = true; }, 6500);
}

const learningStorageKey = () => `bio-os:route:${world.world.id}:v1`;
function save() {
  if (learning) {
    learning.view = exploration.view;
    try {
      sessionStorage.setItem(learningStorageKey(), JSON.stringify({ session: learning, path: location.pathname }));
      routeSaveAvailable = true;
    } catch {
      if (routeSaveAvailable) notify("This tab cannot save route returns. Keep it open to retain detours; notebook exports keep notes and the current view, but not the return path.");
      routeSaveAvailable = false;
    }
  }
  // Never destroy an unreadable prior journal simply by opening a fresh view.
  if (unreadableSaved !== null) { saveAvailable = false; updateSaveStatus(); return; }
  try {
    localStorage.setItem(storageKey(), JSON.stringify(exploration));
    saveAvailable = true;
  } catch {
    if (saveAvailable) notify("This browser cannot save progress. You can still export your exploration from the notebook.");
    saveAvailable = false;
  }
  updateSaveStatus();
}

function updateSaveStatus() {
  const label = document.getElementById("save-label");
  if (label) label.textContent = unreadableSaved !== null ? "Saved notes need recovery · open notebook" : saveAvailable ? "Progress saved on this browser" : "Export to keep your progress";
  document.getElementById("save-state")?.classList.toggle("unsaved", !saveAvailable);
}

function discover(id: string) {
  if (entityById.has(id) && !exploration.discovered_entity_ids.includes(id)) {
    exploration.discovered_entity_ids.push(id);
  }
}

function selectEntity(id: string) {
  if (!entityById.has(id)) return;
  exploration.view.selected_entity_id = id;
  exploration.view.selected_mechanism_id = null;
  discover(id);
  save();
  render();
}

function selectMechanism(id: string) {
  if (!mechanismById.has(id)) return;
  exploration.view.selected_mechanism_id = id;
  save();
  render();
}

function setScenario(id: string) {
  try {
    learning = changeCase({ ...learning, view: exploration.view }, id, world);
    exploration.view = learning.view;
    save(); render();
    updateMode();
  } catch (error) { notify(String(error)); }
}

function journalEntry(kind: JournalEntry["kind"], text: string, questionId: string | null = null): boolean {
  if (exploration.journal.length >= 500) {
    notify("The notebook holds 500 entries. Export it before starting a new exploration.");
    return false;
  }
  exploration.journal.push({
    id: crypto.randomUUID(), kind, text,
    created_at: new Date().toISOString(), context: captureContext(exploration), question_id: questionId,
  });
  save();
  return true;
}

function activateQuestion(id: string) {
  const question = world.questions.find(item => item.id === id);
  if (!question) return;
  if (learning.surface === "learn") {
    try { learning = explore({ ...learning, view: { ...exploration.view } }); }
    catch (error) { notify(String(error)); return; }
  }
  const target = question.target;
  if (target.scenario_id !== exploration.view.scenario_id) {
    learning = changeCase({ ...learning, view: exploration.view }, target.scenario_id, world);
    exploration.view = learning.view;
  } else learning.notice = "";
  if (target.lens === "time" && activeScenario().persistence) learning.notice += " This authored question opens day 10 of the separate post-entry teaching clock.";
  exploration.view = {
    ...exploration.view, lens: target.lens, scale: target.scale,
    scenario_id: target.scenario_id, selected_entity_id: target.entity_id,
    selected_mechanism_id: null, step_index: 0,
  };
  if (target.lens === "time" && activeScenario().persistence) exploration.view.day = 10;
  learning.questionId = question.id;
  discover(target.entity_id);
  if (!exploration.journal.some(entry => entry.question_id === question.id)) {
    journalEntry("guided", question.text, question.id);
  }
  save();
  render();
  showExplorer();
  $("answer-card")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function shell() {
  app.innerHTML = `
    <header class="topbar">
      <button class="brand" data-action="read" aria-label="Bio OS: illustrated route"><span class="brand-symbol" aria-hidden="true">b<span>·</span></span><span>bio<span class="brand-slash">/</span>os</span></button>
      <a class="reading-series" href="/">← OPEN ATLAS</a>
      <div class="topbar-actions"><button class="quiet-button" data-action="journal">${icon("note")}<span>Notebook</span><span id="journal-count" class="count-pill" hidden>0</span></button><button id="mode-toggle" class="mode-toggle" data-action="explorer">World explorer ${icon("arrow")}</button></div>
    </header>
    <main class="reading-route" id="reading-route" aria-label="Illustrated GLP-1 route"></main>
    <div class="workspace" id="workspace" hidden>
      <main class="explorer" id="world-stage" tabindex="-1"><p class="explorer-context" id="explorer-context"></p>
        <div class="world-heading"><div><p class="eyebrow">WORLD EXPLORER</p><h1>Explore <em>GLP-1.</em></h1></div><button class="ask-button" data-action="ask">${icon("spark")}Save a question for Codex</button></div>
        <details class="explorer-settings">
          <summary>Change scenario or find an entity <span id="current-scenario"></span></summary>
          <div class="settings-body">
        <section class="scenario-section" aria-labelledby="scenario-label"><div class="section-heading"><h2 id="scenario-label">Compare how the signal enters</h2></div><div id="scenario-options" class="scenario-options"></div></section>
        <details class="navigator-entities" aria-label="Entities in this world"><summary class="section-heading">Find an entity <span id="discovery-count" class="tiny-label"></span></summary><input id="entity-search" type="search" placeholder="Search by name, role or alias" aria-label="Search all entities"/><div id="entity-navigation"></div></details>
        <div class="fog-key"><p class="eyebrow">READING THE FOG</p><p><i class="fog-dot unexplored"></i><span>Not explored by you</span></p><p><i class="fog-dot unmodeled"></i><span>Not modeled here</span></p><p><i class="fog-dot unresolved"></i><span>Scientifically unresolved</span></p><button class="text-button" data-action="boundaries">What this world can explain ${icon("arrow")}</button></div>
        <div class="local-note"><span id="save-state" class="save-dot"></span><span id="save-label">Progress saved on this browser</span></div>
          </div>
        </details>
        <div class="view-toolbar"><div class="lens-tabs" role="tablist" aria-label="Exploration lens">${(["place", "mechanism", "time"] as Lens[]).map(lens => `<button id="tab-${lens}" role="tab" data-action="lens" data-id="${lens}" data-focus="lens-${lens}" aria-controls="world-canvas">${icon(lens)}${lens === "place" ? "Place" : lens === "mechanism" ? "Mechanism" : "Time"}</button>`).join("")}</div></div>
        <section class="stage-card" id="scene-stage" aria-label="Interactive world scene">
          <div class="stage-heading" id="stage-heading"></div>
          <div class="scale-toolbar"><span class="tiny-label">VIEW AT</span><div class="scale-options" role="group" aria-label="Organizational scale">${(["body", "organ", "cell", "molecule"] as Scale[]).map((scale, index) => `<button data-action="scale" data-id="${scale}" data-focus="scale-${scale}" title="Explore at the ${scale} level"><span class="scale-mark scale-mark-${index}" aria-hidden="true"></span>${scale[0]!.toUpperCase() + scale.slice(1)}</button>`).join("")}</div><span class="scale-caption">Organizational level</span></div>
          <div id="world-canvas" role="tabpanel" aria-labelledby="tab-place"></div>
          <div class="stage-footer"><span id="scene-caption"></span><button class="text-button" data-action="inspect-selection" id="selection-button"></button></div>
        </section>
        <section id="question-answer" aria-label="Seed question answer"></section>
        <details class="frontier-section"><summary>Explore more questions</summary><div class="frontier-heading"><button class="text-button" data-action="guide">Field guide ${icon("book")}</button><button class="text-button" data-action="all-questions" id="all-questions-button"></button></div><div id="question-cards" class="question-grid"></div></details>
      </main>

    </div>
    <footer class="site-footer" id="site-footer" hidden><span>Bio OS <span class="footer-dot">·</span> A learning environment you can extend.</span><button class="text-button" data-action="boundaries">Scope, evidence & assumptions ${icon("arrow")}</button></footer>
  `;
  renderReading();
  updateMode();
  app.setAttribute("aria-busy", "false");
}

function updateJournalCount() {
  const count = $("journal-count");
  count.textContent = String(exploration.journal.length);
  count.hidden = exploration.journal.length === 0;
}

let releaseScene: (() => void) | undefined;
function renderReading() {
  releaseScene?.();
  $("reading-route").innerHTML = readingContent(learning, world);
  if (learning.surface === "learn") releaseScene = mountAnatomy($("reading-route"));
}

function updateMode() {
  const reading = learning.surface === "learn";
  app.classList.toggle("is-reading", reading);
  $("reading-route").hidden = !reading;
  $("workspace").hidden = reading;
  $("site-footer").hidden = reading;
  const toggle = $("mode-toggle");
  toggle.dataset.action = reading ? "explorer" : "read";
  toggle.innerHTML = reading ? `World explorer ${icon("arrow")}` : "← Return to question";
  const question = world.questions.find(x => x.id === learning.questionId);
  const signal = signalFor(exploration.view, world);
  const assumptions = signal && exploration.view.signal_case ? `Signal ${signal.exposure} · receptor ${signal.receptor} · glucose ${signal.glucose}. ` : "";
  $("explorer-context").textContent = `${assumptions}${question ? "Authored question: " + question.text : "Exploring: " + curriculum.encounters[learning.encounter]!.question} ${learning.notice} Return restores your earlier case, day, stage and view. Notebook entries stay.`;
  document.querySelector<HTMLAnchorElement>(".skip-link")!.href = reading ? "#chapter-title" : "#world-stage";
}

function applyLearning(next: LearningSession, focus = true) {
  learning = next;
  exploration.view = learning.view;
  save(); renderReading(); render(); updateMode();
  if (focus) {
    const target = $(learning.surface === "learn" ? "chapter-title" : "world-stage");
    target.focus({ preventScroll: true });
    if (learning.surface === "learn") window.scrollTo({ top: 0, behavior: "instant" });
    else target.scrollIntoView({ block: "start", behavior: "instant" });
  }
}

function showExplorer() {
  try { applyLearning(explore({ ...learning, view: exploration.view })); }
  catch (error) { notify(String(error)); }
}

function showReading() {
  applyLearning(learning.surface === "explore" ? returnFrom(learning) : learning);
}

function showChapterSources() {
  const encounter = curriculum.encounters[learning.encounter]!;
  const dialog = $("chapter-sources-dialog");
  dialog.innerHTML = `${dialogCloseButton()}<p class="eyebrow">QUESTION / SOURCES</p><h2 id="chapter-sources-title">${escape(encounter.question)}</h2>${claimReferences(encounterClaims(learning, world))}`;
  dialog.querySelector("details")?.setAttribute("open", "");
  openDialog("chapter-sources-dialog");
}

function updateLearningTime(index: number) {
  const point = activeScenario().persistence?.points[index];
  if (!point) return;
  exploration.view.day = point.day;
  learning.view = exploration.view;
  const visual = $("learning-visual");
  const open = visual.querySelector<HTMLDetailsElement>(".instrument-detail")?.open;
  visual.innerHTML = effectContent(curriculum.encounters[learning.encounter]!, learning, world).visual;
  if (open) visual.querySelector("details")?.setAttribute("open", "");
  $("sample-result").innerHTML = `<strong>${percent(point.fraction)}</strong><span>remaining at day ${point.day}</span>`;
  $("learn-day").setAttribute("aria-valuetext", `Day ${point.day}, ${percent(point.fraction)} remaining`);
  save();
}

let selectionTrigger: HTMLElement | null = null;

function showSelection(trigger: HTMLElement) {
  const dialog = $<HTMLDialogElement>("inspector");
  if (!dialog.open) {
    const focusKey = trigger.dataset.focus;
    selectionTrigger = (focusKey && document.querySelector<HTMLElement>(`[data-focus="${CSS.escape(focusKey)}"]`)) || (trigger.isConnected ? trigger : $("selection-button"));
    openDialog("inspector");
  } else {
    $("selection-title").setAttribute("tabindex", "-1");
    $("selection-title").focus();
  }
}

function render() {
  const focused = (document.activeElement as HTMLElement | null)?.dataset.focus;
  renderNavigator();
  renderControls();
  renderStage();
  renderInspector();
  renderQuestions();
  updateJournalCount();
  updateSaveStatus();
  if (focused) document.querySelector<HTMLElement>(`[data-focus="${CSS.escape(focused)}"]`)?.focus({ preventScroll: true });
}

function renderNavigator() {
  $("current-scenario").textContent = activeScenario().label;
  const routeSymbols: Record<string, string> = { endogenous: "01", subcutaneous: "02", oral: "03" };
  $("scenario-options").innerHTML = world.scenarios.map(scenario => `<button class="scenario-option ${scenario.id === exploration.view.scenario_id ? "is-selected" : ""}" data-action="scenario" data-id="${escape(scenario.id)}" data-focus="scenario-${escape(scenario.id)}" aria-pressed="${scenario.id === exploration.view.scenario_id}"><span class="scenario-number">${routeSymbols[scenario.route] ?? "•"}</span><span><strong>${escape(scenario.label)}</strong><small>${escape(scenario.route === "endogenous" ? "Released within the body" : scenario.route === "subcutaneous" ? "Entry through tissue" : "A peptide + its formulation")}</small></span>${icon("chevron")}</button>`).join("");
  $("discovery-count").textContent = `${exploration.discovered_entity_ids.length}/${world.entities.length}`;
  const disclosureStates = new Map([...document.querySelectorAll<HTMLDetailsElement>(".nav-group[data-group]")].map(group => [group.dataset.group!, group.open]));
  const search = $<HTMLInputElement>("entity-search").value.trim().toLowerCase();
  const matches = (id: string) => {
    const entity = entityById.get(id);
    return Boolean(entity && [entity.label, entity.id, ...entity.aliases, ...entity.roles, ...entity.composition].join(" ").toLowerCase().includes(search));
  };
  const group = (title: string, rawIds: string[], initiallyOpen = true) => {
    const ids = rawIds.filter(matches);
    if (!ids.length) return "";
    const open = search ? true : disclosureStates.get(title) ?? initiallyOpen;
    return `<details class="nav-group" data-group="${escape(title)}" ${open ? "open" : ""}><summary>${escape(title)}<span>${ids.length}</span></summary><div>${ids.map(id => {
    const visited = exploration.discovered_entity_ids.includes(id);
    return `<button class="entity-nav ${exploration.view.selected_entity_id === id && !exploration.view.selected_mechanism_id ? "is-selected" : ""}" data-action="entity" data-id="${escape(id)}" data-focus="entity-nav-${escape(id)}" aria-pressed="${exploration.view.selected_entity_id === id && !exploration.view.selected_mechanism_id}"><span class="entity-dot ${visited ? "discovered" : ""}" aria-hidden="true"></span><span>${escape(entityName(id))}</span>${visited ? '<span class="visited-mark" aria-label="Explored">·</span>' : ""}</button>`;
  }).join("")}</div></details>`;
  };
  const signalIds = ["native_glp1", "semaglutide", "glp1r", "insulin", "glucose"].filter(id => entityById.has(id));
  const placeIds = world.places.filter(place => place.id !== "body").map(place => place.entity_id).filter(id => !signalIds.includes(id));
  const included = new Set([...signalIds, ...placeIds]);
  const otherIds = world.entities.map(entity => entity.id).filter(id => !included.has(id));
  $("entity-navigation").innerHTML = (group("Signals & participants", signalIds) + group("Sites & compartments", [...new Set(placeIds)]) + group("More detail", otherIds, false)) || '<p class="no-results">No matching entities in this world yet.</p>';
}

function renderControls() {
  document.querySelectorAll<HTMLElement>('[data-action="lens"]').forEach(button => {
    const selected = button.dataset.id === exploration.view.lens;
    button.setAttribute("aria-selected", String(selected));
    button.setAttribute("tabindex", selected ? "0" : "-1");
    button.classList.toggle("is-active", selected);
  });
  document.querySelectorAll<HTMLElement>('[data-action="scale"]').forEach(button => {
    const selected = button.dataset.id === exploration.view.scale;
    button.setAttribute("aria-pressed", String(selected));
    button.classList.toggle("is-active", selected);
  });
  document.querySelector<HTMLElement>(".scale-toolbar")!.hidden = exploration.view.lens === "time";
  $("world-canvas").setAttribute("aria-labelledby", `tab-${exploration.view.lens}`);
}

function renderStage() {
  const { lens, scale } = exploration.view;
  const scenario = activeScenario();
  const titles = {
    place: scale === "body" ? "Find the signal in the system" : scale === "organ" ? "A map of connected compartments" : scale === "cell" ? "At the edge of a beta cell" : "One molecule, more than one description",
    mechanism: ["body", "organ"].includes(scale) ? "The mechanisms in this scenario" : "Trace the participants",
    time: scenario.persistence ? "What persists after entry?" : "A sequence, not a stopwatch",
  };
  const subtitles = {
    place: scale === "body" ? "Select a labeled site or signal to see its details and sources." : scale === "organ" ? "Containment and location are separate from biological effects." : scale === "cell" ? "This beta-cell branch is one deliberately selected part of the world." : "Composition describes what it is. A role describes what it does here.",
    mechanism: "Select a mechanism or an arrow to see what supports it.",
    time: scenario.persistence ? "A normalized elimination example after systemic entry. The route-specific absorption phase is outside this curve." : "Follow the ordered explanation. No measured event durations are assigned.",
  };
  $("stage-heading").innerHTML = `<div><p class="scene-kicker">${escape(lens.toUpperCase())} LENS <span>/</span> ${escape(scenario.route === "endogenous" ? "NATIVE SIGNAL" : scenario.route.toUpperCase() + " FORMULATION")}</p><h2>${titles[lens]}</h2><p>${subtitles[lens]}</p></div><span class="scene-index">${lens === "place" ? "01" : lens === "mechanism" ? "02" : "03"}</span>`;
  const canvas = $("world-canvas");
  if (lens === "place") canvas.innerHTML = scale === "body" ? bodyScene() : scale === "organ" ? compartmentScene() : scale === "cell" ? cellScene() : moleculeScene();
  else if (lens === "mechanism") canvas.innerHTML = ["body", "organ"].includes(scale) ? mechanismOverview() : mechanismScene();
  else canvas.innerHTML = timeScene();
  $("scene-caption").innerHTML = lens === "time"
    ? `<span class="legend-dot"></span>${scenario.persistence ? "Toy numeric illustration + qualitative events" : "Qualitative ordering · no elapsed-time claim"}`
    : '<span class="legend-dot"></span>Selected biological slice · schematic, not geometrically to scale';
}

function nodeClass(id: string): string {
  const selected = exploration.view.selected_entity_id === id;
  const visited = exploration.discovered_entity_ids.includes(id);
  const selectedMechanism = mechanismById.get(exploration.view.selected_mechanism_id ?? "");
  const participating = selectedMechanism && [...selectedMechanism.input_ids, ...selectedMechanism.output_ids].includes(id);
  return `${selected ? "is-selected" : ""} ${visited ? "is-discovered" : "is-unexplored"} ${participating ? "is-participating" : ""}`;
}

function svgNode(id: string, x: number, y: number, label?: string, detail?: string, radius = 25): string {
  if (!entityById.has(id)) return "";
  const text = label ?? entityName(id);
  return `<g class="world-node ${nodeClass(id)}" role="button" tabindex="0" aria-label="Explore ${escape(entityName(id))}" data-action="entity" data-id="${escape(id)}" data-focus="node-${escape(id)}" transform="translate(${x} ${y})"><title>${escape(entityName(id))} — select to inspect evidence</title><circle class="node-halo" r="${radius + 9}"/><circle class="node-shell" r="${radius}"/><circle class="node-core" r="5"/><circle class="node-satellite" cx="-10" cy="-8" r="2"/><circle class="node-satellite" cx="11" cy="7" r="2.5"/><text class="node-label" y="${radius + 22}" text-anchor="middle">${escape(text)}</text>${detail ? `<text class="node-detail" y="${radius + 39}" text-anchor="middle">${escape(detail)}</text>` : ""}</g>`;
}

function svgDefs(): string {
  return `<defs><pattern id="dot-grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.8" fill="currentColor" opacity="0.12"/></pattern><linearGradient id="body-fill" x1="0" x2="1"><stop offset="0" stop-color="#b8d2a1" stop-opacity=".035"/><stop offset=".5" stop-color="#b8d2a1" stop-opacity=".09"/><stop offset="1" stop-color="#b8d2a1" stop-opacity=".035"/></linearGradient><marker id="arrow-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1 9 5 1 9" fill="none" stroke="currentColor" stroke-width="1.3"/></marker></defs>`;
}

function bodyScene(): string {
  const scenario = activeScenario();
  const agentId = scenario.agent_id;
  const sourceName = scenario.route === "endogenous" ? "Released from the gut" : scenario.route === "oral" ? "Formulated for absorption" : "Introduced beneath the skin";
  return `<div class="anatomy-scene"><svg class="world-svg body-svg" viewBox="0 0 760 570" role="group" aria-labelledby="body-title body-desc"><title id="body-title">A schematic body map for ${escape(scenario.label)}</title><desc id="body-desc">Clickable compartments and participants. The drawn route is the selected explanatory slice. Unhighlighted sites are not claims of no effect.</desc>${svgDefs()}<rect width="760" height="570" fill="url(#dot-grid)"/><ellipse class="context-orbit" cx="390" cy="310" rx="220" ry="225"/><ellipse class="context-orbit inner" cx="390" cy="310" rx="170" ry="175"/>
    <g class="body-silhouette"><ellipse cx="390" cy="81" rx="40" ry="49"/><path d="M369 125v21l-50 17q-21 7-29 36l-35 141q-4 16 8 20t20-11l39-105 5 111-15 163q-1 25 18 25t24-25l31-145h10l31 145q5 25 24 25t18-25l-15-163 5-111 39 105q8 15 20 11t8-20l-35-141q-8-29-29-36l-50-17v-21"/><path class="body-centerline" d="M390 145v216M340 205q50 27 100 0M337 339q53 28 106 0"/></g>
    <g class="anatomy-detail"><path class="gut-shape" d="M352 323q17-18 29 0t27 0 25 8q13 24-5 24t-16-8-21 1-26-2q-20-1-13 20 12 17 26 11 15-5 20 5 17 10 27-5"/><path class="stomach-shape" d="M398 241q-7 22 10 24t13 22q-2 18-23 10t-21-27l-4-28"/><path class="pancreas-shape" d="M364 302q26-16 68-2l17 4-17 8q-32-10-68-1Z"/><path class="vessel-shape" d="M387 147v91q-27 13-24 46t24 27v47M393 147v85q35 14 31 38M388 310h-35"/></g>
    <g class="map-route" role="button" tabindex="0" aria-label="Inspect circulation mechanism" data-action="mechanism" data-id="circulation"><path class="route-hit" d="M173 383C221 388 220 208 296 201S351 250 397 302"/><path class="route-line" d="M173 383C221 388 220 208 296 201S351 250 397 302" marker-end="url(#arrow-tip)"/></g>
    <path class="callout-line frontier-line" d="M400 80h81l39 37h35"/><g class="anatomy-callout frontier-node ${nodeClass("brain")}" role="button" tabindex="0" data-action="entity" data-id="brain" aria-label="Explore the brain branch, not modeled here"><circle cx="390" cy="80" r="20"/><text x="552" y="115" class="callout-title">Brain</text><text x="552" y="137" class="callout-detail">A branch to build</text><path d="M555 150h84"/></g>
    <path class="callout-line" d="M414 305h93l27-26h32"/><g class="anatomy-callout ${nodeClass("pancreas")}" role="button" tabindex="0" data-action="entity" data-id="pancreas" aria-label="Explore pancreas"><circle cx="410" cy="305" r="12"/><text x="559" y="273" class="callout-title">Pancreas</text><text x="559" y="295" class="callout-detail">The modeled cell branch</text></g>
    <path class="callout-line" d="M366 346h-66l-17-13h-24"/><g class="anatomy-callout ${nodeClass("gut")}" role="button" tabindex="0" data-action="entity" data-id="gut" aria-label="Explore the gut"><circle cx="367" cy="346" r="12"/><text x="253" y="326" text-anchor="end" class="callout-title">Gut</text><text x="253" y="348" text-anchor="end" class="callout-detail">Signal release</text></g>
    ${svgNode("blood", 270, 201, "Circulation", "Transport context", 20)}
    ${svgNode(agentId, 150, 383, short(entityName(agentId), 23), "SELECTED SIGNAL", 27)}
    ${scenario.route === "oral" ? svgNode("stomach", 483, 235, "Stomach", "Absorption site", 17) : ""}
    ${scenario.route === "subcutaneous" ? svgNode("subcutaneous_space", 275, 436, "Under the skin", "Entry compartment", 17) : ""}
    <text class="figure-marginal" x="30" y="35">HUMAN CONTEXT</text><text class="figure-marginal" x="30" y="548">${escape(sourceName.toUpperCase())}</text><text class="figure-marginal" x="730" y="548" text-anchor="end">SELECT A NODE TO EXPLORE</text>
  </svg><div class="scene-corner-note"><span class="small-cross" aria-hidden="true">+</span><p>Highlighted sites form this lesson’s slice.<br/>They are not a complete map of GLP-1 effects.</p></div></div>`;
}

function compartmentScene(): string {
  const positions: Record<string, [number, number]> = {
    body: [380, 55], gut_site: [110, 205], stomach_site: [300, 205], blood_site: [490, 205],
    pancreas_site: [650, 205], beta_cell_site: [640, 380], brain_site: [135, 380], subcutaneous_site: [360, 380],
  };
  let extraPlace = 0;
  for (const place of world.places) {
    if (!positions[place.id]) {
      positions[place.id] = [125 + (extraPlace % 3) * 250, 540 + Math.floor(extraPlace / 3) * 145];
      extraPlace += 1;
    }
  }
  const places = world.places;
  const height = Math.max(490, ...places.map(place => positions[place.id]![1] + 95));
  const edges = places.filter(place => place.parent_id && positions[place.parent_id]).map(place => {
    const [x1, y1] = positions[place.parent_id!]!;
    const [x2, y2] = positions[place.id]!;
    return `<path class="containment-line" d="M${x1} ${y1 + 30} Q${x1} ${(y1 + y2) / 2} ${x2} ${y2 - 33}"/>`;
  }).join("");
  return `<div class="compartment-scene"><svg class="world-svg" viewBox="0 0 760 ${height}" role="group" aria-labelledby="compartment-title"><title id="compartment-title">Locations and their containing compartments</title>${svgDefs()}<rect width="760" height="${height}" fill="url(#dot-grid)"/>${edges}${places.map(place => {
    const [x, y] = positions[place.id]!;
    return svgNode(place.entity_id, x, y, short(place.label, 24), place.parent_id ? `within ${world.places.find(p => p.id === place.parent_id)?.label ?? "body"}` : "anatomical context");
  }).join("")}<text class="figure-marginal" x="30" y="${height - 23}">LINES MEAN CONTAINMENT, NOT SIGNALING OR BLOOD FLOW</text></svg></div>`;
}

function cellScene(): string {
  const scenario = activeScenario();
  return `<svg class="world-svg cell-svg" viewBox="0 0 760 530" role="group" aria-labelledby="cell-title"><title id="cell-title">A conceptual beta-cell neighborhood</title>${svgDefs()}<rect width="760" height="530" fill="url(#dot-grid)"/><path class="cell-interior" d="M66 244Q146 144 258 181t184 0 244 63v286H66Z"/><path class="cell-membrane" d="M66 244Q146 144 258 181t184 0 244 63M66 253Q146 153 258 190t184 0 244 63"/><text class="figure-marginal" x="30" y="38">EXTRACELLULAR SPACE</text><text class="figure-marginal" x="35" y="498">BETA-CELL INTERIOR · SIMPLIFIED LOCAL CONTEXT</text><text class="membrane-label" x="534" y="172">Plasma membrane</text><path class="callout-line" d="M580 180v36"/>
    <path class="context-line" d="M263 110 342 178M370 213 425 275M421 311 351 370M318 389 470 416"/>
    ${svgNode(scenario.agent_id, 260, 92, short(entityName(scenario.agent_id), 23), "Ligand outside the cell", 25)}
    ${svgNode("glp1r", 355, 183, "GLP-1 receptor", "Membrane protein", 27)}
    ${svgNode("camp", 430, 296, "cAMP", "Intracellular messenger", 25)}
    ${svgNode("pka_epac", 294, 389, "PKA / Epac", "Grouped signaling branch", 25)}
    ${svgNode("glucose", 123, 362, "Glucose context", "Response depends on it", 22)}
    ${svgNode("insulin", 569, 410, "Insulin secretion", "A response, not a particle", 26)}
  </svg><div class="canvas-action"><p>Location is only part of the explanation. Follow the named mechanisms to see what connects these participants.</p><button class="inline-button" data-action="trace">Trace the signal ${icon("arrow")}</button></div>`;
}

function moleculeScene(): string {
  const ligand = entityById.get(activeScenario().agent_id)!;
  const receptor = entityById.get("glp1r");
  const facet = (label: string, values: string[]) => `<div><span>${label}</span><strong>${escape(values.join(" · ") || "Not specified")}</strong></div>`;
  return `<div class="molecule-scene"><div class="molecule-pair"><button class="molecule-tile ${nodeClass(ligand.id)}" data-action="entity" data-id="${escape(ligand.id)}"><svg viewBox="0 0 180 150" aria-hidden="true"><path class="peptide-line" d="M28 94 51 61 77 75 102 42 133 62 148 37M51 61l-8-29M77 75l12 34M133 62l11 36"/>${[[28,94],[51,61],[77,75],[102,42],[133,62],[148,37],[43,32],[89,109],[144,98]].map(([x,y],i)=>`<circle class="peptide-atom atom-${i%3}" cx="${x}" cy="${y}" r="${i%3===0?8:6}"/>`).join("")}</svg><span class="tiny-label">THE SIGNAL</span><h3>${escape(ligand.label)}</h3><p>Illustrative peptide motif</p></button><button class="binding-bridge" data-action="mechanism" data-id="receptor_activation" aria-label="Inspect receptor activation"><span>Interacts in context</span>${icon("arrow")}<small>Inspect mechanism</small></button><button class="molecule-tile ${nodeClass("glp1r")}" data-action="entity" data-id="glp1r"><svg viewBox="0 0 180 150" aria-hidden="true"><path class="receptor-membrane" d="M5 67h170M5 91h170"/><path class="receptor-ribbon" d="M45 34v73q0 14 13 14t13-14V43q0-13 13-13t13 13v64q0 14 13 14t13-14V44q0-14 13-14t13 14v65"/></svg><span class="tiny-label">THE RECEPTOR</span><h3>${escape(receptor?.label ?? "GLP-1 receptor")}</h3><p>Illustrative membrane protein</p></button></div><div class="facet-comparison"><div>${facet("COMPOSITION", ligand.composition)}${facet("ROLE HERE", ligand.roles)}</div><div>${facet("COMPOSITION", receptor?.composition ?? [])}${facet("ROLE HERE", receptor?.roles ?? [])}</div></div><div class="molecule-note"><span class="tiny-label">A USEFUL DISTINCTION</span><p>“Peptide” and “hormone” answer different questions. A single entity can have both descriptions without becoming two different things.</p><button class="text-button" data-action="trace">See the interaction in a cell ${icon("arrow")}</button></div></div>`;
}

function mechanismOverview(): string {
  const scenario = activeScenario();
  return `<div class="mechanism-overview"><div class="overview-note"><span class="tiny-label">EXPLICIT MODEL MODULES</span><p>Each card is a readable mechanism in the repository. Open one to inspect its participants, evidence and limits.</p></div><div class="mechanism-card-grid">${scenario.mechanism_ids.map((id, i) => {
    const mechanism = mechanismById.get(id);
    if (!mechanism) return "";
    return `<button class="mechanism-card ${exploration.view.selected_mechanism_id === id ? "is-selected" : ""} ${mechanism.mode === "unknown" ? "unknown-card" : ""}" data-action="mechanism" data-id="${escape(id)}" data-focus="mechanism-${escape(id)}"><span class="module-number">${String(i + 1).padStart(2, "0")}</span><span class="module-content"><span class="tiny-label">${escape(pretty(mechanism.mode))}</span><strong>${escape(mechanism.label)}</strong><small>${escape(short(mechanism.description, 115))}</small></span>${icon("arrow")}</button>`;
  }).join("")}</div><div class="canvas-action"><p>A process overview keeps the wiring visible. Move closer to inspect the participating molecules.</p><button class="inline-button" data-action="trace">Expand participants ${icon("arrow")}</button></div></div>`;
}

function mechanismScene(): string {
  const scenario = activeScenario();
  const scenarioAgents = new Set(world.scenarios.map(item => item.agent_id));
  // A mechanism may support multiple ligands. This scene selects the actor
  // already declared by the scenario; it does not infer biological behavior.
  const links = world.links.filter(link => scenario.mechanism_ids.includes(link.mechanism_id)
    && (!scenarioAgents.has(link.from_id) || link.from_id === scenario.agent_id)
    && (!scenarioAgents.has(link.to_id) || link.to_id === scenario.agent_id));
  const ids = [...new Set(links.flatMap(link => [link.from_id, link.to_id]))];
  const positions: Record<string, [number, number]> = {
    gut: [105, 65], stomach: [100, 205], subcutaneous_space: [105, 65], oral_semaglutide_snac: [105, 65],
    native_glp1: [345, 65], semaglutide: [345, 65], blood: [590, 65],
    glp1r: [590, 205], gs: [350, 205], adenylyl_cyclase: [112, 350],
    camp: [350, 350], pka_epac: [590, 350], insulin: [590, 490],
    glucose: [350, 490], dpp4: [112, 490], brain: [112, 635],
    pancreas: [350, 635], beta_cell: [710, 205], human: [590, 635],
  };
  let extraNode = 0;
  const extraStart = Math.max(630, ...ids.filter(id => positions[id]).map(id => positions[id]![1] + 145));
  ids.forEach(id => {
    if (!positions[id]) {
      positions[id] = [110 + (extraNode % 3) * 240, extraStart + Math.floor(extraNode / 3) * 145];
      extraNode += 1;
    }
  });
  const height = Math.max(580, ...ids.map(id => positions[id]![1] + 90));
  const path = (from: string, to: string) => {
    const [x1, y1] = positions[from]!;
    const [x2, y2] = positions[to]!;
    const length = Math.hypot(x2 - x1, y2 - y1) || 1;
    const dx = (x2 - x1) / length, dy = (y2 - y1) / length;
    const start = [x1 + dx * 34, y1 + dy * 34], end = [x2 - dx * 36, y2 - dy * 36];
    if (from === "dpp4" && to === "native_glp1") {
      return { d: `M${x1 - 25} ${y1 - 10} C25 430 15 150 ${x2 - 34} ${y2 + 15}`, x: 95, y: 295 };
    }
    return { d: `M${start[0]} ${start[1]}L${end[0]} ${end[1]}`, x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 9 };
  };
  return `<div class="mechanism-detail"><svg class="world-svg mechanism-svg" viewBox="0 0 760 ${height}" role="group" aria-labelledby="mechanism-title"><title id="mechanism-title">Explicit participant relationships for ${escape(scenario.label)}</title>${svgDefs()}<rect width="760" height="${height}" fill="url(#dot-grid)"/>${links.map(link => {
    const p = path(link.from_id, link.to_id);
    const selected = exploration.view.selected_mechanism_id === link.mechanism_id;
    return `<g class="mechanism-link ${selected ? "is-selected" : ""} link-${escape(link.kind)}" role="button" tabindex="0" data-action="mechanism" data-id="${escape(link.mechanism_id)}" data-focus="link-${escape(link.id)}" aria-label="${escape(link.label)}. Inspect evidence."><title>${escape(link.label)}</title><path class="link-hit" d="${p.d}"/><path class="link-line" d="${p.d}" marker-end="url(#arrow-tip)"/><text x="${p.x}" y="${p.y}" text-anchor="middle">${escape(short(pretty(link.relation), 25))}</text></g>`;
  }).join("")}${ids.map(id => svgNode(id, ...positions[id]!, short(entityName(id), 26), undefined, 24)).join("")}<text class="figure-marginal" x="30" y="${height - 16}">SELECT AN ARROW TO INSPECT ITS MECHANISM</text></svg><p class="diagram-boundary">Arrows represent the relationships authored in this scenario. They do not specify rates, concentrations or the size of a clinical effect.</p></div>`;
}

function timeScene(): string {
  const scenario = activeScenario();
  const persistence = scenario.persistence;
  return `<div class="time-scene">${persistence ? `<div class="chart-topline"><div><span class="tiny-label">NORMALIZED POST-ENTRY POOL</span><div class="chart-reading"><strong id="chart-value"></strong><span id="chart-day"></span></div></div><span class="fidelity-badge">TOY MODEL</span></div><div id="chart-plot">${chartSvg()}</div><div class="chart-control"><label for="time-range">Inspect elapsed time</label><span id="time-output">Day ${exploration.view.day}</span><input id="time-range" type="range" min="${persistence.points[0]?.day ?? 0}" max="${persistence.points[persistence.points.length - 1]?.day ?? 28}" step="0.25" value="${exploration.view.day}" aria-describedby="chart-boundary"/><div class="day-shortcuts">${[0, 7, 10, 14, 28].filter(day => day <= (persistence.points[persistence.points.length-1]?.day ?? 28)).map(day => `<button class="text-button" data-action="day" data-day="${day}">Day ${day}</button>`).join("")}</div></div><p id="chart-boundary" class="chart-boundary">Fraction remaining relative to a normalized starting pool. <strong>This is not a dose, blood-glucose, appetite or weight forecast.</strong></p><details class="model-assumptions"><summary>What makes this curve possible? <span>Model assumptions</span></summary><p>${escape(persistence.description)}</p><ul>${persistence.assumptions.map(item => `<li>${escape(item)}</li>`).join("")}</ul><p>${escape(persistence.boundaries.join(" "))}</p>${claimReferences(persistence.claim_ids)}</details>` : `<div class="qualitative-time-intro"><div class="time-symbol" aria-hidden="true">${icon("time")}</div><div><span class="tiny-label">QUALITATIVE TIME</span><h3>The order is modeled.<br/>The clock is still a gap.</h3><p>This world has no concentration–time curve for native GLP-1. Explore the events below, or compare a separate semaglutide persistence example.</p><button class="inline-button" data-action="scenario" data-id="injection">Compare semaglutide ${icon("arrow")}</button></div></div>`}<section class="event-section" aria-label="Ordered explanatory events"><div class="event-heading"><h3>Follow the sequence</h3><span class="tiny-label">ORDERED EVENTS · NOT ELAPSED TIME</span></div><div class="event-steps">${scenario.steps.map((step, i) => `<button class="event-step ${i === exploration.view.step_index ? "is-selected" : ""}" data-action="step" data-step="${i}" data-focus="step-${i}" aria-pressed="${i === exploration.view.step_index}"><span class="event-number">${String(i + 1).padStart(2, "0")}</span><span><strong>${escape(step.label)}</strong>${i === exploration.view.step_index ? `<span class="event-description">${escape(signalFor(exploration.view, world)?.descriptions[step.id] ?? step.description)}</span><span class="event-participants">${escape(step.entity_ids.map(entityName).join(" · "))}</span>` : ""}</span>${icon("chevron")}</button>`).join("")}</div></section></div>`;
}

function persistencePoint() {
  return selectedSample(activeScenario().persistence, exploration.view.day);
}

function chartSvg(): string {
  const persistence = activeScenario().persistence;
  const selected = persistencePoint();
  if (!persistence || !selected) return "";
  const x0 = 60, y0 = 25, width = 640, height = 235;
  const maxDay = persistence.points[persistence.points.length - 1]!.day || 28;
  const x = (day: number) => x0 + day / maxDay * width;
  const y = (fraction: number) => y0 + (1 - fraction) * height;
  const line = persistence.points.map((point, i) => `${i ? "L" : "M"}${x(point.day).toFixed(2)} ${y(point.fraction).toFixed(2)}`).join(" ");
  return `<svg class="time-chart" viewBox="0 0 760 305" role="img" aria-labelledby="chart-title chart-desc"><title id="chart-title">Illustrative normalized semaglutide elimination tail</title><desc id="chart-desc">A seven-day half-life toy model, starting at one after systemic entry. At day ${selected.day}, ${percent(selected.fraction)} of the normalized starting pool remains.</desc><defs><linearGradient id="chart-area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bdd8a6" stop-opacity=".19"/><stop offset="1" stop-color="#bdd8a6" stop-opacity=".01"/></linearGradient></defs>${[0, .25, .5, .75, 1].map(fraction => `<line class="chart-grid" x1="${x0}" x2="${x0 + width}" y1="${y(fraction)}" y2="${y(fraction)}"/><text class="chart-axis" x="${x0 - 13}" y="${y(fraction) + 4}" text-anchor="end">${fraction * 100}%</text>`).join("")}${[0, 7, 14, 21, 28].filter(day => day <= maxDay).map(day => `<text class="chart-axis" x="${x(day)}" y="${y0 + height + 25}" text-anchor="middle">${day === 0 ? "0 days" : day}</text>`).join("")}<path d="${line}L${x(maxDay)} ${y0 + height}L${x0} ${y0 + height}Z" fill="url(#chart-area)"/><path class="chart-line" d="${line}"/><line class="chart-cursor" x1="${x(selected.day)}" x2="${x(selected.day)}" y1="${y0}" y2="${y0 + height}"/><circle class="chart-point-halo" cx="${x(selected.day)}" cy="${y(selected.fraction)}" r="11"/><circle class="chart-point" cx="${x(selected.day)}" cy="${y(selected.fraction)}" r="4.5"/></svg>`;
}

function updateChart() {
  const point = persistencePoint();
  if (!point || !$("chart-plot")) return;
  $("chart-plot").innerHTML = chartSvg();
  $("chart-value").textContent = percent(point.fraction);
  $("chart-day").textContent = `remaining at day ${point.day}`;
  $("time-output").textContent = `Day ${point.day}`;
  $("time-range").setAttribute("aria-valuetext", `Day ${point.day}, ${percent(point.fraction)} of normalized pool remaining`);
}

function entityChip(id: string): string {
  return `<button class="entity-chip" data-action="entity" data-id="${escape(id)}">${escape(entityName(id))}</button>`;
}

function claimReferences(ids: string[]): string {
  const claims = [...new Set(ids)].map(id => claimById.get(id)).filter((claim): claim is Claim => Boolean(claim));
  return `<div class="evidence-list">${claims.map(claim => `<details class="claim-card" data-claim-id="${escape(claim.id)}"><summary><span class="status-dot status-${claim.status}" aria-hidden="true"></span><span>${escape(claim.statement)}</span>${icon("chevron")}</summary><div class="claim-body"><span class="claim-status">${escape(pretty(claim.status))}</span><p class="claim-context"><strong>Context</strong> ${escape(claim.context.species)} · ${escape(claim.context.system)}</p>${claim.context.conditions.length ? `<ul class="context-list">${claim.context.conditions.map(condition => `<li>${escape(condition)}</li>`).join("")}</ul>` : ""}${claim.evidence.map(evidence => {
    const source = world.sources.find(s => s.id === evidence.source_id);
    if (!source) return "";
    return `<div class="source-card"><a href="${escape(sourceUrl(source.url))}" target="_blank" rel="noopener noreferrer">${escape(source.title)}${icon("external")}</a><p>${escape(evidence.locator)}</p>${evidence.note ? `<p class="source-note">${escape(evidence.note)}</p>` : ""}<small>${escape(source.citation)} · Accessed ${escape(source.retrieved)}</small></div>`;
  }).join("")}<code class="claim-id">${escape(claim.id)}</code></div></details>`).join("")}</div>`;
}

function renderInspector() {
  const entity = currentEntity();
  const mechanism = mechanismById.get(exploration.view.selected_mechanism_id ?? "");
  const related = world.mechanisms.filter(item => [...item.input_ids, ...item.output_ids].includes(entity.id));
  const gaps = world.gaps.filter(gap => gap.entity_ids.includes(entity.id));
  const claims = mechanism?.claim_ids ?? [...new Set([...entity.claim_ids, ...(entity.size ? [entity.size.claim_id] : [])])];
  $("selection-button").innerHTML = `Details & evidence: ${escape(short(mechanism?.label ?? entity.label, 44))} ${icon("arrow")}`;
  $("inspector").innerHTML = ` ${dialogCloseButton()}<div class="inspector-top"><span class="eyebrow">${mechanism ? "MECHANISM INSPECTOR" : "ENTITY INSPECTOR"}</span><span class="selection-indicator" aria-hidden="true"></span></div><div class="inspector-heading"><div class="selection-kind">${escape(mechanism ? pretty(mechanism.mode) : `${pretty(entity.kind)} / ${entity.scale}`)}</div><h2 id="selection-title">${escape(mechanism?.label ?? entity.label)}</h2><p>${escape(mechanism?.description ?? entity.description)}</p></div>${mechanism ? `<section class="inspector-section"><h3>Participants</h3><div class="entity-chips">${[...new Set([...mechanism.input_ids, ...mechanism.output_ids])].map(entityChip).join("")}</div><h3 class="subsection-heading">Location context</h3><p class="small-body">${escape(mechanism.place_ids.map(id => world.places.find(place => place.id === id)?.label ?? id).join(" · ") || "Not specified")}</p></section><section class="inspector-section"><h3>Assumptions & boundaries</h3><ul class="assumption-list">${[...mechanism.assumptions, ...mechanism.boundaries].map(item => `<li>${escape(item)}</li>`).join("")}</ul></section>` : `<section class="inspector-section identity-section"><h3>Same entity, different questions</h3><dl class="identity-table"><div><dt>Composition</dt><dd>${escape(entity.composition.join(" · ") || "Not a composition category")}</dd></div><div><dt>Role</dt><dd>${escape(entity.roles.join(" · ") || "No role assigned here")}</dd></div><div><dt>Location</dt><dd>${escape(entity.place_ids.map(id => world.places.find(place => place.id === id)?.label ?? id).join(" · ") || "Context dependent")}</dd></div>${entity.size ? `<div><dt>Physical size</dt><dd>${entity.size.min}–${entity.size.max} ${escape(entity.size.unit)}</dd></div>` : ""}</dl>${entity.aliases.length ? `<details class="alias-details"><summary>Other names <span>${entity.aliases.length}</span></summary><p>${escape(entity.aliases.join(" · "))}</p></details>` : ""}</section>${related.length ? `<section class="inspector-section"><h3>Participates in</h3><div class="related-mechanisms">${related.map(item => `<button data-action="mechanism" data-id="${escape(item.id)}"><span>${escape(item.label)}</span>${icon("arrow")}</button>`).join("")}</div></section>` : ""}`}
    ${gaps.map(gap => `<section class="gap-card gap-${gap.kind}"><span class="gap-label"><i class="fog-dot ${gap.kind === "unmodeled" ? "unmodeled" : "unresolved"}"></i>${gap.kind === "unmodeled" ? "NOT MODELED HERE" : "SCIENTIFICALLY UNRESOLVED"}</span><h3>${escape(gap.title)}</h3><p>${escape(gap.description)}</p><button class="text-button" data-action="ask-gap" data-id="${escape(gap.id)}">Explore this gap ${icon("arrow")}</button></section>`).join("")}
    <section class="inspector-section evidence-section"><div class="section-heading"><h3>Evidence</h3><span class="tiny-label">${claims.length} CLAIM${claims.length === 1 ? "" : "S"}</span></div><p class="evidence-intro">Open a claim to see its source, context and limits.</p>${claims.length ? claimReferences(claims) : '<p class="small-body muted">This record is an organizational aid; it carries no independent scientific claim.</p>'}</section>
    ${world.observations.filter(observation => observation.entity_ids.includes(entity.id)).length ? `<section class="inspector-section"><h3>Recorded observations</h3>${world.observations.filter(observation => observation.entity_ids.includes(entity.id)).map(observation => `<details class="observation-card"><summary>${escape(observation.label)}</summary><p>${escape(observation.description)}</p><p class="small-body">${escape(observation.context.species)} · ${escape(observation.context.system)}</p><p class="small-body">${escape(observation.context.conditions.join(" · "))}</p>${observation.source_ids.map(id => { const source=world.sources.find(item=>item.id===id); return source ? `<a class="source-inline" href="${escape(sourceUrl(source.url))}" target="_blank" rel="noopener noreferrer">${escape(source.title)} ${icon("external")}</a>` : ""; }).join("")}<p class="observation-label">Observation and interpretation are separate records.</p></details>`).join("")}</section>` : ""}
    <button class="inspector-ask" data-action="ask">${icon("spark")}Ask about ${escape(short(mechanism?.label ?? entity.label, 30))}${icon("arrow")}</button>
  `;
  if (exploration.view.lens === "time") updateChart();
}

function renderQuestions() {
  const current = world.questions.find(question => question.id === learning.questionId);
  $("question-answer").innerHTML = current ? `<article class="answer-card" id="answer-card"><div class="answer-topline"><span class="eyebrow">AUTHORED SEED EXPLANATION</span><button class="icon-button" data-action="close-answer" aria-label="Close seed explanation">${icon("close")}</button></div><h2>${escape(current.text)}</h2><p>${escape(current.answer)}</p>${current.gap_ids.map(id => { const gap = world.gaps.find(item => item.id === id); return gap ? `<p class="answer-gap"><i class="fog-dot ${gap.kind === "unmodeled" ? "unmodeled" : "unresolved"}"></i>${escape(gap.title)}</p>` : ""; }).join("")}<div class="answer-actions"><span>${current.claim_ids.length} supporting claim${current.claim_ids.length === 1 ? "" : "s"}</span><button class="text-button" data-action="ask-followup" data-id="${escape(current.id)}">Ask the next question ${icon("arrow")}</button></div>${claimReferences(current.claim_ids)}</article>` : "";
  const primaryQuestions = world.questions.filter(question => question.target.entity_id === exploration.view.selected_entity_id || question.target.lens === exploration.view.lens);
  const ordered = [...primaryQuestions, ...world.questions.filter(question => !primaryQuestions.includes(question))];
  const shown = allQuestions ? ordered : ordered.slice(0, 3);
  $("question-cards").innerHTML = shown.map((question, index) => `<button class="question-card" data-action="question" data-id="${escape(question.id)}" data-focus="question-${escape(question.id)}"><span class="question-index">${String(index + 1).padStart(2, "0")} <span>${escape(question.kind === "extend" ? "AT THE EDGE" : question.target.lens.toUpperCase())}</span></span><strong>${escape(question.text)}</strong><span class="question-arrow">${icon("arrow")}</span></button>`).join("");
  $("all-questions-button").innerHTML = `${allQuestions ? "Show fewer" : `All ${world.questions.length} questions`} ${icon("arrow")}`;
}

function dialogCloseButton() { return `<button class="icon-button dialog-close" data-action="close-dialog" aria-label="Close dialog">${icon("close")}</button>`; }
function openDialog(id: string) { $(id).scrollTop = 0; $(id).classList.remove("is-resetting"); $("notice").hidden = true; ($<HTMLDialogElement>(id)).showModal(); }

function showGuide() {
  const steps = world.lessons.flatMap(lesson => lesson.steps.map(step => ({ ...step, lessonTitle: lesson.title })));
  guideIndex = Math.min(guideIndex, Math.max(0, steps.length - 1));
  const step = steps[guideIndex];
  $("guide-dialog").innerHTML = `${dialogCloseButton()}<p class="eyebrow">FIELD GUIDE / A FEW THREADS TO FOLLOW</p><h2 id="guide-title">Start small. Move freely.</h2><p class="dialog-lead">There is no required route. These short entry points introduce the vocabulary; the world is yours to explore.</p><div class="guide-progress">${steps.map((item, i) => `<button data-action="guide-step" data-step="${i}" class="${i === guideIndex ? "is-active" : ""}" aria-label="${escape(item.title)}" aria-current="${i === guideIndex ? "step" : "false"}"><span>${String(i + 1).padStart(2, "0")}</span></button>`).join("")}</div>${step ? `<article class="guide-step"><p class="tiny-label">${escape(step.lessonTitle)}</p><h3>${escape(step.title)}</h3><p>${escape(step.body)}</p><div class="entity-chips">${step.entity_ids.map(entityChip).join("")}</div>${claimReferences(step.claim_ids)}<button class="primary-button" data-action="guide-explore" data-id="${escape(step.question_id)}">Explore this thread ${icon("arrow")}</button></article>` : ""}<div class="guide-controls"><button class="quiet-button" data-action="guide-prev" ${guideIndex === 0 ? "disabled" : ""}>Previous</button><span>${guideIndex + 1} / ${steps.length}</span><button class="quiet-button" data-action="guide-next" ${guideIndex >= steps.length - 1 ? "disabled" : ""}>Next ${icon("arrow")}</button></div><p class="dialog-footnote">Changing scale changes the representation. Changing the scenario changes the intervention. Neither changes the underlying evidence.</p>`;
  if (!$<HTMLDialogElement>("guide-dialog").open) openDialog("guide-dialog");
}

function contextLine(context = captureContext(exploration)): string {
  return `${entityName(context.selected_entity_id)} · ${pretty(context.scenario_id)} · ${context.lens} / ${context.scale} · revision ${context.world_revision.slice(0, 8)}`;
}

function showAsk(prefill = "") {
  $("ask-dialog").innerHTML = `${dialogCloseButton()}<p class="eyebrow">GROW THE WORLD</p><h2 id="ask-title">What would you like to understand?</h2><p class="dialog-lead">Capture a question where you are. Export it for Codex to explain or extend this repository.</p><div class="context-tag">${icon("place")}<span>${escape(contextLine())}</span></div><label class="field-label" for="world-question">Your question</label><textarea id="world-question" rows="5" maxlength="10000" placeholder="Why does this happen here? What would change if…?">${escape(prefill)}</textarea><div class="ask-actions"><button class="primary-button" data-action="export-task">${icon("download")}Download Codex task</button><button class="quiet-button" data-action="export-context">Context JSON</button><button class="quiet-button" data-action="save-question">Save to notebook</button></div><p class="local-handoff-note"><span class="live-dot"></span><span><strong>Local handoff.</strong> No AI service is connected. Open the exported task in your repo with Codex, rebuild the world, then reload this page.</span></p><details class="next-loop"><summary>What should Codex do with it?</summary><ol><li>Read this world’s source, evidence and boundaries.</li><li>Answer from what exists, or propose a small, explicit extension.</li><li>Check sources; keep assumptions and unknowns visible.</li><li>Validate, rebuild, and show where the world changed.</li></ol></details>`;
  openDialog("ask-dialog");
  $<HTMLTextAreaElement>("world-question").focus();
}

function showJournal() {
  $("journal-dialog").innerHTML = `${dialogCloseButton()}<p class="eyebrow">YOUR EXPLORATION / LOCAL TO THIS BROWSER</p><h2 id="journal-title">The questions you leave behind.</h2><p class="dialog-lead">Your discoveries and notes are personal history. They do not become scientific evidence.</p>${unreadableSaved !== null ? `<section class="recovery-card"><h3>Saved data needs recovery</h3><p>The saved exploration could not be read and has been left untouched. New progress stays in this page’s memory until you export it or explicitly replace the saved data.</p><div><button class="inline-button" data-action="recover-download">Download original saved data</button><button class="quiet-button" data-action="recover-replace">Replace it with this exploration</button></div></section>` : ""}<div class="journal-summary"><span><strong>${exploration.discovered_entity_ids.length}</strong> of ${world.entities.length} entities explored</span><span><strong>${exploration.journal.length}</strong> notebook entries</span></div><div class="journal-tools"><button class="inline-button" data-action="export-exploration">${icon("download")}Export exploration</button><label class="inline-button import-label" for="import-exploration">${icon("upload")}Import exploration<input id="import-exploration" type="file" accept="application/json,.json"/></label><button class="quiet-button reset-button" data-action="reset-prompt">${icon("reset")}Start fresh</button></div><div id="reset-confirmation" class="reset-confirmation" hidden><p>Clear this browser’s discoveries, questions and notes? Export first if you want to keep them.</p><button class="danger-button" data-action="reset-confirm">Clear local exploration</button><button class="quiet-button" data-action="reset-cancel">Cancel</button></div><form id="note-form" class="note-form"><label class="field-label" for="notebook-note">A note from here</label><textarea id="notebook-note" rows="2" maxlength="10000" placeholder="What became clearer? What still doesn’t connect?"></textarea><button class="inline-button" type="submit">Save note ${icon("arrow")}</button></form><div class="journal-entries">${exploration.journal.length ? [...exploration.journal].reverse().map(entry => `<article class="journal-entry"><div class="journal-entry-meta"><span>${escape(entry.kind === "guided" ? "SEED QUESTION" : entry.kind.toUpperCase())}</span><time datetime="${escape(entry.created_at)}">${escape(new Date(entry.created_at).toLocaleDateString(undefined, { month: "short", day: "numeric" }))}</time></div><p>${escape(entry.text)}</p><small>${escape(contextLine(entry.context))}${entry.context.world_revision !== world.world.revision ? " · historical context" : ""}</small><div class="journal-entry-actions">${entry.question_id && world.questions.some(question => question.id === entry.question_id) ? `<button class="text-button" data-action="revisit-question" data-id="${escape(entry.question_id)}">Revisit ${icon("arrow")}</button>` : `<button class="text-button" data-action="export-entry" data-id="${escape(entry.id)}">Export for Codex ${icon("download")}</button>`}</div></article>`).join("") : `<div class="empty-journal">${icon("note")}<h3>There’s room for a first question.</h3><p>Follow a suggested thread or save your own question from any view.</p><button class="inline-button" data-action="journal-ask">Ask from here ${icon("arrow")}</button></div>`}</div>`;
  if (!$<HTMLDialogElement>("journal-dialog").open) openDialog("journal-dialog");
}

function showBoundaries() {
  const scenario = activeScenario();
  $("boundaries-dialog").innerHTML = `${dialogCloseButton()}<p class="eyebrow">WORLD CONTRACT</p><h2 id="boundaries-title">A useful model has edges.</h2><p class="dialog-lead">This is a growing educational model. Its boundaries are part of what you are learning.</p><div class="boundary-columns"><section><h3>What this world supports</h3><ul>${world.world.supports.map(item => `<li>${escape(item)}</li>`).join("")}</ul></section><section><h3>Outside this model</h3><ul>${world.world.excludes.map(item => `<li>${escape(item)}</li>`).join("")}</ul></section></div><section class="boundary-fog"><h3>Three different kinds of fog</h3><dl><div><dt><i class="fog-dot unexplored"></i>Unexplored by you</dt><dd>An existing object you have not selected. Discovering it changes only your personal progress.</dd></div><div><dt><i class="fog-dot unmodeled"></i>Not modeled here</dt><dd>A gap in this repository. An answer may be known, but the world has not materialized that branch.</dd></div><div><dt><i class="fog-dot unresolved"></i>Scientifically unresolved</dt><dd>A scoped research question without a settled explanation. Adding an animation does not resolve it.</dd></div></dl></section><h3>Current scenario</h3><p><strong>${escape(scenario.label)}</strong> — ${escape(scenario.summary)}</p><ul class="assumption-list">${scenario.assumptions.map(item => `<li>${escape(item)}</li>`).join("")}</ul><details class="boundary-gap-list"><summary>Frontiers in this seed world <span>${world.gaps.length}</span></summary>${world.gaps.map(gap => `<article><span class="tiny-label">${gap.kind === "unmodeled" ? "NOT MODELED" : "SCIENTIFICALLY UNRESOLVED"}</span><h4>${escape(gap.title)}</h4><p>${escape(gap.description)}</p><p class="small-body">Next step: ${escape(gap.next_step)}</p>${claimReferences(gap.claim_ids)}</article>`).join("")}</details><p class="revision-record">World <code>${escape(world.world.id)}</code> · schema ${escape(world.schema_version)}<br/>Revision <code>${escape(world.world.revision)}</code><br/>${world.entities.length} entities · ${world.mechanisms.length} mechanisms · ${world.claims.length} claims · ${world.sources.length} sources</p>`;
  openDialog("boundaries-dialog");
}

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = filename;
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportTask(question: string, context: QuestionContext, format: "markdown" | "json") {
  const prefix = `bio-os-${world.world.id}-question`;
  if (format === "markdown") download(`${prefix}.md`, questionMarkdown(question, context, world), "text/markdown;charset=utf-8");
  else download(`${prefix}.json`, JSON.stringify(questionPacket(question, context, world), null, 2) + "\n", "application/json");
}

function questionInput(): string | null {
  const input = $<HTMLTextAreaElement>("world-question");
  const question = input.value.trim();
  if (!question) { input.setCustomValidity("Write a question first."); input.reportValidity(); input.focus(); return null; }
  input.setCustomValidity("");
  return question;
}

function handleAction(button: HTMLElement) {
  const { action, id, step, day } = button.dataset;
  if (button instanceof HTMLButtonElement && button.disabled) return;
  switch (action) {
    case "read": showReading(); break;
    case "explorer": showExplorer(); break;
    case "learn-retry": location.reload(); break;
    case "learn-next": applyLearning(moveRoute(learning, 1, world)); break;
    case "learn-prev": applyLearning(moveRoute(learning, -1, world)); break;
    case "learn-jump": if (id && curriculum.routes[learning.route]!.encounters.includes(id)) applyLearning(focusEncounter(learning, id, world)); break;
    case "learn-return": applyLearning(returnFrom(learning)); break;
    case "learn-route": {
      const route = id && curriculum.routes[id];
      if (route) { try { applyLearning(branch(learning, route.encounters[0]!, world, route.id)); } catch (error) { notify(String(error)); } }
      break;
    }
    case "learn-branch": {
      const link = curriculum.relationships.filter(x => x.from === learning.encounter)[Number(id)];
      if (link) { try { applyLearning(branch(learning, link.to, world, link.route)); } catch (error) { notify(String(error)); } }
      break;
    }
    case "inspect-organ": {
      const zoomed = button.closest(".organ-scene")!.classList.toggle("is-zoomed");
      button.setAttribute("aria-pressed", String(zoomed));
      button.textContent = zoomed ? "Show route" : "Enlarge";
      break;
    }
    case "retry-mesh": renderReading(); $("chapter-title").focus(); break;
    case "signal-input": {
      if (id !== "exposure" && id !== "receptor" && id !== "glucose") break;
      try {
        const value = button.dataset.value!;
        const next = chooseInput(learning, world, id, value);
        applyLearning(setSignalStation(next, world, id === "glucose" ? 2 : 0), false);
        document.querySelector<HTMLElement>(`[data-action="signal-input"][data-id="${id}"][data-value="${value}"]`)?.focus({ preventScroll: true });
      } catch (error) { notify(String(error)); }
      break;
    }
    case "learn-station": {
      applyLearning(setSignalStation(learning, world, Number(button.dataset.value)), false);
      document.querySelector<HTMLElement>(button.matches("g") ? 'g[data-cell-stage].is-current' : '.learning-controls .experiment-button')?.focus({ preventScroll: true });
      break;
    }
    case "visit-stop":
    case "learn-stop": {
      const index = Number(button.dataset.value);
      const step = activeScenario().steps[index];
      if (step) {
        const detour = action === "visit-stop";
        let target = learning;
        if (detour) {
          try { target = branch(learning, "origin", world, "signal"); }
          catch (error) { notify(String(error)); break; }
        }
        applyLearning({ ...target, view: { ...target.view, step_index: index, selected_entity_id: index === 2 ? "beta_cell" : index === 1 ? "blood" : step.entity_ids[0]!, selected_mechanism_id: step.mechanism_ids[0] ?? null } }, detour);
        document.querySelector<HTMLElement>(button.hasAttribute("data-route-stop") ? '[data-route-stop].is-current' : '.learning-controls .experiment-button')?.focus({ preventScroll: true });
      }
      break;
    }
    case "learn-case": if (id) {
      applyLearning(changeCase(learning, id, world), false);
      document.querySelector<HTMLElement>(`[data-action="learn-case"][data-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
      break;
    }
    case "chapter-sources": showChapterSources(); break;
    case "entity": if (id) { button.closest<HTMLDialogElement>("#guide-dialog")?.close(); selectEntity(id); showSelection(button); } break;
    case "mechanism": if (id) { selectMechanism(id); showSelection(button); } break;
    case "scenario": if (id) setScenario(id); break;
    case "lens": if (id && ["place", "mechanism", "time"].includes(id)) { exploration.view.lens = id as Lens; save(); render(); } break;
    case "scale": if (id && ["body", "organ", "cell", "molecule"].includes(id)) { exploration.view.scale = id as Scale; save(); render(); } break;
    case "trace": exploration.view.lens = "mechanism"; exploration.view.scale = "molecule"; save(); render(); break;
    case "step": { const index = Number(step); const event = activeScenario().steps[index]; if (event) { exploration.view.step_index = index; exploration.view.selected_mechanism_id = event.mechanism_ids[0] ?? null; const entityId = event.entity_ids[0]; if (entityId && entityById.has(entityId)) { exploration.view.selected_entity_id = entityId; discover(entityId); } save(); render(); } break; }
    case "day": exploration.view.day = Number(day); save(); if ($("time-range")) $<HTMLInputElement>("time-range").value = String(exploration.view.day); updateChart(); break;
    case "question": if (id) activateQuestion(id); break;
    case "close-answer": learning.questionId = null; save(); renderQuestions(); updateMode(); break;
    case "all-questions": allQuestions = !allQuestions; renderQuestions(); break;
    case "guide": showGuide(); break;
    case "guide-step": guideIndex = Number(step); showGuide(); break;
    case "guide-prev": guideIndex = Math.max(0, guideIndex - 1); showGuide(); break;
    case "guide-next": guideIndex += 1; showGuide(); break;
    case "guide-explore": $<HTMLDialogElement>("guide-dialog").close(); if (id) activateQuestion(id); break;
    case "journal": showJournal(); break;
    case "ask": button.closest<HTMLDialogElement>("#inspector")?.close(); showAsk(); break;
    case "journal-ask": $<HTMLDialogElement>("journal-dialog").close(); showAsk(); break;
    case "ask-gap": { button.closest<HTMLDialogElement>("#inspector")?.close(); const gap = world.gaps.find(item => item.id === id); showAsk(gap ? `Help me explore: ${gap.title}\n\n${gap.next_step}` : ""); break; }
    case "ask-followup": { const question = world.questions.find(item => item.id === id); showAsk(question ? `Following “${question.text}”, I want to understand…` : ""); break; }
    case "boundaries": showBoundaries(); break;
    case "inspect-selection": showSelection(button); break;
    case "close-dialog": button.closest("dialog")?.close(); break;
    case "export-task": case "export-context": case "save-question": {
      const question = questionInput(); if (!question) break;
      const duplicate = exploration.journal.some(entry => entry.kind === "question" && entry.text === question && JSON.stringify(entry.context) === JSON.stringify(captureContext(exploration)));
      const added = duplicate || journalEntry("question", question);
      if (action === "save-question") { if (added) notify(saveAvailable ? "Question saved in your notebook with its world context." : "Question added for this page. Export the notebook to keep it; browser saving is unavailable."); }
      else { exportTask(question, captureContext(exploration), action === "export-task" ? "markdown" : "json"); notify("Question exported with its world context. Open it with Codex in the repository."); }
      updateJournalCount(); break;
    }
    case "export-exploration": download(`bio-os-${world.world.id}-exploration.json`, JSON.stringify(exploration, null, 2) + "\n", "application/json"); notify("Exploration exported. It includes personal progress, notes and historical contexts."); break;
    case "export-entry": { const entry = exploration.journal.find(item => item.id === id); if (entry) exportTask(entry.text, entry.context, "markdown"); break; }
    case "revisit-question": $<HTMLDialogElement>("journal-dialog").close(); if (id) activateQuestion(id); break;
    case "reset-prompt": $("reset-confirmation").hidden = false; $("reset-confirmation").scrollIntoView({ block: "nearest" }); break;
    case "reset-cancel": $("reset-confirmation").hidden = true; break;
    case "reset-confirm": unreadableSaved = null; exploration = newExploration(world); learning = newSession(world, exploration.view); learning.questionId = null; save(); renderReading(); render(); updateMode(); showJournal(); notify("Local exploration cleared. The world definition and evidence are unchanged."); break;
    case "recover-download": if (unreadableSaved !== null) download(`bio-os-${world.world.id}-saved-data-recovery.json`, unreadableSaved, "application/json"); break;
    case "recover-replace": { const original = unreadableSaved; unreadableSaved = null; save(); if (!saveAvailable) unreadableSaved = original; showJournal(); render(); notify(saveAvailable ? "The current exploration now replaces the previously unreadable saved data." : "The replacement could not be saved. The original recovery download is still available."); break; }
  }
}

function bindEvents() {
  document.addEventListener("toggle", event => {
    const target = event.target;
    if (!(target instanceof HTMLDetailsElement) || !target.isConnected || !target.dataset.disclosure) return;
    const id = target.dataset.disclosure;
    learning.disclosures = learning.disclosures.filter(x => x !== id);
    if (target.open) learning.disclosures.push(id);
    save();
  }, true);
  $("inspector").addEventListener("close", () => {
    if (!document.querySelector("dialog[open]")) (selectionTrigger?.isConnected ? selectionTrigger : $("selection-button")).focus();
    selectionTrigger = null;
  });
  document.addEventListener("click", event => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLElement>("[data-action]");
    if (button) handleAction(button);
  });
  document.addEventListener("keydown", event => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const svgAction = target.closest<SVGElement>('svg [data-action]');
    if (svgAction && ["Enter", " "].includes(event.key)) { event.preventDefault(); handleAction(svgAction as unknown as HTMLElement); }
    if (target.matches('[role="tab"]') && ["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const tabs = ["place", "mechanism", "time"] as Lens[];
      const current = tabs.indexOf(exploration.view.lens);
      const index = event.key === "Home" ? 0 : event.key === "End" ? 2 : (current + (event.key === "ArrowRight" ? 1 : -1) + 3) % 3;
      exploration.view.lens = tabs[index]!; save(); render(); $(`tab-${exploration.view.lens}`).focus();
    }
  });
  document.addEventListener("input", event => {
    const input = event.target;
    if (input instanceof HTMLInputElement && input.id === "learn-day") updateLearningTime(input.valueAsNumber);
    if (input instanceof HTMLInputElement && input.id === "time-range") {
      exploration.view.day = Number(input.value); updateChart(); save();
    }
    if (input instanceof HTMLTextAreaElement && input.id === "world-question") input.setCustomValidity("");
    if (input instanceof HTMLInputElement && input.id === "entity-search") renderNavigator();
  });
  document.addEventListener("submit", event => {
    if (!(event.target instanceof HTMLFormElement) || event.target.id !== "note-form") return;
    event.preventDefault();
    const input = $<HTMLTextAreaElement>("notebook-note");
    if (!input.value.trim()) { input.focus(); return; }
    if (journalEntry("note", input.value.trim())) {
      showJournal(); render(); notify(saveAvailable ? "Note saved with the current world context." : "Note added for this page. Export the notebook to keep it; browser saving is unavailable.");
    }
  });
  document.addEventListener("change", async event => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.id !== "import-exploration") return;
    const file = input.files?.[0]; if (!file) return;
    try {
      if (file.size > 32 * 1024 * 1024) throw new Error("Exploration files must be smaller than 32 MB.");
      const parsed: unknown = JSON.parse(await file.text());
      const result = importExploration(parsed, world);
      exploration = result.exploration; learning = newSession(world, exploration.view); learning.questionId = null; unreadableSaved = null; save(); renderReading(); render(); updateMode(); showJournal();
      notify(result.revisionChanged ? `Exploration imported from an older or different revision. Current references reconciled; historical notebook contexts preserved${result.removedReferences ? ` (${result.removedReferences} missing references removed)` : ""}.` : "Exploration imported. This replaces only your local learner state.");
    } catch (error) { notify(`Import not applied: ${error instanceof Error ? error.message : "invalid exploration file"}`); }
    input.value = "";
  });
  document.querySelectorAll("dialog").forEach(dialog => {
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  });
}

async function start() {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}worlds/glp1.json`);
    if (!response.ok) throw new Error(`The world bundle could not be loaded (HTTP ${response.status}).`);
    world = await response.json() as WorldBundle;
    if (world.schema_version !== "1" || !world.world?.revision || !Array.isArray(world.entities) || !world.scenarios?.length) throw new Error("This world bundle has an unsupported format.");
    entityById = new Map(world.entities.map(entity => [entity.id, entity]));
    mechanismById = new Map(world.mechanisms.map(mechanism => [mechanism.id, mechanism]));
    claimById = new Map(world.claims.map(claim => [claim.id, claim]));
    exploration = newExploration(world);
    let message: string | null = null;
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(storageKey());
      if (saved) {
        const result = importExploration(JSON.parse(saved), world);
        exploration = result.exploration;
        if (result.revisionChanged) message = "The world has grown. Your exploration was reconciled with this revision; notebook history keeps its original context.";
      }
    } catch {
      unreadableSaved = saved;
      message = saved !== null ? "Saved exploration could not be read and was left untouched. Open the notebook to recover it; new progress is currently kept in memory." : "This browser could not read saved progress. Use notebook exports to keep your exploration.";
    }
    learning = newSession(world, exploration.view);
    let samePage = false;
    try {
      const savedRoute = sessionStorage.getItem(learningStorageKey());
      if (savedRoute) {
        const saved = JSON.parse(savedRoute);
        learning = restoreSession(saved.session ?? saved, world);
        samePage = saved.path === location.pathname;
      }
    } catch (error) { message = `${error instanceof Error ? error.message : "Saved route is unreadable."} Your notebook is preserved.`; }
    // Legacy explainer links enter the same encounters, with a return to the
    // prior session. An explainer reload resumes its existing detour.
    const entry = document.body.dataset.learningEntry;
    if (entry && !samePage) {
      try {
        learning = branch(learning, location.hash === "#persistence" ? "persistence" : "relay", world,
          location.hash === "#persistence" ? "duration" : learning.route);
      } catch (error) { message = error instanceof Error ? error.message : "Return before opening another detour."; }
    }
    exploration.view = learning.view;
    shell(); bindEvents(); render(); save();
    const entryId = new URLSearchParams(location.hash.slice(1)).get("entry");
    if (entryId || location.hash === "#notebook") {
      showJournal();
      if (entryId) {
        const index = [...exploration.journal].reverse().findIndex(item => item.id === entryId);
        const row = $("journal-dialog").querySelectorAll<HTMLElement>(".journal-entry")[index];
        if (row) {
          row.tabIndex = -1;
          row.focus();
          row.scrollIntoView({ block: "center" });
        } else {
          const missing = document.createElement("p");
          missing.textContent = "This entry is no longer available in the notebook.";
          $("journal-title").after(missing);
        }
      }
    }
    if (message) notify(message);
  } catch (error) {
    app.setAttribute("aria-busy", "false");
    app.innerHTML = `<div class="boot-screen error-screen"><div class="brand-mark" aria-hidden="true">b<span>·</span></div><p class="eyebrow">WORLD NOT READY</p><h1>The local world could not open.</h1><p>${escape(error instanceof Error ? error.message : String(error))}</p><p>Run <code>uv run bio-os build</code> from the repository root, then rebuild or restart the web app. Use the included preview server instead of opening the HTML file directly.</p><button class="primary-button" id="retry-world">Try again</button></div>`;
    $("retry-world").addEventListener("click", () => location.reload());
  }
}

void start();
