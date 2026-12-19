import type { WorldBundle } from "../generated/world";
import { importExploration, newExploration, type ViewState } from "./exploration.ts";
import { curriculum, type Curriculum } from "./learning-curriculum.ts";

export interface LearningFrame {
  route: string;
  encounter: string;
  surface: "learn" | "explore";
  view: ViewState;
  notice: string;
  questionId: string | null;
  disclosures: string[];
}
export interface LearningSession extends LearningFrame {
  version: 1;
  worldId: string;
  revision: string;
  returns: LearningFrame[];
}
export const signalStepIds = ["receptor_event", "camp_event", "secretion_event"];
const cloneFrame = (s: LearningFrame): LearningFrame => ({ route: s.route, encounter: s.encounter, surface: s.surface, view: { ...s.view }, notice: s.notice, questionId: s.questionId, disclosures: [...s.disclosures] });
export const scenarioFor = (s: LearningFrame, world: WorldBundle) => world.scenarios.find(x => x.id === s.view.scenario_id)!;
export function signalFor(view: ViewState, world: WorldBundle) {
  return world.signal_cases?.find(c => view.signal_case === undefined
    ? c.exposure === "available" && c.receptor === "available" && c.glucose === "elevated"
    : c.id === view.signal_case);
}

export type SignalInput = "exposure" | "receptor" | "glucose";
export function chooseInput(s: LearningSession, world: WorldBundle, key: SignalInput, value: string) {
  const current = signalFor(s.view, world);
  if (!current) throw new Error("Cell experiment unavailable.");
  const inputs = { ...current, [key]: value };
  const result = world.signal_cases?.find(c => c.exposure === inputs.exposure &&
    c.receptor === inputs.receptor && c.glucose === inputs.glucose);
  if (!result) throw new Error("This combination is unavailable.");
  return { ...s, view: { ...s.view, signal_case: result.id } };
}

export function signalStation(s: LearningFrame, world: WorldBundle): number {
  const step = scenarioFor(s, world).steps[s.view.step_index];
  return Math.max(0, signalStepIds.indexOf(step?.id ?? ""));
}
export function setSignalStation(s: LearningSession, world: WorldBundle, index: number): LearningSession {
  const scenario = scenarioFor(s, world);
  const stepIndex = scenario.steps.findIndex(x => x.id === signalStepIds[index]);
  if (stepIndex < 0) return s;
  const step = scenario.steps[stepIndex]!;
  return { ...s, view: { ...s.view, step_index: stepIndex, selected_mechanism_id: step.mechanism_ids[0] ?? null, selected_entity_id: ["glp1r", "camp", "insulin"][index] ?? scenario.agent_id } };
}
export function focusEncounter(s: LearningSession, id: string, world: WorldBundle, catalog = curriculum): LearningSession {
  const encounter = catalog.encounters[id];
  if (!encounter) throw new Error("This question is not available.");
  const focus = encounter.focus;
  const scenario = scenarioFor(s, world);
  let next: LearningSession = { ...s, encounter: id, surface: "learn", questionId: null, disclosures: [], view: { ...s.view, lens: focus.lens, scale: focus.scale, selected_entity_id: focus.entity === "agent" ? scenario.agent_id : focus.entity, selected_mechanism_id: focus.mechanism ?? null } };
  if (["cell", "relay"].includes(encounter.effect)) next = setSignalStation(next, world, signalStation(s, world));
  return next;
}
export function newSession(world: WorldBundle, view: ViewState, catalog = curriculum): LearningSession {
  const route = catalog.routes[catalog.entryRoute]!;
  const start = focusEncounter({ version: 1, worldId: world.world.id, revision: world.world.revision, route: route.id, encounter: route.encounters[0]!, surface: "learn", view: { ...view }, returns: [], notice: "", questionId: null, disclosures: [] }, route.encounters[0]!, world, catalog);
  if (start.encounter === "origin") start.view.step_index = 0;
  return start;
}
export function moveRoute(s: LearningSession, offset: number, world: WorldBundle, catalog = curriculum): LearningSession {
  const route = catalog.routes[s.route];
  const index = route?.encounters.indexOf(s.encounter) ?? -1;
  const id = index >= 0 ? route?.encounters[index + offset] : undefined;
  return id ? focusEncounter(s, id, world, catalog) : s;
}
export function branch(s: LearningSession, encounter: string, world: WorldBundle, route = s.route, catalog = curriculum): LearningSession {
  if (s.returns.length >= 8) throw new Error("Return to an earlier question before opening another detour.");
  if (!catalog.routes[route]) throw new Error("This route is not available.");
  const next = focusEncounter({ ...s, route, returns: [...s.returns, cloneFrame(s)], notice: "" }, encounter, world, catalog);
  if (encounter === "origin") next.view.step_index = 0;
  return next;
}
export function returnFrom(s: LearningSession): LearningSession {
  const prior = s.returns.at(-1);
  return prior ? { ...s, ...cloneFrame(prior), returns: s.returns.slice(0, -1) } : s;
}
export function explore(s: LearningSession): LearningSession {
  if (s.surface === "explore") return s;
  if (s.returns.length >= 8) throw new Error("Return to an earlier question before opening the explorer.");
  return { ...s, surface: "explore", returns: [...s.returns, cloneFrame(s)] };
}
/** Explicit case switch. Ordinal steps match by identity; days are an independent
 * post-entry cursor and never converted into event order or administration time. */
