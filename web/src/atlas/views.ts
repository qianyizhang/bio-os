import type { Connection, Investigation, Landmark } from "../generated/atlas";
import { age, cellInset, altitude, breath, donation, signal } from "./blood.ts";
import { bodyArt } from "./body.ts";
import {
  lenses,
  scales,
  surfaces,
  unique,
  type Catalog,
  type Focus,
  type Frame,
  type Study,
  type Surface,
} from "./catalog.ts";
import { plate, g, rbc, type Painter, type Scene, type Structures } from "./drawing.ts";
import { delivery, echo, pump } from "./heart.ts";
import { queue, type Journal } from "./journal.ts";
import { binding, division, globin } from "./molecules.ts";
import { beta, entrySite, interaction, persistence, prediction, routes, trial } from "./pharmacology.ts";
import { suggestions } from "./questions.ts";
import { bloodArt, deskArt } from "./surfaces.ts";
import { emesis, fibrosis } from "./tissues.ts";
import { codon } from "./translation.ts";
import { btn, e, icon, tool } from "./ui.ts";

export const painters: Record<string, Painter> = {
  signal,
  altitude,
  delivery,
  pump,
  echo,
  breath,
  age,
  donation,
  division,
  globin,
  binding,
  codon,
  emesis,
  fibrosis,
  beta,
  routes,
  persistence,
  trial,
  interaction,
  prediction,
};
export type Films = Partial<Record<string, string>>;
export type WorldView = {
  c: Catalog;
  frame: Frame;
  journal: Journal;
  structures: Structures;
  films: Films;
  editions?: string[];
  quiet: boolean;
  expanded: boolean;
  connections?: boolean;
  trail: Frame[];
  pausedFilm?: { key: string; seconds: number; subject: string };
};
export const questionAction = (id: string, step?: string | null) => "q:" + id + (step ? ":" + step : "");
export const titleOf = (c: Catalog, focus: Focus) =>
  focus.kind === "question" ? c.question(focus.id).title : c.mark(focus.id).label;
const surfaceList = Object.keys(surfaces) as Surface[];

function header({ c, frame, journal, trail }: WorldView) {
  const focus = frame.focus,
    surface = focus.kind === "landmark" ? c.mark(focus.id).surface : null;
  const due = queue(journal).length,
    last = trail.at(-1);
  return `<header class="top">
    <button data-go="about" class="brand" aria-label="About Bio OS"><span>b<i>·</i></span><b>bio<em>/</em>os</b></button>
    ${
      last
        ? `<div class="recent-path">${btn(
            "back",
            icon("back") + "<span>Back</span>",
            "back",
            undefined,
            "Back to " + titleOf(c, last.focus),
          )}${tool("trail", "clock", "Recent path")}</div>`
        : ""
    }
    <nav class="peers" aria-label="Explore freely">${surfaceList
      .map((key) => btn("surface:" + key, icon(key) + e(surfaces[key]), "peer", surface === key))
      .join("")}</nav>
    <div class="global-actions">
      ${btn("journeys", icon("study") + "<span>Journeys</span>", "notebook journeys", undefined, "Browse Journeys")}
      ${btn("ask", icon("search") + "<span>Ask or find</span><kbd>/</kbd>", "ask", undefined, "Ask or find a question")}
      ${btn("notes", icon("notes") + "<span>Notebook</span>" + (due ? '<b class="badge">' + due + "</b>" : ""), "notebook", undefined, "Notebook")}
    </div>
  </header>`;
}

function stageTools({ quiet, expanded }: WorldView) {
  return `<div class="stage-tools">${tool("motion", quiet ? "play" : "motion", quiet ? "Allow motion" : "Pause motion")}
    ${tool("expand", expanded ? "shrink" : "expand", expanded ? "Show notes" : "Expand view", expanded)}</div>`;
}

