import { explorationKey, importExploration } from "../lib/exploration.ts";
import type { Catalog, Focus, Frame } from "./catalog.ts";
import { scales, scaleChoices } from "./catalog.ts";
import { maxText, queue } from "./journal.ts";
import { packet, search, suggestions } from "./questions.ts";
import { activeClaims, invitation, picture, questionLink, scene, thumbnail, titleOf, type WorldView } from "./views.ts";
import { btn, e, icon, sourceLink, tool } from "./ui.ts";

export function sheet(title: string, content: string, sub = "Bio OS") {
  return `<div class="sheet-head"><div><span class="eyebrow">${e(sub)}</span>
    <h2 id="sheet-title" tabindex="-1">${e(title)}</h2></div>${tool("close", "close", "Close")}</div>
    <div class="sheet-body">${content}</div>`;
}

function claimDetails(c: Catalog, id: string, open: boolean) {
  const item = c.claim(id);
  return `<details class="claim" ${open ? "open" : ""}><summary><small>${e(item.status.replaceAll("_", " "))} · ${e(item.context.system)}</small>${e(item.statement)}</summary>
    <p>${e(item.context.species)} · ${e(item.context.conditions.join(" · "))}</p>
    ${item.evidence
      .map((ev) => {
        const source = c.source(ev.source_id);
        return `<div class="source">${sourceLink(source.url, source.title)}
        <p>${e(ev.locator)}</p><small>${e(source.citation)}</small><p>${e(ev.note)}</p></div>`;
      })
      .join("")}</details>`;
}

function claims(c: Catalog, ids: string[]) {
  return ids.map((id, i) => claimDetails(c, id, !i)).join("");
}
function scope(c: Catalog, f: Focus) {
  if (f.kind === "landmark") {
    const m = c.mark(f.id);
    return `<div class="limit"><strong>Illustrative setting</strong><p>${e(
      {
        body: "Selected teaching surfaces with separate fits for the body and organs. The highlighted vessel is a way into circulation. The locator does not map cell distribution.",
        blood: "An enlarged cutaway. Molecules, cell counts, relative sizes and drifting motion are illustrative.",
        desk: "All samples and readings are fictional. Changing a thought experiment leaves the report unchanged.",
      }[m.surface],
    )}</p></div>`;
  }
  const q = c.question(f.id);
  return (
    `<div class="limit"><strong>What this view can’t show</strong><p>${e(q.boundary)}</p></div>` +
    (q.gap_ids ?? [])
      .map((id) => {
        const gap = c.gap(id);
        return `<section class="gap"><small>${gap.kind === "scientific_unknown" ? "Scientific uncertainty" : "Outside this model"}</small>
        <h3>${e(gap.title)}</h3><p>${e(gap.description)}</p><p>${e(gap.next_step)}</p>
        ${gap.claim_ids.map((key) => btn("claim:" + key, "Inspect evidence " + icon("arrow", 14), "plain")).join("")}</section>`;
      })
      .join("")
  );
}

export function evidenceSheet(view: WorldView, boundary = false, only?: string) {
  const {
    c,
    frame: { focus },
  } = view;
  if (only) return sheet("Evidence for this step", claims(c, [only]) + scope(c, focus), titleOf(c, focus));
  const q = focus.kind === "question" ? c.question(focus.id) : null;
  const ids = activeClaims(c, focus);
  const observations = (q?.observation_ids ?? [])
    .map((id) => {
      const obs = c.observation(id);
      return `<section class="observation"><small>Reported observation</small>
      <h3>${e(obs.label)}</h3><p>${e(obs.description)}</p><p>${e(obs.context.conditions.join(" · "))}</p>
      ${obs.source_ids
        .map((key) => {
          const s = c.source(key);
          return sourceLink(s.url, s.title);
        })
        .join(" ")}</section>`;
    })
    .join("");
  const related = q ? q.participant_ids : [c.mark(focus.id).entity_id];
  const items = `<div class="entity-row">${related.map((id) => btn("entity:" + id, e(c.entity(id).label), "chip")).join("")}</div>`;
  const sources = observations + claims(c, ids);
  const limits = scope(c, focus);
  return sheet(
    boundary ? "Limits & open questions" : "Sources & limits",
    (boundary ? limits + items + sources : items + sources + limits) +
      btn("about", "Geometry, credits and revisions " + icon("arrow", 14), "plain"),
    titleOf(c, focus),
  );
}

