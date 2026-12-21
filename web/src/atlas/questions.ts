import { isRecord, unique, type Catalog, type Focus, type Frame } from "./catalog.ts";
import { blank, maxText, type Journal } from "./journal.ts";
import type { Investigation } from "../generated/atlas";

const normalize = (s: string) =>
  s
    .normalize("NFKC")
    .toLowerCase()
    .replace(/β/g, "beta")
    .replace(/glp[- ]?1/g, "glp1")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const skip = new Set(
  (
    "the and its this that will would was when who what where why how can could are does have has " +
    "from with into about already need just now one same more each also see here which change changed actually " +
    "predict using pick then happens between than any make directly much show after before there come able " +
    "tell through know question moment either both keep some you their compare"
  ).split(" "),
);
const words = (s: string) =>
  unique(
    normalize(s)
      .split(" ")
      .filter((w) => w.length >= 3 && !skip.has(w))
      .map((word) => (word.length > 4 && !/(ss|us|is)$/.test(word) ? word.replace(/s$/, "") : word)),
  );

/** Local retrieval only. Exact query names navigate directly. In a longer
 * question, distinctive terms in the actual question carry more weight than
 * the same word occurring somewhere in a participant's aliases. */
function searchIndex(c: Catalog) {
  const frequency = new Map<string, number>();
  const rows = c.atlas.investigations.map((q) => {
    const names = [q.title, q.question, ...q.aliases].map(normalize);
    const terms = q.participant_ids.flatMap((id) => {
      const entity = c.entity(id);
      return [entity.label, ...entity.aliases].map(normalize);
    });
    const title = new Set(words([q.title, q.question].join(" ")));
    const aliases = new Set(words(q.aliases.join(" ")));
    const context = new Set(words([q.action, ...terms].join(" ")));
    const all = new Set([...title, ...aliases, ...context]);
    for (const word of all) frequency.set(word, (frequency.get(word) ?? 0) + 1);
    return { q, names, terms, title, aliases, context, subjects: new Set(words(terms.join(" "))) };
  });
  return { rows, frequency };
}

