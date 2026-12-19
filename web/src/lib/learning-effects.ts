import type { Persistence, WorldBundle } from "../generated/world";
import { curriculum, type Encounter } from "./learning-curriculum.ts";
import { cellArt, cellControls, organRoute } from "./scene.ts";
import { signalFor, scenarioFor, signalStation, signalStepIds, type LearningSession } from "./learning-session.ts";
import { relayArt, gaugeArt } from "./explainer-art.mjs";

export const escapeHtml = (value: unknown) => String(value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const e = escapeHtml;
export const percent = (value: number) => new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 2 }).format(value);
export function selectedSample(model: Persistence | null | undefined, day: number) {
  const points = model?.points;
  if (!points?.length) return undefined;
  return points.reduce((a, b) => Math.abs(b.day - day) < Math.abs(a.day - day) ? b : a, points[0]!);
}
const frame = (label: string, body: string, height = 330) => `<svg class="learning-art" viewBox="0 0 600 ${height}" role="img" aria-label="${e(label)}">${body}</svg>`;
const wire = (d: string, active = true) => `<path d="${d}" fill="none" stroke="${active ? "#286454" : "#9ba994"}" stroke-width="3" stroke-dasharray="${active ? "none" : "5 5"}"/>`;
const label = (x: number, y: number, name: string, small = false) => `<text x="${x}" y="${y}" text-anchor="middle" class="${small ? "diagram-note" : "diagram-label"}">${e(name)}</text>`;
const stepButton = (name: string, action: string, extra = "") => `<button class="experiment-button" data-action="${action}" ${extra}>${e(name)} <span aria-hidden="true">→</span></button>`;
const stationRoles = [
  ["GLP-1R · receptor", "Receives the signal at the cell surface."],
  ["cAMP · messenger", "Relays the signal to the PKA and Epac pathways."],
  ["Insulin · output", "The model needs glucose context to interpret this step."],
];

export function curveArt(model: Persistence, day: number, comparison?: Persistence | null) {
  const point = selectedSample(model, day)!;
  const first = model.points[0]!.day, last = model.points.at(-1)!.day;
  const x = (value: number) => 65 + (value - first) / (last - first) * 490;
  const y = (value: number) => 225 - value * 175;
  const path = (p: Persistence) => p.points.map((v, i) => `${i ? "L" : "M"}${x(v.day).toFixed(2)} ${y(v.fraction).toFixed(2)}`).join(" ");
  return frame(`Teaching model: day ${point.day}, ${percent(point.fraction)} remaining. ${comparison ? "Injected and oral normalized tails overlap." : "No effect duration is calculated."}`, `
    ${[0, .5, 1].map(f => `${wire(`M65 ${y(f)}H555`, false)}${label(30, y(f) + 5, percent(f), true)}`).join("")}
    <path d="${path(model)}" class="sample-curve" fill="none" stroke="#286454" stroke-width="4"/>
    ${comparison ? `<path d="${path(comparison)}" data-comparison-curve fill="none" stroke="#a25739" stroke-width="3" stroke-dasharray="9 7"/>` : ""}
    <path data-time-line d="M${x(point.day)} 48V225" stroke="#52634d" stroke-width="2" stroke-dasharray="3 4"/>
    <circle data-time-point cx="${x(point.day)}" cy="${y(point.fraction)}" r="7" fill="#a25739" stroke="#fff" stroke-width="2"/>
    ${[0, 7, 14, 21, 28].filter(d => d >= first && d <= last).map(d => label(x(d), 252, String(d), true)).join("")}
    ${label(305, 286, "Days after entry into blood", true)}
    ${label(305, 22, "Fraction of the starting amount", true)}`, 305);
}

