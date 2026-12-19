import type { Catalog, Frame, Study } from "./catalog.ts";
import { finite, isRecord } from "./catalog.ts";

export const storageKey = "bio-os:atlas:journal:v1";
export const maxText = 1600;
export const maxBytes = 3_000_000;
export type Visit = {
  view: Frame & { focus: Study };
  seen: number;
  saved: boolean;
  familiar: boolean;
  paused: boolean;
  review: null | { due: number; interval: number };
};
export type Entry = { kind: "note" | "question"; text: string; time: number; view: Frame };
export type Journal = {
  kind: "bio-os-atlas-exploration";
  version: 1;
  revision: string;
  visits: Visit[];
  entries: Entry[];
};

export const blank = (c: Catalog): Journal => ({
  kind: "bio-os-atlas-exploration",
  version: 1,
  revision: c.atlas.revision,
  visits: [],
  entries: [],
});

export function record(journal: Journal, view: Frame, time = Date.now()) {
  const { focus } = view;
  if (focus.kind !== "question") return;
  const old = journal.visits.find((v) => v.view.focus.id === focus.id);
  const snapshot = { ...structuredClone(view), focus: { ...focus } };
  if (old) {
    old.view = snapshot;
    old.seen = time;
  } else {
    journal.visits.push({ view: snapshot, seen: time, saved: false, familiar: false, paused: false, review: null });
  }
}

export function annotate(journal: Journal, view: Frame, text: string, kind: Entry["kind"], time = Date.now()) {
  if (!text.trim() || text.length > maxText) throw new Error(`Enter between 1 and ${maxText} characters.`);
  journal.entries.unshift({ kind, view: structuredClone(view), text: text.trim(), time });
}

export function review(visit: Visit, remembered: boolean, now = Date.now()) {
  // A simple personal reminder. A visit or a right answer never sets familiarity.
  const interval = remembered ? Math.min(30, (visit.review?.interval || 0) * 2 || 1) : 0;
  visit.review = { interval, due: now + (remembered ? interval * 86_400_000 : 600_000) };
  visit.paused = false;
}

export function queue(journal: Journal, now = Date.now()) {
  return journal.visits
    .filter((v) => !v.paused && (v.review ? v.review.due <= now : v.saved || v.familiar))
    .sort((a, b) => (a.review?.due ?? a.seen) - (b.review?.due ?? b.seen));
}

const timestamp = (v: unknown) => finite(v, 0, 8.64e15) && Number.isSafeInteger(v);

/** Rebuild from allowlisted fields. Preserve the original bytes on any rejection. */
export function readJournal(c: Catalog, raw: string): Journal {
  const invalid = (): never => {
    throw new Error("Invalid Bio OS atlas notebook. No notes were replaced.");
  };
  if (new TextEncoder().encode(raw).length > maxBytes) throw new Error("Notebook exceeds 3 MB.");
  let source: unknown;
  try {
    source = JSON.parse(raw);
  } catch {
    return invalid();
  }
  if (
    !isRecord(source) ||
    source.kind !== "bio-os-atlas-exploration" ||
    source.version !== 1 ||
    !Array.isArray(source.visits) ||
    !Array.isArray(source.entries)
  )
    return invalid();
  if (source.revision !== c.atlas.revision) {
    throw new Error(
      "Notebook belongs to another atlas revision. Keep the original and reconcile its references before importing.",
    );
  }
  const result = blank(c);
  const ids = new Set<string>();
  for (const v of source.visits) {
    if (
      !isRecord(v) ||
      !timestamp(v.seen) ||
      typeof v.saved !== "boolean" ||
      typeof v.familiar !== "boolean" ||
      typeof v.paused !== "boolean"
    )
      return invalid();
    const view = c.parseFrame(v.view);
    if (view.focus.kind !== "question" || ids.has(view.focus.id)) return invalid();
    ids.add(view.focus.id);
    let reminder: Visit["review"] = null;
    if (v.review !== null) {
      if (
        !isRecord(v.review) ||
        !timestamp(v.review.due) ||
        !finite(v.review.interval, 0, 30) ||
        !Number.isInteger(v.review.interval)
      )
        return invalid();
      reminder = { due: v.review.due as number, interval: v.review.interval };
    }
    result.visits.push({
      view: { ...view, focus: view.focus },
      seen: v.seen as number,
      saved: v.saved,
      familiar: v.familiar,
      paused: v.paused,
      review: reminder,
    });
  }
  for (const e of source.entries) {
    if (
      !isRecord(e) ||
      !timestamp(e.time) ||
      (e.kind !== "note" && e.kind !== "question") ||
      typeof e.text !== "string" ||
      !e.text.trim() ||
      e.text.length > maxText
    )
      return invalid();
    result.entries.push({ kind: e.kind, view: c.parseFrame(e.view), text: e.text, time: e.time as number });
  }
  return result;
}

/** Explicit, all-or-nothing reconciliation. Recheck every saved reference and
 * input before offering the new revision. Old playback output is never reused. */
export function reconcile(c: Catalog, raw: string) {
  if (new TextEncoder().encode(raw).length > maxBytes) throw new Error("Notebook exceeds 3 MB.");
  const data: unknown = JSON.parse(raw);
  if (
    !isRecord(data) ||
    typeof data.revision !== "string" ||
    !/^[0-9a-f]{16}$/.test(data.revision) ||
    data.revision === c.atlas.revision
  )
    throw new Error("No previous revision to reconcile.");
  const revision = data.revision;
  // A short-lived local preview indexed the displayed 32-row table. Its
  // exact ordering is known. Never interpret a position from any other build.
  if (revision === "82f876c15b032ef1" && Array.isArray(data.entries) && Array.isArray(data.visits)) {
    const ids: string[] = [];
    for (const a of [100, 150])
      for (const b of [50, 60])
        for (const r of [60, 90])
          for (const h of [10, 15]) for (const o of [90, 100]) ids.push(`flow_${a}_${b}_${r}_${h}_${o}`);
    for (const entry of [...data.entries, ...data.visits]) {
      if (!isRecord(entry) || !isRecord(entry.view) || !isRecord(entry.view.settings)) continue;
      const s = entry.view.settings;
      if (finite(s.transport, 0, 31) && Number.isInteger(s.transport)) s.transport = ids[s.transport];
    }
  }
  data.revision = c.atlas.revision;
  return { previous: revision, journal: readJournal(c, JSON.stringify(data)) };
}

/** Include new annotations made in this tab while the original was protected. */
export function mergeVisits(old: Journal, recent: Journal): Journal {
  if (old.revision !== recent.revision) throw new Error("Reconcile revisions before combining.");
  const result = structuredClone(old);
  for (const v of recent.visits) {
    const prior = result.visits.find((item) => item.view.focus.id === v.view.focus.id);
    if (prior) {
      prior.view = structuredClone(v.view);
      prior.seen = v.seen;
      prior.saved ||= v.saved;
      prior.familiar ||= v.familiar;
      if (v.review) {
        prior.review = structuredClone(v.review);
        prior.paused = v.paused;
      }
    } else result.visits.push(structuredClone(v));
  }
  result.entries.unshift(...structuredClone(recent.entries));
  return result;
}