export function entitySheet(view: WorldView, id: string) {
  const { c, journal } = view;
  const item = c.entity(id);
  return sheet(
    item.label,
    `<p class="lead">${e(item.description)}</p>
    <div class="entity-row">${c.atlas.landmarks
      .filter((m) => m.entity_id === id)
      .map((m) => btn("land:" + m.id, icon(m.surface) + e(m.label), "chip"))
      .join("")}</div>
    <h3>Questions with this subject</h3>
    ${c.atlas.investigations
      .filter((q) => q.participant_ids.includes(id))
      .map((q) => questionLink(c, journal, q))
      .join("")}
    <h3>Evidence</h3>${claims(c, item.claim_ids)}`,
    item.kind + " · " + scales[item.scale],
  );
}

export function scaleSheet(view: WorldView) {
  const {
    c,
    frame: { focus },
  } = view;
  if (focus.kind !== "question") throw new Error("Select a question first.");
  return sheet(
    "Change scale",
    `<p>Stay with this question or follow a shared subject into another one. The scale names describe what is in view.</p>` +
      (Object.keys(scales) as (keyof typeof scales)[])
        .map((key) => {
          const choices = scaleChoices(c, focus, key);
          return choices.length
            ? `<h3>${e(scales[key])}</h3><div class="entity-row">${choices
                .map(({ q, step, via }) => {
                  const label = (via ? c.entity(via).label + " → " + q.title + " · " : "") + step.label;
                  return btn(
                    "q:" + q.id + ":" + step.id,
                    e(label),
                    "chip",
                    focus.id === q.id && focus.step === step.id,
                  );
                })
                .join("")}</div>`
            : "";
        })
        .join(""),
    titleOf(c, focus),
  );
}

export function matches(view: WorldView, input: string) {
  const {
    c,
    journal,
    frame: { focus },
  } = view;
  if (!input.trim()) {
    const next = suggestions(c, journal, focus).slice(0, 3);
    return (
      (next.length
        ? `<h3>Where you could go next</h3>` +
          next
            .map((s) => "<small>" + e(s.reason + " · " + s.from.title) + "</small>" + invitation(view, s.from, s.edge))
            .join("")
        : "") +
      `<h3>All ${c.atlas.investigations.length} questions</h3>` +
      c.atlas.investigations.map((q) => questionLink(c, journal, q, undefined, null, q.title)).join("")
    );
  }
  const results = search(c, input);
  if (!results.length)
    return '<p class="empty"><strong>No close match in this atlas.</strong> Save your question with this view. You can reopen it in Notebook or prepare it for Codex.</p>';
  return (
    `<h3>Related questions</h3>` +
    results
      .slice(0, 8)
      .map(({ q, matched }) => questionLink(c, journal, q, undefined, null, matched.slice(0, 2).join(" · ") || q.title))
      .join("")
  );
}

export function askSheet(view: WorldView, text = "") {
  return sheet(
    "What are you curious about?",
    `
    <form id="ask-form"><label for="query">Find a subject or bring a new question</label>
    <textarea id="query" autofocus rows="2" maxlength="${maxText}" placeholder="Why copy DNA if a red cell loses its nucleus?">${e(text)}</textarea>
    <div id="matches" aria-live="polite">${matches(view, text)}</div>
    <div class="buttons"><button class="primary" type="submit">Save to Notebook</button>
    ${btn("preview", "Preview for Codex…", "secondary")}</div>
    <section id="packet" hidden>
      <label class="opt"><input type="checkbox" id="interests" /> Include related questions I marked familiar or saved</label>
      <div id="payload"></div>
      ${btn("handoff", icon("download", 16) + " Download for Codex", "primary")}
      <p>Attach the JSON to your Codex chat in Bio OS. Nothing is sent automatically.</p>
    </section></form>`,
    "From " + titleOf(view.c, view.frame.focus),
  );
}

export function previewPacket(view: WorldView, text: string, include: boolean) {
  const data = packet(view.c, view.journal, view.frame, text, include);
  const names = (rows: { id: string }[]) => rows.map((r) => e(view.c.question(r.id).title)).join(" · ") || "None";
  return `<h3>Included in the download</h3>
    <p>${e(data.question)}</p>
    <p><b>Current view</b> · ${e(titleOf(view.c, view.frame.focus))} · ${e(view.frame.lens)}<br>
    <b>Local matches</b> · ${names(data.matches)}<br>
    <b>Personal marks</b> · ${names(data.interests)}</p>
    <details><summary>View settings, examples and limits · JSON</summary>
      <pre>${e(JSON.stringify(data, null, 2))}</pre></details>`;
}