const stageLabels = { body: "Human anatomy", blood: "Inside a vessel", desk: "A study desk" };
const stageCredits = {
  body: "Fitted teaching anatomy",
  blood: "Schematic · Molecules enlarged",
  desk: "Fictional examples · Select an object",
};
function personalPath({ c, journal, connections }: WorldView, mark: Landmark) {
  if (!connections) return;
  const local = journal.visits.filter((v) => (v.saved || v.familiar) && mark.investigations.includes(v.view.focus.id));
  const idea = suggestions(c, journal, undefined, mark.investigations)[0];
  const hints = new Map<string, string>();
  if (local.length) hints.set(mark.id, local.length + (local.length === 1 ? " marked question" : " marked questions"));
  if (idea) {
    const target = c
      .anchors(mark.surface)
      .find((m) => m.id !== mark.id && m.entity_id === idea.via.id && m.investigations.includes(idea.target.id));
    if (target) hints.set(target.id, "○ Nearby question");
  }
  return { local, idea, hints };
}

type PersonalPath = ReturnType<typeof personalPath>;

function surface(view: WorldView, m: Landmark, path: PersonalPath) {
  const { c } = view;
  const list = c.anchors(m.surface);
  const art =
    m.surface === "body"
      ? bodyArt(list, m.id, path?.hints)
      : m.surface === "blood"
        ? bloodArt(list, m.id)
        : deskArt(list, m.id);
  const toggle = view.journal.visits.some((v) => v.saved || v.familiar)
    ? btn(
        "connections",
        icon(view.connections ? "check" : "link", 16) + "My connections",
        "lens connections",
        !!view.connections,
      )
    : "";
  return `<div class="stage-heading"><span class="eyebrow">${icon("mark", 16)} ${stageLabels[m.surface]}</span>${toggle}${stageTools(view)}</div>
    <div class="viewport ${m.surface}">${art}</div>
    <div class="land-list" role="group" aria-label="Select a landmark" ${m.surface === "body" ? "hidden" : ""}>${list
      .map((mark) => btn("land:" + mark.id, e(mark.label), "land", mark.id === m.id))
      .join("")}</div>
    <div class="stage-foot">${btn("about", icon("info", 15) + stageCredits[m.surface], "credit")}
      ${btn("evidence", "Sources & limits " + icon("arrow", 15), "credit")}</div>`;
}

export function questionLink(
  c: Catalog,
  journal: Journal,
  q: Investigation,
  label?: string,
  step?: string | null,
  hint?: string,
) {
  const visit = journal.visits.find((v) => v.view.focus.id === q.id);
  const flag = visit?.familiar ? "Familiar" : visit?.saved ? "Saved" : "";
  const tag = hint ?? c.entity(q.subject_id).label;
  return btn(
    questionAction(q.id, step),
    `<span><small>${e(tag)}${flag ? " · " + flag : ""}</small>${e(label ?? q.question)}</span>${icon("chevron", 16)}`,
    "question-link",
  );
}

export function invitation(view: WorldView, q: Investigation, link: Connection) {
  const { c, journal } = view;
  const target = c.question(link.target);
  return `<div class="invitation">${questionLink(
    c,
    journal,
    target,
    link.reason,
    link.step,
    c.entity(link.via).label + " → " + target.title,
  )}${btn(
    "compare:" + q.id + ":" + target.id,
    icon("layers", 16) + "<span>Compare</span>",
    "compare-link",
    undefined,
    "Compare views · " + target.title,
  )}</div>`;
}

function leftHere(view: WorldView) {
  const {
    c,
    frame: { focus },
    journal,
  } = view;
  const entries = journal.entries
    .map((note, i) => ({ note, i }))
    .filter(({ note }) => note.view.focus.kind === focus.kind && note.view.focus.id === focus.id);
  if (!entries.length) return "";
  return `<details class="left-here"><summary>${icon("notes", 16)} Your notes here · ${entries.length}</summary>
    ${entries
      .map(({ note, i }) =>
        btn(
          (note.kind === "note" ? "entry:" : "reask:") + i,
          `<span><small>${e(note.view.focus.kind === "question" ? c.current(note.view.focus).step.label : note.kind)}</small>
       ${e(note.text)}</span>${icon("chevron", 14)}`,
          "question-link",
        ),
      )
      .join("")}</details>`;
}

