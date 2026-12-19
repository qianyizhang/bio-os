import type { Lens, Scale } from "../generated/world";

export type Effect = "journey" | "cell" | "relay" | "persistence" | "entry";
export interface Encounter {
  id: string;
  label: string;
  question: string;
  role: string;
  effect: Effect;
  focus: { lens: Lens; scale: Scale; entity: string; mechanism?: string };
  claims: string[];
}
export interface Route { id: string; label: string; reason: string; encounters: string[] }
export interface Relationship { from: string; to: string; label: string; route?: string }
export interface Curriculum { encounters: Record<string, Encounter>; routes: Record<string, Route>; relationships: Relationship[]; entryRoute: string }

// Navigation and presentation choices, never a biological model. Claim IDs and
// focus IDs are checked against the compiled world by the behavior suite.
export const curriculum: Curriculum = {
  entryRoute: "signal",
  encounters: {
    origin: { id: "origin", label: "Across the body", question: "How does a signal reach a beta cell?", role: "Select a stop along the route.", effect: "journey", focus: { lens: "place", scale: "body", entity: "agent" }, claims: ["c_selectivity"] },
    cell: { id: "cell", label: "Inside the cell", question: "What does a beta cell need to respond?", role: "Try leaving glucose unspecified. Which step changes?", effect: "cell", focus: { lens: "mechanism", scale: "cell", entity: "glp1r", mechanism: "receptor_activation" }, claims: ["c_receptor_signaling", "c_glucose_dependence", "c_selectivity"] },
    whole: { id: "whole", label: "Back in the body", question: "Where does the explanation stop?", role: "From the pancreas to one beta-cell pathway.", effect: "journey", focus: { lens: "place", scale: "body", entity: "beta_cell" }, claims: ["c_receptor_signaling", "c_glucose_dependence"] },
    relay: { id: "relay", label: "Signal relay", question: "Can you trace the signal relay?", role: "Select a part of the cell to move the pointer.", effect: "relay", focus: { lens: "mechanism", scale: "cell", entity: "glp1r", mechanism: "receptor_activation" }, claims: ["c_receptor_signaling", "c_glucose_dependence", "c_signal_detail_unknown"] },
    persistence: { id: "persistence", label: "Over days", question: "What does a one-week half-life mean?", role: "Move the day to compare what remains with the starting amount.", effect: "persistence", focus: { lens: "time", scale: "molecule", entity: "agent" }, claims: ["c_half_life", "c_semaglutide_identity"] },
    entry: { id: "entry", label: "Two entry routes", question: "Why can different routes share a curve?", role: "Compare injection with a tablet containing SNAC, an absorption enhancer.", effect: "entry", focus: { lens: "place", scale: "organ", entity: "agent" }, claims: ["c_sc_absorption", "c_oral_absorption", "c_half_life", "c_semaglutide_identity"] },
  },
  routes: {
    signal: { id: "signal", label: "Follow a signal", reason: "From a place in the body to a mechanism inside a cell", encounters: ["origin", "cell", "whole"] },
    duration: { id: "duration", label: "Read a half-life", reason: "Separate an amount over days from a cell response", encounters: ["persistence", "whole"] },
    formulations: { id: "formulations", label: "Compare entry routes", reason: "Change the entry route; inspect what the shared curve leaves out", encounters: ["entry", "persistence", "whole"] },
  },
  relationships: [
    { from: "cell", to: "relay", label: "Match the cell to a signal relay" },
    { from: "cell", to: "persistence", route: "duration", label: "Does an amount tell us how long an effect lasts?" },
    { from: "origin", to: "entry", route: "formulations", label: "Compare entry routes" },
    { from: "persistence", to: "entry", route: "formulations", label: "Why do oral and injected curves overlap?" },
    { from: "entry", to: "cell", route: "signal", label: "Inspect signaling at the cell surface" },
    { from: "whole", to: "persistence", route: "duration", label: "Investigate persistence over days" },
    { from: "whole", to: "entry", route: "formulations", label: "Compare another entry route" },
  ],
};