export function noteSheet(view: WorldView) {
  return sheet(
    "Leave a note",
    `<form id="note-form">
    <label for="note">What do you want to remember here?</label><textarea autofocus maxlength="${maxText}" id="note" rows="5" required></textarea>
    <button class="primary" type="submit">Save with this view</button></form>`,
    titleOf(view.c, view.frame.focus),
  );
}

export function journalSheet(view: WorldView, notice: string, original: boolean, previous?: string) {
  const { c, journal } = view;
  const visits = [...journal.visits].sort((a, b) => b.seen - a.seen);
  const saved = visits.filter((v) => v.saved || v.familiar || v.review);
  const due = queue(journal);
  const next = suggestions(c, journal);
  function list(rows: typeof visits) {
    return rows
      .map((v) => {
        const { q, step } = c.current(v.view.focus);
        const flags = [
          v.familiar ? "Familiar" : "",
          v.saved ? "Saved" : "",
          v.review
            ? "Review " +
              new Date(v.review.due).toLocaleString([], {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })
            : "",
        ].filter(Boolean);
        return `<div class="journal-row">${btn("visit:" + q.id, `<span><small>${e(flags.join(" · ") || step.label)}</small>${e(q.title)}</span>${icon("chevron", 15)}`, "question-link")}
        ${v.saved || v.familiar || v.review ? btn("unschedule:" + q.id, v.paused ? "Resume recall" : "Pause recall", "plain") : ""}</div>`;
      })
      .join("");
  }
  return sheet(
    "Your notebook",
    `
    ${notice ? `<p class="limit">${e(notice)}</p>` : ""}
    ${original ? btn("original", "Download preserved copy", "secondary") : ""}
    ${
      previous
        ? `<p>The links and settings from ${e(previous)} still resolve. Explanations may have changed. Reopen your notes and marks with the current evidence and keep a backup of the old notebook here.</p>
      ${btn("reconcile", "Back up and reopen notes", "primary")}`
        : ""
    }
    <div class="buttons">
      ${next.length ? btn("overview", icon("link") + " Connections · " + next.length, "primary") : ""}
      ${btn("seed-notes", "GLP-1 notebook " + icon("arrow", 16), "secondary")}
    </div>
    <section><h3>Recall</h3>${
      due.length
        ? btn("review:" + due[0]!.view.focus.id, icon("clock") + ` Practice · ${due.length} ready`, "primary")
        : "<p>Save a question or mark it familiar to practice here. You decide when to bring it back.</p>"
    }
      ${list(saved)}</section>
    <h3>Questions and notes</h3>
    ${
      journal.entries.length
        ? journal.entries
            .map(
              (note, i) => `<article class="entry"><small>${e(titleOf(c, note.view.focus))} · ${e(note.kind)}</small>
      <p>${e(note.text)}</p>${btn("entry:" + i, "Open view", "plain")}
      ${note.kind === "question" ? btn("reask:" + i, "Find or export", "plain") : ""}</article>`,
            )
            .join("")
        : `<p>Notes keep the view and its settings with them.</p>`
    }
    <details class="recent"><summary>Recently explored · ${visits.length}</summary>
      <p>Opening a question only records a visit. You mark what feels familiar.</p>${list(visits)}</details>
    <div class="buttons">${btn("download", icon("download", 16) + " Export atlas notebook", "secondary")}
      ${btn("import", "Import…", "secondary")}</div>
    <small>Local to this browser. The GLP-1 explorer keeps its own notebook. Nothing is sent automatically.</small>`,
    "Personal · This device",
  );
}

export function seedNotes(c: Catalog) {
  let rows = "";
  try {
    const raw = localStorage.getItem(explorationKey(c.seed));
    const entries = raw ? importExploration(JSON.parse(raw), c.seed).exploration.journal : [];
    rows = entries
      .reverse()
      .map((entry) => {
        const historical = entry.context.world_revision !== c.seed.world.revision;
        const hash = new URLSearchParams({ entry: entry.id });
        return `<article class="entry"><small>${e(entry.kind)} · ${e(entry.context.scenario_id)}
        ${historical ? " · Historical context" : ""}</small>
        <p>${e(entry.text)}</p><a href="/glp1/#${e(hash.toString())}">Open in GLP-1 notebook ${icon("arrow", 16)}</a></article>`;
      })
      .join("");
    if (!rows) rows = "<p>No GLP-1 entries in this browser yet.</p>";
  } catch {
    rows = "<p>Can’t read this notebook. Open the GLP-1 explorer for recovery options.</p>";
  }
  return sheet(
    "GLP-1 notebook",
    `<div class="buttons">${btn("notes", icon("back") + " Atlas notebook", "secondary")}
    <a href="/glp1/#notebook">Open GLP-1 explorer ${icon("arrow", 16)}</a></div>${rows}`,
    "Separate notebook · Read only here",
  );
}