export function effectContent(encounter: Encounter, s: LearningSession, world: WorldBundle): { visual: string; controls: string; boundary: string; claims: string[] } {
  const scenario = scenarioFor(s, world);
  const station = signalStation(s, world);
  const agent = scenario.agent_id === "native_glp1" ? "GLP-1" : "Semaglutide";
  const signalStep = scenario.steps.find(x => x.id === signalStepIds[station]);
  const result = signalFor(s.view, world);
  const finish = (action: string, name: string) => {
    const route = curriculum.routes[s.route];
    const index = route?.encounters.indexOf(encounter.id) ?? -1;
    const next = index >= 0 ? route?.encounters[index+1] : undefined;
    const primary = next ? stepButton(curriculum.encounters[next]!.label, "learn-next")
      : s.returns.length ? stepButton("Return to question", "learn-return") : stepButton("Explore this cell", "explorer");
    return `<div class="finish-step">${primary}<button class="replay" data-action="${action}" data-value="0">↺ ${name}</button></div>`;
  };
  if (encounter.effect === "cell" || encounter.effect === "relay" || encounter.id === "whole") {
    if (!result) return { visual: "", controls: stepButton("Retry cell data", "learn-retry"), boundary: "Cell experiment unavailable.", claims: [] };
    const whole = encounter.id === "whole";
    const selected = stationRoles[station]!;
    const explanation = station === 0 && !result.receptor_supported ? "Signal exposure and receptor availability must both be specified."
      : station === 1 && !result.camp_supported ? "The receptor step is unresolved, so the relay is also uncertain."
      : station === 2 && !result.camp_supported ? "The upstream signal is unresolved, so the output remains uncertain."
      : selected[1]!;
    const cell = cellArt(station, agent, result);
    const visual = encounter.effect === "relay"
      ? `<div class="instrument iso" data-theme="light">${relayArt(station).svg}</div><div class="linked-cell">${cell}</div>`
      : whole ? organRoute(scenario, 2, true) + `<div class="whole-cell">${cell}</div>` : cell;
    const controls = `<div class="role-readout" aria-live="polite"><strong>${selected[0]}</strong><p>${explanation}</p></div>
      ${encounter.effect === "cell" ? cellControls(result) : `<p class="effect-note">Signal ${result.exposure} · receptor ${result.receptor} · glucose ${result.glucose}</p>`}
      ${station === 2 ? finish("learn-station", "Replay") : stepButton(station === 0 ? "Follow the relay" : "Inspect insulin release", "learn-station", `data-value="${station+1}"`)}`;
    const boundary = whole ? "The cell response cannot predict blood glucose, appetite or weight." :
      encounter.effect === "relay" ? "Numbered stops show explanation order. The relay is an analogy." :
      "Schematic · Cell machinery assumed available. Dashed lines mark missing context.";
    return { visual, controls, boundary, claims: signalStep?.claim_ids ?? [] };
  }
  if (encounter.effect === "journey") {
    const stop = Math.min(2, s.view.step_index);
    const step = scenario.steps[stop]!;
    const roles = scenario.route === "endogenous"
      ? [["Gut · release", "After nutrients arrive, intestinal L cells release GLP-1."], ["Blood · transport", "Blood carries GLP-1. The enzyme DPP-4 can inactivate it along the way."]]
      : scenario.route === "oral"
        ? [["Stomach · uptake", "SNAC helps the tablet’s semaglutide enter through the stomach."], ["Blood · transport", "Absorbed semaglutide enters circulation."]]
        : [["Under the skin · injection", "Semaglutide enters the blood gradually."], ["Blood · transport", "Blood carries the absorbed semaglutide."]];
    const role = stop === 2 ? ["Pancreas · beta cell", "Look inside a beta cell to test what the signal needs."] : roles[stop]!;
    return { visual: organRoute(scenario, stop),
      controls: `<div class="role-readout" aria-live="polite"><strong>${e(role[0])}</strong><p>${e(role[1])}</p></div>${stop === 2 ? finish("learn-stop","Replay") : stepButton(stop === 0 ? "Follow into blood" : "Find the beta cell", "learn-stop", `data-value="${stop+1}"`)}`,
      boundary: "Separate teaching models · schematic route · sizes and travel time unmeasured.",
      claims: stop === 2 ? ["c_selectivity", ...step.claim_ids] : stop === 1 && scenario.route === "endogenous" ? ["c_native_inactivation", ...step.claim_ids] : step.claim_ids };
  }
  const model = scenario.persistence;
  const sample = selectedSample(model, s.view.day);
  if (!model || !sample) return { visual: organRoute(scenario, 0, true), controls: `<div class="unavailable" role="status"><strong>No numerical curve for ${e(scenario.label)}.</strong><p>${scenario.agent_id === "native_glp1" ? "The native-peptide case has no fitted time model here." : "Precomputed samples are missing from this bundle."} Missing output is not zero.</p>${scenario.agent_id === "native_glp1" ? stepButton("Use injected semaglutide", "learn-case", 'data-id="injection"') : stepButton("Retry world data", "learn-retry")}<p>${scenario.agent_id === "native_glp1" ? "This changes the molecule and starts a separate post-entry teaching example. Your detour return keeps the original case." : "Retry retains your case, question and return path."}</p></div>`, boundary: "No native-to-drug time conversion is made.", claims: ["c_native_inactivation"] };
  if (encounter.effect === "entry") {
    const other = world.scenarios.find(x => x.id === (scenario.id === "oral" ? "injection" : "oral"));
    return { visual: organRoute(scenario, 0, true) + `<div class="comparison-chart">${curveArt(model, sample.day, other?.persistence)}</div><p class="diagram-key"><span>━━ Injection</span><span>┄ Oral + SNAC</span>Both normalized tails overlap at day ${sample.day}.</p>`,
      controls: `<fieldset class="case-choice"><legend>Entry formulation</legend>${["injection", "oral"].map(id => `<button data-action="learn-case" data-id="${id}" aria-pressed="${scenario.id === id}">${id === "oral" ? "Oral + SNAC" : "Injection"}</button>`).join("")}</fieldset><div class="role-readout" aria-live="polite"><strong>${e(scenario.steps[1]!.label)}</strong><p>${e(scenario.steps[1]!.description)}</p></div><p class="effect-note">Same semaglutide, same day ${sample.day}, same normalized fraction: ${percent(sample.fraction)}. The curves omit absorption.</p>`,
      boundary: "Equal normalized fractions do not mean equal absorbed amounts, doses or clinical effects. The clock starts after systemic entry, not swallowing or injection.", claims: scenario.steps[1]!.claim_ids };
  }
  return { visual: `<div data-learning-curve>${curveArt(model, sample.day)}</div><details class="instrument-detail" data-disclosure="gauge"><summary>Read the same amount on a gauge</summary><div class="instrument iso" data-theme="light">${gaugeArt(sample.fraction).svg}</div><p>The dark index line touches the numbered scale. The raised carriage carries that index.</p></details>`,
    controls: `<div class="learning-time-controls"><div class="sample-readout"><output id="sample-result" for="learn-day"><strong>${percent(sample.fraction)}</strong><span>remaining at day ${sample.day}</span></output></div><label class="time-label" for="learn-day">Days after entry into blood</label><input type="range" id="learn-day" min="0" max="${model.points.length - 1}" step="1" value="${model.points.indexOf(sample)}" aria-describedby="learning-boundary" aria-valuetext="Day ${sample.day}, ${percent(sample.fraction)} remaining"/></div><p class="effect-note">The starting amount stays normalized to 100%. The day and remaining fraction change together.</p>`,
    boundary: "Precomputed teaching model · day 0–28 after entry. No absorption, repeat doses, clinical concentration or duration of effect is predicted.", claims: model.claim_ids };
}