function related(view: WorldView, q: Investigation) {
  const { journal } = view;
  const links = [...q.nearby].sort((a, b) => {
    const seen = (id: string) => Number(journal.visits.some((v) => v.view.focus.id === id));
    return seen(a.target) - seen(b.target);
  });
  return `<div class="related">
    <h2 class="section-title">${icon("route", 16)} Follow a connection</h2>
    ${links.map((link) => invitation(view, q, link)).join("")}
  </div>`;
}

function travel(view: WorldView, from: Focus) {
  const { c } = view;
  const current = from.kind === "landmark" ? c.mark(from.id).surface : undefined;
  return `<nav class="elsewhere" aria-label="See this in another view">${surfaceList
    .filter((s) => s !== current)
    .map((s) => {
      const dest = c.relatedLandmark(s, from);
      if (!dest) return "";
      return btn(
        "land:" + dest.id,
        icon(s, 17) + "<span>" + e(dest.label) + "</span>",
        "chip",
        undefined,
        surfaces[s] + " · " + dest.label,
      );
    })
    .join("")}</nav>`;
}

function landmarkRail(view: WorldView, mark: Landmark, path: PersonalPath) {
  const { c, journal, frame } = view;
  const { local, idea } = path ?? { local: [], idea: undefined };
  const report = mark.sample_value;
  return `<div class="rail-top"><span class="eyebrow">${e(surfaces[mark.surface])} · ${report ? "Sample" : "Selected"}</span>
      ${btn("note", icon("pencil", 16) + "Add note", "plain", undefined, "Add note here")}</div>
    <h1 tabindex="-1">${e(mark.label)}${report ? " <em>" + e(report) + "</em>" : ""}</h1>
    <p class="lead">${e(mark.summary)}</p>
    ${travel(view, frame.focus)}
    ${leftHere(view)}
    ${
      mark.id === "report" && journal.visits.some((v) => v.view.focus.id === "donation")
        ? `<div class="reflection">${btn(
            "compare:a1c:donation",
            icon("layers") + "<span>Revisit how cell age can change this reading</span>",
            "plain",
          )}</div>`
        : ""
    }
    ${
      view.connections && journal.visits.some((v) => v.saved || v.familiar)
        ? `<section class="inspired"><h2 class="section-title">${icon("link", 15)} My connections</h2>
        ${local
          .map((v) =>
            btn(
              "visit:" + v.view.focus.id,
              `<span><small>${v.familiar ? "✓ Familiar " : ""}${v.saved ? "◆ Saved" : ""}</small>${e(c.question(v.view.focus.id).title)}</span>`,
              "question-link",
            ),
          )
          .join("")}
        ${
          idea
            ? `<small>Unvisited · From ${e(idea.from.title)}</small>${invitation(view, idea.from, idea.edge)}`
            : `<p>${local.length ? "No unvisited connections here." : "No marked questions here yet."}</p>`
        }
        ${btn("overview", "All connections " + icon("arrow", 15), "plain")}</section>`
        : ""
    }
    <section><h2 class="section-title">Questions here</h2>
      ${mark.investigations.map((id) => questionLink(c, journal, c.question(id), undefined, null, c.question(id).title)).join("")}
    </section>
    <div class="rail-end">${btn("entity:" + mark.entity_id, "Inspect " + e(c.entity(mark.entity_id).label) + icon("arrow", 15), "plain")}
      ${btn("ask", "All questions" + icon("search", 15), "plain")}</div>`;
}