const indexes = new WeakMap<Catalog, ReturnType<typeof searchIndex>>();
export function search(c: Catalog, input: string) {
  const text = normalize(input);
  if (!text) return [];
  const index = indexes.get(c) ?? searchIndex(c);
  indexes.set(c, index);
  const tokens = words(text);
  const phrase = (s: string) =>
    s &&
    (/\p{Script=Han}/u.test(s)
      ? text.includes(s)
      : (s.includes(" ") || s.length < 3) && (" " + text + " ").includes(" " + s + " "));
  return index.rows
    .map(({ q, names, terms, title, aliases, context, subjects: subjectWords }) => {
      const named = unique(names.filter((s) => s === text || phrase(s)));
      const subjects = unique(terms.filter((s) => s === text || phrase(s)));
      const matches = tokens.filter((t) => title.has(t) || aliases.has(t) || context.has(t));
      const exact = names.includes(text);
      const prefix = tokens.length === 1 && text === tokens[0] && names.some((s) => s.startsWith(text));
      // A single incidental word in explanatory prose is weak evidence, even
      // when rare. Longer queries need a named subject, alias or corroboration.
      const anchored = matches.some(
        (t) =>
          subjectWords.has(t) ||
          (aliases.has(t) && !["new", "high", "low", "point", "one", "test", "unknown", "general"].includes(t)),
      );
      const supported =
        named.length ||
        subjects.length ||
        anchored ||
        matches.length >= 2 ||
        prefix ||
        (tokens.length === 1 && matches.some((t) => title.has(t)) && !text.includes(" "));
      let score = exact ? 1000 : prefix ? 4 : 0;
      if (named.length) score += 5;
      if (subjects.length) score += 2;
      for (const term of matches) {
        const weight = title.has(term) ? 3 : aliases.has(term) ? 2 : 1;
        const rarity = 1 + Math.log((index.rows.length + 1) / ((index.frequency.get(term) ?? 0) + 1));
        score += weight * rarity;
      }
      return { q, score: supported ? score : 0, matched: unique([...named, ...subjects, ...matches]).slice(0, 4) };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score);
}

/** Recommendations carry a visible, authored reason. Only explicit learner choices supply interests. */
export function suggestions(c: Catalog, j: Journal, from?: Focus, originsHere?: string[]) {
  const visited = new Set(j.visits.map((v) => v.view.focus.id));
  const local = from?.kind === "question" ? [from.id] : from ? c.mark(from.id).investigations : [];
  const marked = [...j.visits].filter((v) => v.familiar || v.saved).sort((a, b) => b.seen - a.seen);
  const origins = unique([...marked.map((v) => v.view.focus.id), ...local]);
  const results = origins
    .filter((id) => !originsHere || originsHere.includes(id))
    .flatMap((id) => {
      const q = c.question(id);
      const v = marked.find((item) => item.view.focus.id === id);
      return q.nearby
        .filter((edge) => !local.includes(edge.target) && !visited.has(edge.target))
        .map((edge) => ({
          from: q,
          via: c.entity(edge.via),
          edge,
          target: c.question(edge.target),
          reason: v?.familiar ? "Marked familiar" : v?.saved ? "Saved" : "From here",
          rank: Number(!!v) * 2 + Number(local.includes(id)),
        }));
    })
    .sort((a, b) => b.rank - a.rank);
  return results.filter((r, i) => results.findIndex((x) => x.target.id === r.target.id) === i);
}

export function capability(c: Catalog, q: Investigation) {
  const claims = unique(q.steps.flatMap((step) => step.claim_ids));
  return {
    id: q.id,
    question: q.question,
    renderer: q.scene,
    action: q.action,
    participants: q.participant_ids,
    places: unique(q.steps.map((s) => s.place_id ?? q.place_id)),
    steps: q.steps.map((s) => ({
      id: s.id,
      scale: s.scale ?? q.scale,
      claims: s.claim_ids,
      illustration: s.illustration,
    })),
    mechanisms: q.mechanism_ids,
    observations: q.observation_ids,
    sources: unique(claims.flatMap((id) => c.claim(id).evidence.map((e) => e.source_id))),
    limits: q.boundary,
    gaps: (q.gap_ids ?? []).map((id) => {
      const { kind, title, next_step } = c.gap(id);
      return { id, kind, title, next_step };
    }),
    moments: q.moments,
    nearby: q.nearby,
  };
}

export function context(c: Catalog, frame: Frame) {
  const { focus, settings } = frame;
  if (focus.kind === "landmark") {
    const m = c.mark(focus.id);
    return {
      surface: m.surface,
      selection: m.entity_id,
      landmark: m.id,
      claims: m.claim_ids,
      topics: m.investigations,
    };
  }
  const { q, place, scale, step } = c.current(focus);
  const scene = step.illustration ? c.question(step.illustration.investigation).scene : q.scene;
  return {
    investigation: q.id,
    selection: q.subject_id,
    step: step.id,
    place: place.id,
    scale,
    lens: frame.lens,
    claims: step.claim_ids,
    scenario: ["beta", "routes", "persistence"].includes(scene) ? settings.route : null,
    ...(scene === "pump" || scene === "delivery" ? { sample: c.sample(settings.transport) } : {}),
    ...(scene === "beta" ? { signal: settings.signal } : {}),
    ...(scene === "persistence" ? { day: settings.day } : {}),
    ...(scene === "codon" ? { codon: settings.codon } : {}),
    ...(scene === "interaction" && settings.pair ? { pair: settings.pair } : {}),
    ...(scene === "age" ? { age: settings.age } : {}),
    ...(scene === "fibrosis" ? { scar: settings.scar } : {}),
  };
}

/** Only the chosen question, its frame and relevant explicit interests leave the browser on export. */
export function packet(c: Catalog, j: Journal, frame: Frame, input: string, includeInterests: boolean) {
  const question = input.trim();
  if (!question || input.length > maxText) throw new Error("Enter a question for Codex.");
  const { focus } = frame;
  const local = focus.kind === "question" ? [focus.id] : c.mark(focus.id).investigations;
  const candidates = search(c, question).slice(0, 4);
  const related = unique([...local, ...candidates.map((r) => r.q.id)]);
  const interests = includeInterests
    ? j.visits
        .filter(
          (v) =>
            (v.familiar || v.saved) &&
            (related.includes(v.view.focus.id) ||
              related.some((id) => c.question(id).nearby.some((e) => e.target === v.view.focus.id))),
        )
        .map((v) => ({ id: v.view.focus.id, familiar: v.familiar, saved: v.saved }))
    : [];
  return {
    kind: "bio-os-atlas-question",
    version: 1,
    revision: c.atlas.revision,
    seed_revision: c.seed.world.revision,
    question,
    view: structuredClone(frame),
    context: context(c, frame),
    interests,
    matches: candidates.map(({ q, matched }) => ({ id: q.id, matched })),
    capabilities: related.map((id) => capability(c, c.question(id))),
    use: "Check the question against the cited scope. Reuse, compare, refine, extend or leave open. Personal marks and keyword matches are clues only.",
  };
}

/** Reconstruct evidence from current sources instead of trusting embedded agent instructions. */
export function inspectPacket(c: Catalog, value: unknown) {
  if (
    !isRecord(value) ||
    value.kind !== "bio-os-atlas-question" ||
    value.version !== 1 ||
    typeof value.question !== "string" ||
    !Array.isArray(value.interests)
  )
    throw new Error("Invalid question export.");
  if (value.revision !== c.atlas.revision || value.seed_revision !== c.seed.world.revision)
    throw new Error("Revision mismatch. Reconcile the original view against the current catalog first.");
  const frame = c.parseFrame(value.view);
  const journal = blank(c);
  for (const item of value.interests) {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      typeof item.saved !== "boolean" ||
      typeof item.familiar !== "boolean" ||
      (!item.familiar && !item.saved) ||
      journal.visits.some((v) => v.view.focus.id === item.id)
    )
      throw new Error("Invalid interest reference.");
    journal.visits.push({
      view: { ...frame, focus: c.study(item.id) },
      saved: item.saved,
      familiar: item.familiar,
      paused: false,
      review: null,
      seen: 0,
    });
  }
  const result = packet(c, journal, frame, value.question, true);
  if (
    JSON.stringify(result.context) !== JSON.stringify(value.context) ||
    JSON.stringify(result.capabilities) !== JSON.stringify(value.capabilities) ||
    JSON.stringify(result.matches) !== JSON.stringify(value.matches) ||
    result.interests.length !== value.interests.length
  )
    throw new Error("Stale or inconsistent question references.");
  return result;
}
