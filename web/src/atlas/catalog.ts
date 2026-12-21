import type { AtlasBundle, Investigation, Landmark, Scale, Step } from "../generated/atlas";
import type { Lens, WorldBundle } from "../generated/world";

export type Surface = Landmark["surface"];
export type PlaceFocus = { kind: "landmark"; id: string };
export type Study = { kind: "question"; id: string; step: string };
export type Focus = PlaceFocus | Study;
export interface Frame {
  focus: Focus;
  lens: Lens;
  camera: { yaw: number; zoom: number };
  settings: {
    transport: string;
    codon: string;
    read: number;
    rotation: number;
    age: "young" | "mixed" | "old";
    pair?: "alone" | "together";
    scar: "local" | "bridges";
    signal: string;
    route: "injection" | "oral" | "native";
    day: number;
  };
}

export const surfaces: Record<Surface, string> = { body: "Body", blood: "Bloodstream", desk: "Desk" };
export const lenses: Record<Lens, string> = { mechanism: "Mechanism", place: "Place", time: "Time" };
export const scales: Record<Scale, string> = { body: "Body", organ: "Organ", cell: "Cell", molecule: "Molecule" };

function index<T extends { id: string }>(records: T[]) {
  const table = new Map(records.map((record) => [record.id, record]));
  return (id: string): T => {
    const item = table.get(id);
    if (!item) throw new Error(`Unknown reference “${id}”. Check that the world is current.`);
    return item;
  };
}

/** The compiled seed owns its own scenarios, signal cases, evidence and numerical points. */
export function catalog(atlas: AtlasBundle, seed: WorldBundle) {
  if (atlas.schema_version !== "1" || atlas.seed_revision !== seed.world.revision) {
    throw new Error("The atlas and GLP-1 world are from different builds. Rebuild or refresh both.");
  }
  const entity = index([...seed.entities, ...atlas.entities]);
  const claim = index([...seed.claims, ...atlas.claims]);
  const place = index([...seed.places, ...atlas.places]);
  const source = index([...seed.sources, ...atlas.sources]);
  const gap = index([...seed.gaps, ...atlas.gaps]);
  const observation = index([...seed.observations, ...atlas.observations]);
  const question = index(atlas.investigations);
  const mark = index(atlas.landmarks);
  const scenario = index(seed.scenarios);
  const sample = index(atlas.transport);
  const cases = seed.signal_cases ?? [];
  const baseline = cases.find(
    (s) => s.exposure === "available" && s.receptor === "available" && s.glucose === "elevated",
  )?.id;
  if (!baseline) throw new Error("The compiled GLP-1 signal example is missing.");
  const signal = index(cases);
  const anchors = (surface: Surface) => atlas.landmarks.filter((m) => m.surface === surface);

  function study(id: string, at?: string | null): Study {
    const q = question(id);
    const s = at ? index(q.steps)(at) : q.steps[0]!;
    return { kind: "question", id, step: s.id };
  }

  function current(f: Study) {
    const q = question(f.id);
    const step = index(q.steps)(f.step);
    return { q, step, place: place(step.place_id ?? q.place_id), scale: step.scale ?? q.scale };
  }

  function landmark(id: string): PlaceFocus {
    return { kind: "landmark", id: mark(id).id };
  }

  function relatedLandmark(surface: Surface, from: Focus) {
    const targets = anchors(surface);
    const origin = from.kind === "landmark" ? mark(from.id) : null;
    const topics = origin?.investigations ?? [from.id];
    const subject = origin?.entity_id ?? question(from.id).subject_id;
    const bySubject = targets.find((m) => subject === m.entity_id);
    const withTopic = topics.map((id) => targets.find((m) => m.investigations.includes(id))).find(Boolean);
    const shared = targets.find((m) => topics.some((id) => question(id).participant_ids.includes(m.entity_id)));
    return bySubject ?? withTopic ?? shared;
  }

  function destination(surface: Surface, from: Focus) {
    return landmark((relatedLandmark(surface, from) ?? anchors(surface)[0]!).id);
  }

  function url(f: Focus) {
    return f.kind === "landmark" ? `#${mark(f.id).surface}/${f.id}` : `#q/${f.id}/${f.step}`;
  }

  function fromUrl(hash: string): Focus {
    if (!hash || hash === "#") return landmark(anchors("body")[0]!.id);
    const [key, id, at, ...extra] = hash.slice(1).split("/");
    if (key === "q" && id && !extra.length) return study(id, at);
    if (key && Object.hasOwn(surfaces, key) && at === undefined) {
      const first = anchors(key as Surface)[0]!;
      if (!id || mark(id).surface === key) return landmark(id || first.id);
    }
    throw new Error("This link no longer matches a place or question in the atlas.");
  }

  function initial(hash = ""): Frame {
    const transport = atlas.transport.find(
      (s) =>
        s.filling_ml === 100 &&
        s.ejected_percent === 60 &&
        s.beats_per_min === 60 &&
        s.hemoglobin_g_dl === 15 &&
        s.saturation_percent === 100,
    );
    if (!transport) throw new Error("The starting oxygen example is missing.");
    const focus = fromUrl(hash);
    return {
      focus,
      lens: "mechanism",
      camera: { yaw: 0, zoom: 1 },
      settings: {
        transport: transport.id,
        codon: "UAU",
        read: 4,
        rotation: 0,
        age: "mixed",
        scar: "local",
        signal: baseline!,
        route: focus.kind === "question" && focus.id === "routes" ? routeAt(focus.step) : "injection",
        day: 10,
      },
    };
  }

  function move(frame: Frame, focus: Focus, lens: Lens = "mechanism"): Frame {
    const settings = { ...frame.settings };
    if (focus.kind === "question" && focus.id === "routes") settings.route = routeAt(focus.step);
    return { ...frame, focus, settings, lens };
  }

  function parseFrame(value: unknown): Frame {
    const fail = (): never => {
      throw new Error("Invalid or outdated view. No saved settings were applied.");
    };
    if (!isRecord(value) || !isRecord(value.focus) || !isRecord(value.settings) || !isRecord(value.camera))
      return fail();
    const { focus, settings: s, camera, lens } = value;
    if (typeof focus.id !== "string" || typeof lens !== "string" || !Object.hasOwn(lenses, lens)) return fail();
    const target =
      focus.kind === "landmark"
        ? landmark(focus.id)
        : focus.kind === "question" && typeof focus.step === "string" && focus.step
          ? study(focus.id, focus.step)
          : fail();
    const { transport, codon, read, signal: caseId, age, scar, route, day } = s;
    const pair = s.pair;
    const rotation = s.rotation === undefined ? 0 : s.rotation;
    const { yaw, zoom } = camera;
    if (
      typeof transport !== "string" ||
      !atlas.transport.some((t) => t.id === transport) ||
      typeof codon !== "string" ||
      !atlas.translations.some((t) => t.codon === codon) ||
      !finite(rotation, -180, 180) ||
      !Number.isInteger(rotation) ||
      !finite(read, 0, atlas.translations.find((t) => t.codon === codon)!.stop_index) ||
      !Number.isInteger(read) ||
      typeof caseId !== "string" ||
      !cases.some((c) => c.id === caseId) ||
      (pair !== undefined && pair !== "alone" && pair !== "together") ||
      !(age === "young" || age === "mixed" || age === "old") ||
      !(scar === "local" || scar === "bridges") ||
      !(route === "oral" || route === "native" || route === "injection") ||
      (target.kind === "question" && target.id === "routes" && target.step !== route) ||
      !finite(day, 0, 28) ||
      !Number.isInteger(day) ||
      !finite(yaw, -360, 360) ||
      !finite(zoom, 1, 2.5)
    )
      return fail();
    return {
      focus: target,
      lens: lens as Lens,
      camera: { yaw, zoom },
      settings: {
        transport,
        codon,
        read,
        rotation,
        ...(pair ? { pair } : {}),
        signal: caseId,
        age,
        scar,
        route,
        day,
      },
    };
  }

  return {
    atlas,
    seed,
    entity,
    claim,
    gap,
    observation,
    source,
    place,
    question,
    mark,
    scenario,
    signal,
    anchors,
    study,
    current,
    landmark,
    destination,
    relatedLandmark,
    initial,
    move,
    parseFrame,
    url,
    fromUrl,
    cases,
    sample,
  };
}
export type Catalog = ReturnType<typeof catalog>;