export function changeCase(s: LearningSession, id: string, world: WorldBundle): LearningSession {
  const next = world.scenarios.find(x => x.id === id);
  if (!next) throw new Error("This case is unavailable in the current world.");
  const prior = scenarioFor(s, world);
  const stepId = prior.steps[s.view.step_index]?.id;
  const matched = next.steps.findIndex(x => x.id === stepId);
  return { ...s, questionId: null, notice: next.agent_id !== prior.agent_id
    ? `Case changed: ${prior.label} → ${next.label}. Semaglutide is a different molecule. Its day clock starts after entry into blood; no native-peptide duration is converted.`
    : `Entry changed: ${prior.label} → ${next.label}. Same molecule and post-entry day; absorption is outside the normalized curve.`,
    view: { ...s.view, scenario_id: id, step_index: Math.max(0, matched),
      selected_entity_id: s.view.selected_entity_id === prior.agent_id ? next.agent_id : s.view.selected_entity_id,
      selected_mechanism_id: next.mechanism_ids.includes(s.view.selected_mechanism_id ?? "") ? s.view.selected_mechanism_id : null,
      day: next.agent_id !== prior.agent_id ? 0 : Math.min(s.view.day, next.persistence?.points.at(-1)?.day ?? s.view.day) } };
}

/** Saved navigation has stricter revision semantics than historical notes. A
 * stale return is rejected as a whole; journal reconciliation remains separate. */
export function restoreSession(raw: unknown, world: WorldBundle, catalog: Curriculum = curriculum): LearningSession {
  if (!raw || typeof raw !== "object") throw new Error("Saved route is unreadable.");
  const s = raw as Record<string, unknown>;
  if (s.version !== 1 || s.worldId !== world.world.id || s.revision !== world.world.revision) throw new Error("Saved route uses a different world revision. Its return points were not reused; your notebook is preserved.");
  const parse = (value: unknown): LearningFrame => {
    if (!value || typeof value !== "object") throw new Error("Invalid route context.");
    const f = value as Record<string, unknown>;
    if (typeof f.route !== "string" || !Object.hasOwn(catalog.routes, f.route) || typeof f.encounter !== "string" || !Object.hasOwn(catalog.encounters, f.encounter) || !["learn", "explore"].includes(String(f.surface))) throw new Error("Saved question is no longer available. Your notebook is preserved.");
    const questionId = f.questionId ?? null;
    if (questionId !== null && (typeof questionId !== "string" || !world.questions.some(x => x.id === questionId))) throw new Error("Saved authored question is no longer available.");
    const view = importExploration({ ...newExploration(world), view: f.view }, world).exploration.view;
    const originalView = f.view as ViewState;
    if (view.day !== originalView.day || view.step_index !== originalView.step_index) throw new Error("Saved cursor is outside this case's supported domain.");
    if (view.selected_mechanism_id && !world.scenarios.find(x => x.id === view.scenario_id)!.mechanism_ids.includes(view.selected_mechanism_id)) throw new Error("Saved mechanism does not belong to this case.");
    return { route: f.route, encounter: f.encounter, surface: f.surface as LearningFrame["surface"], view, questionId, notice: typeof f.notice === "string" ? f.notice.slice(0, 1000) : "", disclosures: Array.isArray(f.disclosures) ? f.disclosures.filter((x): x is string => typeof x === "string" && ["gauge", "nearby"].includes(x)) : [] };
  };
  if (!Array.isArray(s.returns) || s.returns.length > 8) throw new Error("Invalid saved return path.");
  const current = parse(s);
  const returns = s.returns.map(parse);
  if (current.surface === "explore" && !returns.length) throw new Error("Saved explorer context has no return point.");
  return { version: 1, worldId: world.world.id, revision: world.world.revision, ...current, returns };
}