export function scene(view: WorldView, focus: Study): Scene {
  const { c, frame, structures } = view;
  const { q, step } = c.current(focus);
  return { c, frame, structures, q, step, index: q.steps.indexOf(step) };
}
export function picture(state: Scene) {
  const { q, step } = state;
  const ref = step.illustration;
  if (ref) {
    const { c } = state;
    const focus = c.study(ref.investigation, ref.step);
    const source = c.current(focus);
    const borrowed = painters[source.q.scene]!({
      ...state,
      frame: c.move(state.frame, focus),
      q: source.q,
      step: source.step,
      index: source.q.steps.indexOf(source.step),
    });
    // Inside a borrowed plate, local step buttons retain their native target.
    const art = borrowed.art.replaceAll('data-go="step:', 'data-go="q:' + source.q.id + ":");
    return { ...borrowed, html: plate(q.title + " · " + step.label, art) };
  }
  const draw = painters[q.scene];
  if (!draw) throw new Error("Missing illustration for " + q.scene);
  const d = draw(state);
  return { ...d, html: plate(q.title + " · " + step.label, d.art) };
}

const siteMark: Record<string, string> = {
  kidney_site: "kidneys",
  marrow_site: "marrow",
  erythroblast_site: "marrow",
  nucleus: "marrow",
  cytoplasm: "marrow",
  heart_site: "heart",
  lung_site: "lungs",
  stomach_site: "stomach",
  liver_site: "liver",
  brainstem_site: "brain",
  brain_site: "brain",
  pancreas_site: "pancreas",
  beta_cell_site: "pancreas",
  blood_site: "circulation",
};

/** A thumbnail has one action. Namespace SVG ids and remove nested controls. */
export function thumbnail(html: string, prefix: string, highlight?: string) {
  return html
    .replace(/<title>[^<]*<\/title>/g, "")
    .replaceAll('role="button" tabindex="0"', 'aria-hidden="true"')
    .replace(/ data-go="([^"]*)"/g, (_, key) => (key === "entity:" + highlight ? ' data-shared="true"' : ""))
    .replaceAll('id="', 'id="' + prefix + "-")
    .replaceAll("url(#", "url(#" + prefix + "-");
}

function choices(title: string, hint: string, items: string[]) {
  return `<section class="time-view"><h2>${e(title)}</h2><p>${e(hint)}</p>
    <div class="time-grid">${items.join("")}</div></section>`;
}

function entryView({ q, step }: Scene) {
  return choices(
    "Where does each route begin?",
    "Selected entry sites · Schematic",
    q.steps.map((s, i) => {
      const site = entrySite(s.place_id ?? q.place_id);
      return btn(
        "step:" + s.id,
        thumbnail(plate(s.label, g(120, 119, 1, site.art), 240, 210), "entry" + i) +
          `<span>${s.id === step.id ? "✓ " : ""}${e(s.label)}</span><strong>${e(site.label)}</strong>`,
        "moment-card entry-site",
        s.id === step.id,
      );
    }),
  );
}

function ageView({ frame }: Scene) {
  return choices(
    "What changes with time in blood?",
    "Same glucose level · Gold marks show attachments to hemoglobin.",
    (["young", "old"] as const).map((age) => {
      const label = age === "young" ? "Younger red cell" : "Older red cell";
      const cell = g(-131, -59, 1, rbc(374, 248, 2.91, -8) + cellInset(age));
      return btn(
        "age:" + age,
        thumbnail(plate(label, cell, 490, 375), age) +
          `<strong>${label}</strong><span>${age === "young" ? "Less" : "More"} time for attachment</span>`,
        "moment-card cell-age",
        frame.settings.age === age,
      );
    }),
  );
}

function timeView(state: Scene) {
  const { q, step, c, frame } = state;
  const timed = q.steps.some((s) => s.time);
  return choices(
    timed ? "Time and sequence" : "Views in this explanation",
    timed
      ? "Spacing is illustrative. Only labeled intervals have a duration."
      : "View order only. No elapsed time is assigned.",
    q.steps.map((s, i) => {
      const at = c.move(frame, c.study(q.id, s.id));
      const { html } = picture({ ...state, frame: at, step: s, index: i });
      return btn(
        "step:" + s.id,
        `<span>${e(s.time ?? "View " + (i + 1))}</span>${thumbnail(html, "t" + i)}<strong>${e(s.label)}</strong>`,
        "moment-card",
        s.id === step.id,
      );
    }),
  );
}

