import type { AtlasBundle } from "../generated/atlas";
import type { Lens, WorldBundle } from "../generated/world";
import { catalog, changeSample, isRecord, type Frame, type Focus, type Surface, type TransportKey } from "./catalog.ts";
import { mountBody, orbit } from "./body.ts";
import { type Structures } from "./drawing.ts";
import {
  annotate,
  blank,
  maxBytes,
  mergeVisits,
  readJournal,
  reconcile,
  record,
  review,
  storageKey,
  type Journal,
} from "./journal.ts";
import { directory, filmList, openFilm } from "./journey.ts";
import { packet } from "./questions.ts";
import {
  aboutSheet,
  askSheet,
  comparison,
  connectionSheet,
  previewPacket,
  confirmImport,
  entitySheet,
  evidenceSheet,
  journalSheet,
  matches,
  noteSheet,
  pathSheet,
  reviewSheet,
  scaleSheet,
  seedNotes,
} from "./sheets.ts";
import { download, e } from "./ui.ts";
import { picture, renderWorld, scene, titleOf, type WorldView } from "./views.ts";

const app = document.querySelector<HTMLElement>("#atlas")!;
const dialog = document.querySelector<HTMLDialogElement>("#sheet")!;
const notice = document.querySelector<HTMLElement>("#notice")!;
const picker = document.querySelector<HTMLInputElement>("#import")!;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const outputName = "bio-os-atlas-exploration.json";

async function local<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) throw new Error("Couldn’t open " + path + ". Rebuild the local preview.");
  return response.json();
}

let toastTimer = 0;
function tell(message: string) {
  notice.textContent = message;
  notice.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    notice.hidden = true;
  }, 4900);
}
function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "The view could not be opened.";
}

