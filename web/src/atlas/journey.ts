import type { Catalog } from "./catalog.ts";
import type { Moment } from "../generated/atlas";
import { btn, e, icon } from "./ui.ts";
import { sheet } from "./sheets.ts";
import { titleOf, type Films, type WorldView } from "./views.ts";

export const clock = (n: number) => Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0");

export function filmList(c: Catalog, raw: unknown): Films {
  if (!raw || typeof raw !== "object") return {};
  return Object.fromEntries(
    Object.entries(raw).filter(
      ([key, path]) => c.atlas.films.some((f) => f.id === key && f.file === path) && /^[A-Za-z0-9-]+\.html$/.test(path),
    ),
  );
}

export function directory(view: WorldView) {
  const {
    c,
    films,
    frame: { focus },
  } = view;
  const row = (key: Moment["film"], sec: number, label?: string) =>
    `<div class="film-row"><span><small>${e(c.atlas.films.find((f) => f.id === key)!.title)} · ${clock(sec)}</small>
       <b>${e(label ?? "From the beginning")}</b></span>
       <div class="buttons">${btn("film:" + key + ":" + sec + ":explore", icon("mark", 16) + "Explore", "secondary")}
       ${btn("film:" + key + ":" + sec + ":cinema", icon("play", 15) + "Cinema", "primary")}</div></div>`;
  const nearby =
    focus.kind === "question"
      ? (c.question(focus.id).moments ?? [])
      : c
          .mark(focus.id)
          .investigations.flatMap((id) => c.question(id).moments ?? [])
          .slice(0, 3);
  const related = nearby.filter((m) => films[m.film]);
  if (focus.kind === "question") related.sort((a, b) => Number(b.step === focus.step) - Number(a.step === focus.step));
  const keys = c.atlas.films.map((f) => f.id).filter((k) => films[k]);
  const library = [
    ["human", "Human Biology"],
    ["life", "What Is Life?"],
  ]
    .filter(([key]) => view.editions?.includes(key!))
    .map(
      ([key, label]) =>
        `<a href="/editions/${key}/index.html" target="_blank" rel="noopener">${label} ${icon("arrow", 16)}</a>`,
    )
    .join("");
  if (!keys.length && !library)
    return sheet(
      "Journeys unavailable",
      "<p>This copy has no offline films. All atlas experiments are still available.</p>",
    );
  return sheet(
    "Journeys",
    `${library ? `<nav class="editions" aria-label="Open standalone collections">${library}</nav>` : ""}
    ${keys.length ? "<p>Explore pauses at the selected moment. Cinema starts playing with the controls tucked away.</p>" : ""}
    ${related.length ? "<h3>From this selection</h3>" + related.map((m) => row(m.film, m.seconds, m.label)).join("") : ""}
    ${keys.length ? `<h3>Human Biology · ${keys.length} films</h3>` : ""}${keys.map((key) => row(key, 0)).join("")}`,
    titleOf(c, focus),
  );
}

export function closestMoment(c: Catalog, film: string, seconds: number, exclude?: string) {
  return c.atlas.investigations
    .filter((q) => q.id !== exclude)
    .flatMap((q) =>
      (q.moments ?? [])
        .filter((m) => m.film === film && Math.abs(m.seconds - seconds) <= 32)
        .map((m) => ({ q, m, delta: Math.abs(m.seconds - seconds) })),
    )
    .sort((a, b) => a.delta - b.delta)[0];
}

/** Standalone player boundary. Unmounting the iframe releases the GPU and stops playback.
 * All external openings use the films' existing, bounded, paused-entry fragment. */