// Site changes follow authored steps. The order locates a view, without
// implying transfer rates, elapsed time or a causal link between sites.
function placeTrail({ c, q, step }: Scene) {
  const sites = q.steps.map((s) => s.place_id ?? q.place_id);
  if (new Set(sites).size < 2) return;
  return `<div class="place-trail" role="group" aria-label="Places in this explanation">${q.steps
    .map((s, i) =>
      btn("step:" + s.id, `<small>${e(s.label)}</small>${e(c.place(sites[i]!).label)}`, "lens", s === step),
    )
    .join("")}</div>`;
}

type Visual = {
  html: string;
  kind: "sequence" | "body" | "illustration";
  cue?: string;
  trail?: string;
  credit?: string;
  controls?: string;
  status?: string;
};
function studyVisual(state: Scene, place: string): Visual {
  const { c, frame, q, step } = state;
  if (frame.lens === "place") {
    if (q.scene === "routes")
      return { html: entryView(state), kind: "sequence", credit: "Conceptual sites · No injection guidance" };
    const pin = siteMark[place];
    if (pin && q.scene !== "trial")
      return {
        html: bodyArt(c.anchors("body"), pin),
        kind: "body",
        credit: "Regional locator · Fitted teaching anatomy",
        cue: c.place(place).label,
        trail: placeTrail(state),
      };
    return { ...picture(state), kind: "illustration", cue: "No specific site established in this view" };
  }
  if (frame.lens === "time") {
    if (q.scene === "age" && state.index === 0)
      return { html: ageView(state), kind: "sequence", credit: "Symbolic attachments · No rate or percentage" };
    if (q.scene === "persistence") return { ...picture(state), kind: "illustration", cue: "After systemic entry" };
    if (q.scene === "age" || q.scene === "trial" || (!q.steps.some((s) => s.time) && q.steps.length <= 2))
      return {
        ...picture(state),
        kind: "illustration",
        cue: step.time ?? "Comparison only · No elapsed time assigned",
      };
    return { html: timeView(state), kind: "sequence", credit: "Sequence · No playback clock" };
  }
  return { ...picture(state), kind: "illustration" };
}

function studyStage(view: WorldView, f: Study) {
  const { c, frame } = view;
  const state = scene(view, f),
    { q, step, index } = state;
  const { scale, place } = c.current(f);
  const diagram = studyVisual(state, place.id);
  const advance = q.steps[index + 1];
  return `<div class="stage-heading study-tools">
    <div class="lens-tools" role="group" aria-label="Lens">${Object.entries(lenses)
      .map(([key, value]) => btn("lens:" + key, e(value), "lens", frame.lens === key))
      .join("")}</div>
    ${btn("scales", icon("layers", 16) + e(scales[scale]), "scale", undefined, "Choose a scale · " + scales[scale])}
    ${stageTools(view)}
    </div>
    ${diagram.cue ? `<div class="site-label">${e(diagram.cue)}</div>` : ""}
    <div class="viewport ${diagram.kind}">${diagram.html}</div>
    ${diagram.controls ? `<div class="experiment ${q.scene}">${diagram.controls}</div>` : ""}
    ${diagram.status ? `<span class="sr" role="status">${e(diagram.status)}</span>` : ""}
    <div class="step-line">
      ${
        diagram.trail ??
        `<nav class="steps" aria-label="Choose a view of this question">${q.steps
          .map((s, i) => btn("step:" + s.id, "<i>" + (i + 1) + "</i>" + e(s.label), "step", s.id === step.id))
          .join("")}</nav>`
      }
      ${
        advance
          ? tool("step:" + advance.id, "forward", "Next · " + advance.label)
          : tool("step:" + q.steps[0]!.id, "reset", "Return to first view")
      }
    </div>
    <div class="stage-foot">${btn(
      "limit",
      icon("info", 15) + e(diagram.credit ?? "Schematic · Illustrative motion"),
      "credit",
    )}
      ${btn("evidence", "Sources & limits " + icon("arrow", 15), "credit")}</div>`;
}