export function connectionSheet(view: WorldView, page: number) {
  const { c, journal } = view;
  // Surface a different marked origin before repeating one.
  const seen = new Set<string>();
  const links = suggestions(c, journal)
    .map((link) => {
      const repeat = seen.has(link.from.id);
      seen.add(link.from.id);
      return { ...link, repeat };
    })
    .sort((a, b) => Number(a.repeat) - Number(b.repeat) || a.via.label.localeCompare(b.via.label));
  const start = page * 2;
  const pairs = links.slice(start, start + 2).map(({ from, target, edge, via }, i) => {
    const source = journal.visits.find((v) => v.view.focus.id === from.id)!;
    const to = c.study(target.id, edge.step);
    const preview = (frame: Frame, prefix: string) => {
      if (frame.focus.kind !== "question") return "";
      return thumbnail(picture(scene({ ...view, frame }, frame.focus)).html, prefix + i, via.id);
    };
    const marked = [source.familiar && "✓ Familiar", source.saved && "◆ Saved"].filter(Boolean).join(" · ");
    return `<article class="connection-pair">
      ${btn("visit:" + from.id, `<small>${marked}</small>` + preview(source.view, "from") + e(from.title), "pair-art")}
      ${btn("entity:" + via.id, `<small>Shared subject</small>${e(via.label)}`, "pair-via")}
      ${btn(
        "follow:" + from.id + ":" + target.id,
        "<small>Unvisited</small>" + preview(c.move(source.view, to), "to") + e(target.title),
        "pair-art",
      )}
      <div><p>${e(edge.reason)}</p>
      ${btn("compare:" + from.id + ":" + target.id, "Compare views " + icon("arrow", 16), "plain")}</div>
    </article>`;
  });
  return sheet(
    "Your connections",
    pairs.join("") +
      `<div class="buttons">
      ${btn("notes", icon("back") + " Notebook", "secondary")}
      ${links.length ? `<span>${start + 1}–${start + pairs.length} of ${links.length}</span>` : "No unvisited connections yet."}
      ${links.length > 2 ? btn("overview:" + (start + 2 < links.length ? page + 1 : 0), "Show another pair", "primary") : ""}
    </div>`,
    "From your notebook",
  );
}

export function confirmImport(entries: number, visits: number, previous: string) {
  return sheet(
    "Replace your atlas notebook?",
    `${previous ? `<p>Previous revision ${e(previous)}. References still resolve. Examples and evidence will reopen in the current revision.</p>` : ""}<p>The file contains ${entries} notes or questions and ${visits} visits. Replacing will remove the current atlas notebook from this browser.</p>
     <div class="buttons">${btn("download", "Export current", "secondary")}${btn("confirm", "Replace notebook", "primary")}${btn("close", "Cancel", "plain")}</div>`,
  );
}

export function reviewSheet(view: WorldView, id: string, reveal: boolean, frame: Frame) {
  if (frame.focus.kind !== "question") throw new Error("No saved question.");
  const q = view.c.question(id);
  const example = scene({ ...view, frame }, frame.focus);
  return sheet(
    q.recall,
    reveal
      ? `<div class="recall-art">${thumbnail(picture(example).html, "recall")}</div><p class="lead">${e(q.answer)}</p>
      <div class="buttons">${btn("grade:again:" + id, "Again in 10 min", "secondary")}
      ${btn("grade:remember:" + id, "I remembered", "primary")}</div>
      ${btn("visit:" + id, "Open this question", "plain")}`
      : `<p>Try answering from memory. Reveal the explanation to revisit your own example.</p>
      ${btn("reveal:" + id, "Show me", "primary")}`,
    "Recall · " + q.title,
  );
}