export function openFilm(view: WorldView, dialog: HTMLDialogElement, key: string, seconds: number, cinema: boolean) {
  const file = view.films[key];
  const item = view.c.atlas.films.find((f) => f.id === key && f.file === file);
  if (!item || !file || !Number.isFinite(seconds) || seconds < 0 || seconds >= item.duration)
    throw new Error("This Journey is unavailable.");
  const { title } = item;
  dialog.className = "screen";
  dialog.innerHTML = `<header class="screen-head">
    ${btn("close", icon("back") + " <span>" + e(titleOf(view.c, view.frame.focus)) + "</span>", "return")}
    <h2 id="sheet-title">${e(title)}</h2>
    <div id="invitation"></div>
  </header><iframe title="${e(title)}" allow="fullscreen"></iframe>`;
  if (!dialog.open) dialog.showModal();
  const film = dialog.querySelector("iframe")!;
  const invite = dialog.querySelector<HTMLElement>("#invitation")!;
  let first = true;
  let observer: MutationObserver | undefined;
  film.addEventListener("load", () => {
    observer?.disconnect();
    invite.replaceChildren();
    const doc = film.contentDocument;
    const stage = doc?.getElementById("film");
    const scrub = doc?.querySelector<HTMLInputElement>("#scrub");
    if (!doc || !stage || !scrub || !doc.getElementById("error")?.hidden) {
      invite.textContent = "Check WebGL support";
      return;
    }
    // The red-cell film decodes its embedded heart geometry asynchronously
    // after the document's load event. Its play button is populated last.
    const play = doc.getElementById("play")!;
    const failure = doc.getElementById("error")!;
    let ready = false;
    const sync = () => {
      if (!failure.hidden) {
        invite.textContent = "Film could not start";
        return;
      }
      if (!play.querySelector("svg")) return;
      const id = stage.dataset.movie ?? key;
      if (!ready) {
        const active = view.c.atlas.films.find((f) => f.id === id);
        if (active) {
          film.title = active.title;
          dialog.querySelector("#sheet-title")!.textContent = active.title;
        }
        // A partial checkout can omit companions present during film authoring.
        for (const link of doc.querySelectorAll<HTMLButtonElement>("#journeys button[data-to]")) {
          if (!Object.hasOwn(view.films, link.dataset.to!)) link.closest(".journeyRow")?.remove();
        }
        doc.getElementById("world")?.focus({ preventScroll: true });
        ready = true;
      }
      if (first && cinema) {
        doc.getElementById("cinema")?.click();
        if (!stage.classList.contains("running")) play.click();
      }
      first = false;
      if (stage.classList.contains("cinema") || stage.classList.contains("running")) {
        invite.replaceChildren();
        return;
      }
      const suggestion = closestMoment(view.c, id, +scrub.value, view.frame.focus.id);
      const action = suggestion ? "detour:" + suggestion.q.id + ":" + suggestion.m.step + ":" + id : "journeys";
      if (invite.querySelector("button")?.dataset.go !== action) {
        invite.innerHTML = suggestion
          ? btn(action, icon("route", 15) + e(suggestion.q.title), "film-idea", undefined, suggestion.q.question)
          : btn("journeys", icon("study", 15) + " Journeys", "film-idea");
      }
    };
    observer = new MutationObserver(sync);
    observer.observe(play, { childList: true });
    observer.observe(failure, { attributes: true, attributeFilter: ["hidden"] });
    observer.observe(stage, { attributes: true, attributeFilter: ["class"] });
    const time = doc.getElementById("time");
    if (time) observer.observe(time, { childList: true, subtree: true, characterData: true });
    scrub.addEventListener("input", sync);
    doc.addEventListener(
      "keydown",
      (ev) => {
        if (
          ev.key === "Escape" &&
          !stage.classList.contains("cinema") &&
          !doc.querySelector("dialog[open],#drawer:not([hidden])") &&
          !doc.fullscreenElement
        ) {
          ev.preventDefault();
          dialog.querySelector<HTMLButtonElement>(".return")?.click();
        }
      },
      { capture: true },
    );
    sync();
  });
  film.src = "/films/" + file + "#journey=1&at=" + seconds;
  return () => {
    observer?.disconnect();
    film.remove();
  };
}