async function start() {
  if (location.hash === "#persistence") {
    location.replace("/glp1/#persistence");
    return;
  }
  const [atlas, seed, structures, available, editions] = await Promise.all([
    local<AtlasBundle>("/worlds/atlas.json"),
    local<WorldBundle>("/worlds/glp1.json"),
    local<Structures>("/anatomy/structures.json"),
    local<unknown>("/films/index.json").catch(() => ({})),
    local<unknown>("/editions/index.json").catch(() => []),
  ]);
  const c = catalog(atlas, seed);
  const films = filmList(c, available);
  let original: string | null = null;
  let lastStored: string | null = null;
  let candidate: ReturnType<typeof reconcile> | null = null;
  let storageNotice = "";
  let journal = blank(c);
  try {
    original = localStorage.getItem(storageKey);
    lastStored = original;
    if (original !== null) journal = readJournal(c, original);
    original = null;
  } catch (error) {
    storageNotice = errorMessage(error) + " Changes will stay in this tab. Export to keep them.";
    if (original !== null) {
      try {
        candidate = reconcile(c, original);
      } catch {
        /* Preserve unreconcilable bytes. */
      }
    }
    tell(storageNotice);
  }
  const view: WorldView = {
    c,
    journal,
    structures,
    films,
    editions: Array.isArray(editions) ? editions : [],
    frame: c.initial(),
    quiet: reduced.matches,
    expanded: false,
    trail: [],
  };
  let pendingImport: Journal | null = null;
  let detach: (() => void) | undefined;
  let unloadFilm: (() => void) | undefined;
  let tick = 0;
  let inMemory = !!storageNotice;

  function persist() {
    if (inMemory) return;
    try {
      const raw = JSON.stringify(view.journal);
      if (new TextEncoder().encode(raw).length > maxBytes) throw new Error("Maximum notebook size reached.");
      if (localStorage.getItem(storageKey) !== lastStored) {
        inMemory = true;
        storageNotice = "Another tab updated the notebook. Export this tab before refreshing to load the newer copy.";
        tell(storageNotice);
        return;
      }
      localStorage.setItem(storageKey, raw);
      lastStored = raw;
    } catch {
      storageNotice = "Browser storage is unavailable or full. Export this notebook to keep your changes.";
      inMemory = true;
      tell(storageNotice);
    }
  }

  function store(replace: boolean) {
    const { frame, trail } = view;
    const state = { kind: "bio-os-atlas-view", revision: atlas.revision, frame, trail };
    const url = c.url(frame.focus);
    if (replace) history.replaceState(state, "", url);
    else history.pushState(state, "", url);
  }
  function restore() {
    const saved: unknown = history.state;
    view.trail = [];
    try {
      if (isRecord(saved) && saved.kind === "bio-os-atlas-view" && saved.revision === atlas.revision) {
        view.frame = c.parseFrame(saved.frame);
        if (c.url(view.frame.focus) !== location.hash) throw new Error("The saved view and URL disagree.");
        view.trail = Array.isArray(saved.trail) ? saved.trail.slice(-24).map(c.parseFrame) : [];
      } else {
        view.frame = c.initial(location.hash);
        if (isRecord(saved) && saved.kind === "bio-os-atlas-view")
          tell("Atlas updated. Reopened the subject with current examples.");
      }
    } catch (error) {
      view.frame = c.initial();
      tell(errorMessage(error));
    }
    store(true);
  }

  function stop() {
    if (tick) window.clearInterval(tick);
    tick = 0;
  }
  function clearPlayer() {
    unloadFilm?.();
    unloadFilm = undefined;
  }
  function close() {
    clearPlayer();
    dialog.close();
    dialog.replaceChildren();
    dialog.className = "";
    pendingImport = null;
  }
  function show(html: string) {
    stop();
    clearPlayer();
    dialog.className = "sheet";
    dialog.innerHTML = html;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector<HTMLElement>("[autofocus],#sheet-title")?.focus({ preventScroll: true });
    dialog.querySelector<HTMLElement>("[autofocus]")?.focus({ preventScroll: true });
  }

  function draw(reset = false) {
    const selected = document.activeElement;
    const focused = selected instanceof HTMLElement || selected instanceof SVGElement ? selected.dataset : {};
    const position = app.querySelector(".rail")?.scrollTop ?? 0;
    const notesOpen = app.querySelector<HTMLDetailsElement>(".left-here")?.open;
    detach?.();
    detach = undefined;
    document.body.classList.toggle("quiet", view.quiet);
    document.body.classList.toggle("expanded", view.expanded);
    document.title = titleOf(c, view.frame.focus) + " · Bio OS";
    app.innerHTML = renderWorld(view);
    const model = app.querySelector<HTMLElement>(".body-model");
    if (model)
      detach = mountBody(
        model,
        view.frame.camera,
        (camera) => {
          view.frame = { ...view.frame, camera };
          store(true);
          if (view.frame.focus.kind === "question") {
            record(view.journal, view.frame);
            persist();
          }
        },
        (id) => navigate(c.landmark(id)),
      );
    const rail = app.querySelector<HTMLElement>(".rail");
    if (rail && !reset) {
      const notes = rail.querySelector<HTMLDetailsElement>(".left-here");
      if (notes && notesOpen) notes.open = true;
      rail.scrollTop = position;
    }
    if (reset) {
      window.scrollTo({ top: 0, behavior: "instant" });
      app.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
    } else if (!dialog.open) {
      const key = focused.go ? "go" : focused.input ? "input" : "";
      if (key)
        app.querySelector<HTMLElement>(`[data-${key}="${CSS.escape(focused[key]!)}"]`)?.focus({ preventScroll: true });
    }
  }

  function visit(frame: Frame, mode: "push" | "replace" | "restore" = "push", reset = mode !== "replace") {
    if (mode === "push") {
      stop();
      close();
      view.trail = [...view.trail.slice(-23), view.frame];
    }
    view.frame = frame;
    if (mode !== "restore") store(mode === "replace");
    if (frame.focus.kind === "question") {
      record(view.journal, frame);
      persist();
    }
    draw(reset);
  }
  function navigate(focus: Focus, lens: Lens = "mechanism") {
    const current = view.frame;
    const same = c.url(focus) === c.url(current.focus);
    if (same && current.lens === lens) {
      close();
      return;
    }
    visit(c.move(current, focus, lens), "push", true);
  }
  function saveView() {
    store(true);
    record(view.journal, view.frame);
    persist();
  }
  function setting(value: Partial<Frame["settings"]>, dragging = false) {
    const frame = view.frame;
    const next = c.parseFrame({ ...frame, settings: { ...frame.settings, ...value } });
    // Keep the native range input mounted through the whole pointer drag.
    const plate = app.querySelector<HTMLElement>(".viewport.illustration");
    if (
      plate &&
      next.focus.kind === "question" &&
      (value.day !== undefined ||
        value.rotation !== undefined ||
        (value.read !== undefined && value.codon === undefined))
    ) {
      view.frame = next;
      if (!dragging) saveView();
      const diagram = picture(scene(view, next.focus));
      plate.innerHTML = diagram.html;
      const live = app.querySelector(".stage .sr");
      if (live) live.textContent = diagram.status ?? "";
      if (value.day !== undefined) {
        const label = app.querySelector(".scrub span");
        if (label) label.textContent = "Day " + value.day;
      }
      if (value.rotation !== undefined) {
        const angle = app.querySelector(".rotation output");
        if (angle) angle.textContent = value.rotation + "°";
      }
      for (const input of app.querySelectorAll<HTMLInputElement>(".experiment [data-input]")) {
        const name = input.dataset.input as "day" | "read" | "rotation";
        input.value = String(next.settings[name]);
      }
      return;
    }
    visit(next, "replace");
  }
  function playback() {
    stop();
    setting({ read: 0 });
    tick = window.setInterval(() => {
      const { settings, focus } = view.frame;
      const last = atlas.translations.find((t) => t.codon === settings.codon)!.stop_index;
      if (focus.kind !== "question" || settings.read >= last || dialog.open) return stop();
      const { q, step } = c.current(focus);
      if (q.scene !== "codon" && step.illustration?.investigation !== "codon") return stop();
      setting({ read: settings.read + 1 });
      if (settings.read + 1 === last) stop();
    }, 650);
  }
  const visitFor = (id: string) => {
    const visit = view.journal.visits.find((v) => v.view.focus.id === id);
    if (!visit) throw new Error("Open this question to save it first.");
    return visit;
  };
  const notes = () => show(journalSheet(view, storageNotice, original !== null, candidate?.previous));

  function act(action: string) {
    const [op, arg = "", val = "", option = ""] = action.split(":");
    const { frame, journal } = view;
    const { focus, settings } = frame;
    stop();
    switch (op) {
      case "back":
        if (view.trail.length) history.back();
        break;
      case "trail":
        show(pathSheet(view));
        break;
      case "trail-view":
        visit(view.trail[+arg]!);
        break;
      case "compare":
        show(comparison(view, arg, val));
        dialog.classList.add("wide");
        break;
      case "follow": {
        const link = c.question(arg).nearby.find((n) => n.target === val)!;
        const source = focus.id === arg ? frame : (journal.visits.find((v) => v.view.focus.id === arg)?.view ?? frame);
        visit(c.move(source, c.study(val, link.step)));
        break;
      }
      case "close":
        close();
        break;
      case "surface":
        navigate(c.destination(arg as Surface, focus));
        break;
      case "land":
        navigate(c.landmark(arg));
        break;
      case "q":
        navigate(c.study(arg, val || undefined));
        break;
      case "step":
        if (focus.kind === "question") navigate(c.study(focus.id, arg), frame.lens);
        break;
      case "lens":
        navigate(focus, arg as Lens);
        break;
      case "scales":
        show(scaleSheet(view));
        break;
      case "orbit":
        visit({ ...frame, camera: orbit(frame.camera, arg) }, "replace");
        break;
      case "expand":
        view.expanded = !view.expanded;
        draw();
        break;
      case "motion":
        view.quiet = !view.quiet;
        draw();
        break;
      case "about":
        show(aboutSheet(view));
        break;
      case "age":
      case "pair":
      case "scar":
      case "route":
        setting({ [op]: arg });
        break;
      case "sample":
        setting({ transport: changeSample(c, frame, arg as TransportKey, Number(val)) });
        break;
      case "signal": {
        const old = c.signal(settings.signal);
        const choice = { ...old, [arg]: val };
        const example = c.cases.find(
          (s) => s.exposure === choice.exposure && s.receptor === choice.receptor && s.glucose === choice.glucose,
        );
        if (example) setting({ signal: example.id });
        break;
      }
      case "day":
        setting({ day: Number(arg) });
        break;
      case "codon": {
        const example = atlas.translations.find((t) => t.codon === arg)!;
        setting({ codon: arg, read: view.quiet ? example.stop_index : 0 });
        if (!view.quiet) playback();
        break;
      }
      case "replay":
        playback();
        break;
      case "journeys":
        show(directory(view));
        break;
      case "film":
        clearPlayer();
        unloadFilm = openFilm(view, dialog, arg, +val, option === "cinema");
        break;
      case "detour": {
        const scrub = dialog.querySelector("iframe")?.contentDocument?.querySelector<HTMLInputElement>("#scrub");
        if (scrub) view.pausedFilm = { key: option, seconds: scrub.valueAsNumber, subject: arg };
        navigate(c.study(arg, val));
        break;
      }
      case "entity":
        show(entitySheet(view, arg));
        break;
      case "claim":
        show(evidenceSheet(view, false, arg));
        break;
      case "evidence":
      case "limit":
        show(evidenceSheet(view, op === "limit"));
        break;
      case "ask":
        show(askSheet(view));
        break;
      case "note":
        show(noteSheet(view));
        break;
      case "connections":
        view.connections = !view.connections;
        draw();
        break;
      case "overview":
        show(connectionSheet(view, Number(arg)));
        dialog.classList.add("wide");
        break;
      case "seed-notes":
        show(seedNotes(c));
        break;
      case "notes":
        notes();
        break;
      case "entry":
      case "reask": {
        const entry = journal.entries[+arg]!;
        visit(entry.view);
        if (op === "reask") show(askSheet(view, entry.text));
        break;
      }
      case "visit":
        visit(visitFor(arg).view);
        break;
      case "review":
      case "reveal":
        show(reviewSheet(view, arg, op === "reveal", visitFor(arg).view));
        break;
      case "grade": {
        review(visitFor(val), arg === "remember");
        persist();
        draw();
        notes();
        break;
      }
      case "unschedule": {
        const v = visitFor(arg);
        v.paused = !v.paused;
        persist();
        draw();
        notes();
        break;
      }
      case "save":
      case "familiar": {
        const current = visitFor(focus.id);
        const key = op === "save" ? "saved" : "familiar";
        current[key] = !current[key];
        persist();
        draw();
        tell(
          current[key]
            ? op === "save"
              ? "Saved for recall."
              : "Marked familiar. Related suggestions can use this."
            : op === "save"
              ? "Removed from saved questions."
              : "Familiar mark removed.",
        );
        break;
      }
      case "preview":
      case "handoff": {
        const field = dialog.querySelector<HTMLTextAreaElement>("#query")!;
        if (!field.value.trim()) {
          field.focus();
          field.setCustomValidity("Enter your question.");
          field.reportValidity();
          break;
        }
        const include = dialog.querySelector<HTMLInputElement>("#interests")!.checked;
        if (op === "preview") {
          const section = dialog.querySelector<HTMLElement>("#packet")!;
          section.hidden = false;
          dialog.querySelector("#payload")!.innerHTML = previewPacket(view, field.value, include);
          dialog.querySelector<HTMLInputElement>("#interests")!.focus();
          section.scrollIntoView({ block: "nearest" });
          break;
        }
        download(
          "bio-os-atlas-question.json",
          JSON.stringify(packet(c, journal, frame, field.value, include), null, 2),
        );
        break;
      }
      case "download":
        download(outputName, JSON.stringify(journal));
        break;
      case "original":
        if (original !== null) download("bio-os-previous-exploration.json", original);
        break;
      case "reconcile": {
        if (!candidate || !original) break;
        const combined = mergeVisits(candidate.journal, view.journal);
        const data = JSON.stringify(combined);
        if (new TextEncoder().encode(data).length > maxBytes) {
          storageNotice = "Combined notebook is too large. Export both copies.";
          notes();
          break;
        }
        try {
          if (localStorage.getItem(storageKey) !== original) throw new Error("Notebook changed");
          localStorage.setItem(storageKey + ":previous:" + candidate.previous, original);
          localStorage.setItem(storageKey, data);
        } catch {
          storageNotice = "Could not preserve both copies. Export this tab before reloading.";
          notes();
          break;
        }
        lastStored = data;
        view.journal = combined;
        original = null;
        candidate = null;
        inMemory = false;
        storageNotice = "Reopened current views. A backup of the earlier revision stays on this device.";
        draw();
        notes();
        break;
      }
      case "import":
        picker.value = "";
        picker.click();
        break;
      case "confirm": {
        if (!pendingImport) break;
        view.journal = pendingImport;
        inMemory = false;
        original = null;
        candidate = null;
        storageNotice = "";
        persist();
        if (view.frame.focus.kind === "question") {
          record(view.journal, view.frame);
          persist();
        }
        draw();
        notes();
        break;
      }
    }
  }

  function handle(action: string) {
    try {
      act(action);
    } catch (error) {
      tell(errorMessage(error));
    }
  }
  document.addEventListener("click", (ev) => {
    const target = ev.target;
    if (!(target instanceof Element)) return;
    const action = target.closest<HTMLElement>("[data-go]")?.dataset.go;
    if (action) {
      ev.preventDefault();
      handle(action);
    } else if (target.closest(".skip")) {
      ev.preventDefault();
      const main = app.querySelector("main")!;
      main.tabIndex = -1;
      main.focus();
    }
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.defaultPrevented || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.target instanceof SVGElement && (ev.key === "Enter" || ev.key === " ")) {
      const action = ev.target.closest<SVGElement>("[data-go]")?.dataset.go;
      if (action) {
        ev.preventDefault();
        handle(action);
      }
    }
    if (dialog.open) return;
    if (ev.key === "/") {
      ev.preventDefault();
      handle("ask");
    }
    if (ev.key === "Escape" && view.expanded) handle("expand");
  });
  dialog.addEventListener("cancel", (ev) => {
    ev.preventDefault();
    close();
  });
  dialog.addEventListener("click", (ev) => {
    if (ev.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (ev.clientX < b.left || ev.clientX > b.right || ev.clientY < b.top || ev.clientY > b.bottom) close();
  });
  dialog.addEventListener("input", (ev) => {
    if (ev.target instanceof HTMLInputElement && ev.target.id === "interests") {
      const query = dialog.querySelector<HTMLTextAreaElement>("#query")!;
      dialog.querySelector("#payload")!.innerHTML = previewPacket(view, query.value, ev.target.checked);
    }
    if (ev.target instanceof HTMLTextAreaElement && ev.target.id === "query") {
      ev.target.setCustomValidity("");
      dialog.querySelector<HTMLElement>("#packet")!.hidden = true;
      dialog.querySelector("#matches")!.innerHTML = matches(view, ev.target.value);
    }
  });
  dialog.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const form = ev.target as HTMLFormElement;
    const field = form.querySelector("textarea")!;
    try {
      annotate(view.journal, view.frame, field.value, form.id === "note-form" ? "note" : "question");
      persist();
      close();
      draw();
      tell(
        inMemory ? "Saved for this tab. Export your notebook to keep it." : "Saved with this view in your notebook.",
      );
    } catch (error) {
      field.setCustomValidity(errorMessage(error));
      field.reportValidity();
      field.oninput = () => field.setCustomValidity("");
    }
  });
  picker.addEventListener("change", async () => {
    const file = picker.files?.[0];
    if (!file) return;
    try {
      if (file.size > maxBytes) throw new Error("Notebook exceeds 3 MB.");
      const raw = await file.text();
      let previous = "";
      try {
        pendingImport = readJournal(c, raw);
      } catch (error) {
        try {
          const revised = reconcile(c, raw);
          previous = revised.previous;
          pendingImport = revised.journal;
        } catch {
          throw error;
        }
      }
      show(confirmImport(pendingImport.entries.length, pendingImport.visits.length, previous));
    } catch (error) {
      const status = document.createElement("p");
      status.className = "limit";
      status.setAttribute("role", "alert");
      status.textContent = errorMessage(error);
      dialog.querySelector(".sheet-body")?.prepend(status);
      dialog.scrollTop = 0;
    }
  });
  app.addEventListener("input", (ev) => {
    const el = ev.target;
    if (!(el instanceof HTMLInputElement) || !el.dataset.input) return;
    stop();
    if (el.dataset.input === "day" || el.dataset.input === "read" || el.dataset.input === "rotation")
      setting({ [el.dataset.input]: el.valueAsNumber }, true);
  });
  app.addEventListener("change", (ev) => {
    if (ev.target instanceof HTMLInputElement && ev.target.dataset.input) saveView();
  });
  window.addEventListener("popstate", () => {
    close();
    stop();
    restore();
    visit(view.frame, "restore");
  });
  reduced.addEventListener("change", () => {
    stop();
    view.quiet = reduced.matches;
    draw();
  });
  restore();
  visit(view.frame, "restore", false);
  app.setAttribute("aria-busy", "false");
}

start().catch((error) => {
  app.setAttribute("aria-busy", "false");
  app.innerHTML = `<main class="boot"><h1>Atlas unavailable</h1><p>${e(errorMessage(error))}</p>
    <a href="/">Try opening again</a> · <a href="/glp1/">GLP-1 explorer</a></main>`;
});