export function aboutSheet(view: WorldView) {
  const { c } = view;
  return sheet(
    "Explore from anywhere",
    `
    <p class="lead">Pick an organ, drift through a vessel or open a fictional report. Each question lets you change what you see and follow the subject somewhere else.</p>
    <div class="buttons">${btn("ask", "Browse all questions", "primary")}${btn("journeys", "Browse Journeys", "secondary")}</div>
    <h3>One atlas, several ways to look</h3>
    <p>Use Mechanism for a close-up and Place for a site or regional locator. Time can show a curve, a comparison or the order of views. The scale control finds neighboring examples. Back restores your previous settings.</p>
    <p>In a Journey, Explore opens a paused moment with controls. Cinema plays quietly. Close the film to return to the atlas.</p>
    <p>Press <kbd>/</kbd> to find or save a question. <kbd>Esc</kbd> closes a panel or restores the notes beside a view.</p>
    <h3>Local and personal</h3>
    <p>The notebook records visits in this browser. Saved and familiar marks shape suggestions. Recall reminders only appear here. Export is manual. There is no live agent or account.</p>
    <p>Educational illustrations with fictional inputs. No individual predictions or clinical interpretation.</p>
    <h3>Geometry & credits</h3>
    <p>BodyParts3D © The Database Center for Life Science, v4.0. Jakob Wasserthal and the TotalSegmentator contributors, University Hospital Basel, v2.0.1, s1233. Cropped, simplified, fitted, quantized, tinted and rendered for teaching. The brain and skin share the BodyParts3D frame. The brainstem ends at the model boundary. Torso organs are fitted separately. The marrow inset is illustrative.</p>
    <p><a href="/licenses/atlas.txt" target="_blank">Credits & modifications</a> · <a href="/licenses/workshop-notice.md" target="_blank">Workshop notice</a> · <a href="/licenses/CC-BY-4.0.txt" target="_blank">CC BY 4.0</a></p>
    <p>Coordinates from ${sourceLink("https://www.rcsb.org/structure/2DN1", "2DN1")} and ${sourceLink("https://www.rcsb.org/structure/6QZP", "6QZP")}. Rulers describe individual plates. Molecular movement and approach paths are illustrative.</p>
    <p>Atlas ${e(c.atlas.revision)}<br/>GLP-1 ${e(c.seed.world.revision)}</p>
    <a href="/glp1/">Open the GLP-1 explorer ${icon("arrow", 16)}</a>`,
  );
}

export function comparison(view: WorldView, from: string, to: string) {
  const { c, journal, frame } = view;
  const first = c.question(from);
  const link = first.nearby.find((n) => n.target === to);
  if (!link) throw new Error("No reviewed connection here.");
  const saved = journal.visits.find((v) => v.view.focus.id === from);
  const source = frame.focus.kind === "question" && frame.focus.id === from ? frame : (saved?.view ?? frame);
  const preview = (id: string, dest: boolean) => {
    const shot =
      !dest && source.focus.kind === "question" && source.focus.id === id
        ? source.focus
        : c.study(id, dest ? link.step : null);
    const when = c.move(source, shot);
    const { q, step } = c.current(shot);
    const html = thumbnail(picture(scene({ ...view, frame: when }, shot)).html, "compare-" + id, link.via);
    const action = dest ? "follow:" + from + ":" + to : saved ? "visit:" + from : "q:" + id + ":" + step.id;
    return `<div class="compare-side">
       ${btn(action, html + "<span>" + e(q.title) + icon("arrow", 16) + "</span>", "compare-shot")}
       <p>${e(step.detail)}</p></div>`;
  };
  return sheet(
    link.reason,
    `
    <div class="compare-pair">${preview(from, false)}${preview(to, true)}</div>
    <div class="compare-shared">${btn("entity:" + link.via, icon("link", 16) + " Shared subject · " + e(c.entity(link.via).label), "chip")}
    <p>${e(c.entity(link.via).description)}</p></div>
    <div class="buttons">${btn("follow:" + from + ":" + to, "Open next view" + icon("forward"), "primary")}
      ${link.claim_ids.map((id) => btn("claim:" + id, "Evidence", "secondary")).join("")}</div>`,
    (saved?.familiar ? "Marked familiar" : saved?.saved ? "Saved" : "Connection") + " · " + first.title,
  );
}

export function pathSheet(view: WorldView) {
  const { c, trail } = view;
  const rows = trail.map((frame, index) => {
    const { focus } = frame;
    const where = focus.kind === "landmark" ? c.mark(focus.id).surface : frame.lens;
    const label = focus.kind === "landmark" ? c.mark(focus.id).summary : c.current(focus).step.label;
    return btn(
      "trail-view:" + index,
      `<span><small>${e(where)} · ${e(titleOf(c, focus))}</small>${e(label)}</span>${icon("back", 16)}`,
      "question-link",
    );
  });
  return sheet(
    "Recent path",
    "<p>Return to an earlier view with the settings you used there. Most recent first.</p>" + rows.reverse().join(""),
    "This tab · " + titleOf(c, view.frame.focus),
  );
}
