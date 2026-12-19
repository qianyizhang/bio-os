import type { WorldBundle } from "../generated/world";
import { curriculum } from "./learning-curriculum.ts";
import { effectContent, escapeHtml as e } from "./learning-effects.ts";
import { signalStation, scenarioFor, type LearningSession } from "./learning-session.ts";

export function readingContent(s: LearningSession, world: WorldBundle) {
  const encounter = curriculum.encounters[s.encounter]!;
  const route = curriculum.routes[s.route]!;
  const index = route.encounters.indexOf(encounter.id);
  const effect = effectContent(encounter, s, world);
  const prior = s.returns.at(-1);
  const neighbors = curriculum.relationships.filter(x => x.from === encounter.id);
  const next = route.encounters[index + 1];
  const finished = encounter.id === "origin" ? s.view.step_index >= 2 :
    ["cell", "relay", "whole"].includes(encounter.id) && signalStation(s, world) === 2;
  const stories = Object.values(curriculum.routes).filter(r => r.id !== s.route &&
    !neighbors.some(link => link.route === r.id && link.to === r.encounters[0]));
  const previous = index > 0 ? route.encounters[index - 1] : undefined;
  return `<div class="learning-context"><span>${e(scenarioFor(s, world).label)} <span aria-hidden="true">/</span> ${e(encounter.focus.lens)} · ${e(encounter.focus.scale)} scale</span>${prior ? `<button data-action="learn-return">← Return to ${e(curriculum.encounters[prior.encounter]!.label)}</button>` : ""}</div>
    <nav class="route-map" aria-label="Current story: ${e(route.label)}">${route.encounters.map((id, i) => `<button data-action="learn-jump" data-id="${id}" ${id === s.encounter ? 'aria-current="step"' : ""}><span>${i + 1}</span>${e(curriculum.encounters[id]!.label)}</button>`).join('<span class="map-connector" aria-hidden="true">→</span>')}</nav>
    ${s.notice ? `<p class="case-notice" role="status">${e(s.notice)}</p>` : ""}
    <article class="learning-encounter" aria-labelledby="chapter-title">
      <header><p class="chapter-kicker">${e(route.label)}${index < 0 ? " / OPTIONAL DETOUR" : ""}</p><h1 id="chapter-title" tabindex="-1">${e(encounter.question)}</h1><p class="learning-role">${e(encounter.role)}</p></header>
      <div class="learning-experiment" data-effect="${encounter.effect}"><figure class="learning-figure" id="learning-visual">${s.disclosures.includes("gauge") ? effect.visual.replace('class="instrument-detail"', 'class="instrument-detail" open') : effect.visual}</figure><div class="learning-controls" id="learning-controls">${effect.controls}</div></div>
      <div class="learning-evidence"><p id="learning-boundary">${e(effect.boundary)}</p><button data-action="chapter-sources">Sources for this question ↗</button></div>
    </article>
    <nav class="learning-onward" aria-label="Continue or return">${previous ? `<button data-action="learn-prev">← ${e(curriculum.encounters[previous]!.label)}</button>` : '<span></span>'}${finished ? "" : next && index >= 0 ? `<button data-action="learn-next">Continue: ${e(curriculum.encounters[next]!.label)} →</button>` : prior ? '<button data-action="learn-return">Return to your question →</button>' : '<button data-action="explorer">Explore this context in the world →</button>'}</nav>
    <details class="nearby-questions" data-disclosure="nearby" ${s.disclosures.includes("nearby") ? "open" : ""}><summary>Nearby questions & other stories</summary><div class="nearby-links">${neighbors.map((link, i) => `<button data-action="learn-branch" data-id="${i}">${e(link.label)} <span>→</span></button>`).join("")}</div><div class="story-options">${stories.map(r => `<button data-action="learn-route" data-id="${r.id}"><strong>${e(r.label)}</strong><span>${e(r.reason)}</span></button>`).join("")}</div><p>Return restores your place. Notes stay saved.</p></details>
    <footer class="reading-foot"><span>GLP-1 WORLD / ${e(world.world.revision)}</span><span><a href="/">Open atlas</a> · <a href="${import.meta.env.BASE_URL}licenses/organs.txt">3D credits</a> · <a href="${import.meta.env.BASE_URL}licenses/anatomy.txt">Anatomy instrument license</a></span></footer>`;
}

export function encounterClaims(s: LearningSession, world: WorldBundle): string[] {
  const encounter = curriculum.encounters[s.encounter]!;
  const scenario = scenarioFor(s, world);
  const active = effectContent(encounter, s, world).claims;
  const related = encounter.id === "origin" || encounter.id === "whole" ? scenario.steps[0]!.claim_ids : [];
  const comparison = ["entry", "persistence"].includes(encounter.effect);
  const extra = comparison && !scenario.persistence ? [] : encounter.claims;
  return [...new Set([...active, ...related, ...extra])];
}