function studyRail(view: WorldView, f: Study) {
  const { c, journal, frame, films } = view;
  const { q, step, place } = c.current(f);
  const visit = journal.visits.find((v) => v.view.focus.id === q.id);
  const moments = (q.moments ?? []).filter((m) => films[m.film]);
  const resume = view.pausedFilm?.subject === q.id ? view.pausedFilm : undefined;
  const located = frame.lens === "place" && place.id !== "body" && q.scene !== "trial";
  const current = located ? place.label : step.label;
  const text = located ? place.description + " " + step.detail : step.detail;
  const glp = q.mechanism_ids?.length || q.id === "kidney_outcome";
  return `<div class="rail-top">
    <span class="eyebrow">${e(q.title)}</span>
    <div class="tools">${tool("save", "save", visit?.saved ? "Unsave" : "Save for recall", !!visit?.saved)}
    ${btn("note", icon("pencil", 16) + "Add note", "plain", undefined, "Add note here")}</div></div>
    <h1 tabindex="-1">${e(q.question)}</h1>
    <div class="status-line">${btn("familiar", icon("check", 14) + (visit?.familiar ? "Familiar" : "Mark familiar"), "flag", !!visit?.familiar)}
      ${btn("review:" + q.id, "Try recall", "plain")}</div>
    ${
      resume
        ? btn(
            "film:" + resume.key + ":" + resume.seconds + ":explore",
            icon("back", 16) +
              " Reopen film at " +
              Math.floor(resume.seconds / 60) +
              ":" +
              String(Math.floor(resume.seconds % 60)).padStart(2, "0"),
            "chip",
          )
        : ""
    }
    <div class="explanation"><h2>${e(current)}</h2><p>${e(text)}</p></div>
    ${
      step.illustration
        ? btn(
            questionAction(step.illustration.investigation, step.illustration.step),
            icon("link", 14) + "Original view · " + e(c.question(step.illustration.investigation).title),
            "plain",
          )
        : ""
    }
    ${leftHere(view)}
    <div class="rail-actions">${btn("evidence", icon("evidence", 16) + " Evidence", "plain")}
      ${btn("limit", "What’s missing?", "plain")}
      ${moments.length ? btn("journeys", icon("study", 17) + " Journey", "journey-link") : ""}
    </div>
    ${related(view, q)}
    ${glp ? `<a class="deep-link" href="/glp1/${q.id === "persistence" ? "#persistence" : ""}">Full GLP-1 explorer ${icon("arrow", 16)}</a>` : ""}
    ${travel(view, f)}`;
}

export function renderWorld(view: WorldView) {
  const {
    c,
    frame: { focus },
  } = view;
  const study = focus.kind === "question";
  const path = study ? undefined : personalPath(view, c.mark(focus.id));
  const rail = study ? studyRail(view, focus) : landmarkRail(view, c.mark(focus.id), path);
  const visual = study ? studyStage(view, focus) : surface(view, c.mark(focus.id), path);
  return (
    header(view) +
    `<main id="explore" class="${study ? "study-layout" : "free-layout"}">
    <section class="stage" aria-label="${e(titleOf(c, focus))} interactive view">${visual}</section>
    <aside class="rail" aria-label="About this selection" ${view.expanded ? "hidden" : ""}>${rail}</aside>
    ${view.expanded ? `<button type="button" class="expanded-caption" data-go="expand">${e(titleOf(c, focus))}${icon("shrink", 15)}</button>` : ""}
    </main>`
  );
}

/** Evidence for the selected step stays at the front. Additional view assumptions are inspectable. */
export function activeClaims(c: Catalog, focus: Focus) {
  if (focus.kind === "landmark") return c.mark(focus.id).claim_ids;
  const { q, step } = c.current(focus);
  return unique([...step.claim_ids, ...q.steps.flatMap((s) => s.claim_ids)]);
}