function routeAt(step: string) {
  if (step === "oral" || step === "injection" || step === "native") return step;
  throw new Error("Unknown entry route");
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

export function finite(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= min && value <= max;
}

export const atScale = (q: Investigation, step: Step): Scale => step.scale ?? q.scale;
export const unique = (items: string[]) => [...new Set(items)];

/** Only linked questions are candidates. A common step or organ never implies a causal pathway. */
export function scaleChoices(c: Catalog, focus: Study, scale: Scale) {
  const { q } = c.current(focus);
  return [q, ...q.nearby.map((link) => c.question(link.target))].flatMap((target) => {
    const via = q.nearby.find((link) => link.target === target.id)?.via;
    return target.steps.filter((step) => atScale(target, step) === scale).map((step) => ({ q: target, step, via }));
  });
}

export type TransportKey =
  | "filling_ml"
  | "beats_per_min"
  | "ejected_percent"
  | "hemoglobin_g_dl"
  | "saturation_percent";
export const transportKeys: TransportKey[] = [
  "filling_ml",
  "beats_per_min",
  "ejected_percent",
  "hemoglobin_g_dl",
  "saturation_percent",
];

/** Choose a compiled example by changing just one input, keeping all other inputs fixed. */
export function changeSample(c: Catalog, frame: Frame, key: TransportKey, value: number) {
  const previous = c.sample(frame.settings.transport);
  const next = c.atlas.transport.find((s) => transportKeys.every((k) => s[k] === (key === k ? value : previous[k])));
  if (!next) throw new Error("No compiled example for those inputs.");
  return next.id;
}
