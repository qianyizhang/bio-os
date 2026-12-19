import type { SignalCase, Scenario } from "../generated/world";
import type { SignalInput } from "./learning-session.ts";

const blood = `<svg viewBox="0 0 160 160" aria-hidden="true">
  <defs>
    <linearGradient id="vessel" x2="0" y2="1"><stop stop-color="#a64a45"/><stop offset=".35" stop-color="#ffcab2"/><stop offset=".8" stop-color="#df8168"/><stop offset="1" stop-color="#9d403a"/></linearGradient>
    <radialGradient id="disc"><stop stop-color="#992e30"/><stop offset=".68" stop-color="#e36250"/><stop offset="1" stop-color="#ab3830"/></radialGradient>
  </defs>
  <g transform="rotate(-14 80 80)"><path d="M15 43H142V117H15Z" fill="url(#vessel)"/>
  <ellipse cx="142" cy="80" rx="13" ry="37" fill="#9f4039" stroke="#f6ac8d" stroke-width="5"/>
  <ellipse cx="15" cy="80" rx="10" ry="37" fill="url(#vessel)"/>
  <g fill="url(#disc)"><ellipse cx="39" cy="87" rx="18" ry="11" transform="rotate(28 39 87)"/>
  <ellipse cx="78" cy="64" rx="18" ry="10" transform="rotate(-15 78 64)"/>
  <ellipse cx="107" cy="92" rx="19" ry="12" transform="rotate(30 107 92)"/></g>
  <g fill="#165b4c" stroke="#fff2d5" stroke-width="2"><circle cx="38" cy="61" r="5"/><circle cx="72" cy="94" r="5"/><circle cx="115" cy="66" r="5"/></g></g></svg>`;
const skin = `<svg viewBox="0 0 160 160" aria-hidden="true">
  <path fill="#e6b269" d="M10 78H150V127Q80 150 10 127Z"/>
  <path fill="#d88067" d="M10 48Q50 34 85 48T150 48V86Q110 101 80 86T10 86Z"/>
  <path fill="none" stroke="#994e3b" stroke-width="7" d="M10 48Q50 34 85 48T150 48"/>
  <circle cx="80" cy="108" r="9" fill="#165b4c" stroke="white" stroke-width="3"/></svg>`;

export function organRoute(scenario: Scenario, stop: number, compact = false) {
  const first = scenario.route === "endogenous" ? "gut" : scenario.route === "oral" ? "stomach" : "skin";
  const names = { gut: "Small intestine", stomach: "Stomach", skin: "Under skin", blood: "Blood", pancreas: "Pancreas" };
  const parts = [first, "blood", "pancreas"] as const;
  const active = parts[stop]!;
  const model = active !== "blood" && active !== "skin";
  return `<div class="organ-scene${compact ? " compact-route" : ""}">
    <div class="organ-bar"><span>${compact ? "Select a stop to explore" : "Drag organs · arrow keys"}</span>
    <button data-mesh-retry hidden data-action="retry-mesh">Retry 3D</button>
    ${model && !compact ? `<button data-reset="${active}" aria-label="Reset ${names[active]} rotation">↺ Reset</button><button data-action="inspect-organ" aria-pressed="false">Enlarge</button>` : ""}</div>
    <div class="organ-track">${parts.map((part, i) => `<button data-route-stop="${i}" class="${i === stop ? "is-current" : ""}" data-action="${compact ? "visit-stop" : "learn-stop"}" data-value="${i}" aria-label="${names[part]}" aria-pressed="${i === stop}">
      ${part === "blood" ? blood : part === "skin" ? skin : `<canvas width="300" height="300" data-mesh="${part}" aria-hidden="true"></canvas>`}
      <span class="organ-label">${names[part]}</span>
    </button>`).join("")}</div>
    <div class="signal-trail" aria-hidden="true"><i style="left:${(stop+.5)*100/3}%"></i></div>
    <div class="organ-caption">${scenario.route === "endogenous" ? "GLP-1" : "Semaglutide"} · ${["Entry", "In circulation", "Beta cell in the pancreas"][stop]}</div>
  </div>`;
}

export function cellControls(result: SignalCase) {
  const fields: [SignalInput,string,string][] = [
    ["exposure","Signal at cell","Available"], ["receptor","GLP-1 receptor","Available"], ["glucose","Glucose","Elevated"],
  ];
  return `<div class="assumptions">${fields.map(([key,title,known]) =>
    `<div role="group" aria-label="${title}"><span>${title}</span>${[known,"Unspecified"].map(label =>
      `<button data-action="signal-input" data-id="${key}" data-value="${label.toLowerCase()}" aria-pressed="${result[key] === label.toLowerCase()}">${label}</button>`).join("")}</div>`).join("")}</div>`;
}

export function cellArt(station: number, agent: string, result: SignalCase) {
  const supported = result.secretion === "potentiation_supported";
  const node = (index: number, name: string, x: number, y: number, known: boolean, art: string) =>
    `<g data-cell-stage="${index}" class="${station === index ? "is-current" : ""}" role="button" tabindex="0" aria-label="${name}, ${known ? "supported" : "not predicted"}" aria-pressed="${station === index}" data-action="learn-station" data-value="${index}" transform="translate(${x} ${y})">
      <circle r="53" fill="${known ? "#fffbeb" : "#f3f0e4"}" stroke="#6b8368" stroke-width="2" stroke-dasharray="${known ? "none" : "6 5"}"/>
      ${known ? art : '<text class="unknown" y="14">?</text>'}
      <text y="80">${index+1} · ${name}</text></g>`;
  const edge = (path: string, known: boolean) => `<path d="${path}" stroke="${known ? "#246451" : "#667665"}" stroke-width="4" fill="none" stroke-dasharray="${known ? "none" : "6 6"}" marker-end="url(#tip)"/>`;
  return `<div class="cell-scene">
    <svg class="learning-art" viewBox="0 0 600 340" aria-label="Beta cell signal pathway" role="group">
    <defs><marker id="tip" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path fill="#246451" d="M0 0L10 5L0 10Z"/></marker>
    <linearGradient id="cell-fill" x2="0" y2="1"><stop stop-color="#c8dac3"/><stop offset="1" stop-color="#e9eddc"/></linearGradient>
    <pattern id="membrane" width="15" height="24" patternUnits="userSpaceOnUse"><circle cx="7" cy="5" r="4" fill="#698f78"/><path d="M5 9V19M9 9V19" stroke="#698f78" stroke-width="2"/></pattern></defs>
    <rect x="0" y="96" width="600" height="244" fill="url(#cell-fill)"/><rect y="96" width="600" height="24" fill="url(#membrane)"/>
    <text x="302" y="80" class="cell-key">Cell surface</text>
    <text x="91" y="31">${agent}</text>
    ${edge("M91 40V61", result.exposure === "available")}
    ${edge("M149 132Q203 135 250 194", result.camp_supported)}
    ${edge("M350 194Q400 137 452 132", supported)}
    <text x="508" y="31">Glucose ${result.glucose === "elevated" ? "↑" : "?"}</text>
    ${edge("M508 40V61", result.glucose === "elevated")}
    ${node(0,"Receptor",91,120,result.receptor_supported,`<path d="M-26 -23Q0 10 26 -23L19 25Q0 42 -19 25Z" fill="#397864" stroke="#1e5543" stroke-width="3"/><circle cy="-23" r="12" fill="#bc6947"/>`)}
    ${node(1,"cAMP relay",300,222,result.camp_supported,`<g fill="#397864"><circle cx="-19" cy="-8" r="10"/><circle cx="12" cy="-22" r="9"/><circle cx="23" cy="9" r="10"/><circle cx="-9" cy="20" r="12"/></g>`)}
    ${node(2,"Insulin",508,120,supported,`<circle r="34" fill="#f5d4a4" stroke="#a45e40" stroke-width="2"/><path d="M0 18V-17M-15 -3L0 -18L15 -3" fill="none" stroke="#914828" stroke-width="6" stroke-linecap="round"/>`)}
    <text x="83" y="307" class="cell-key">Beta cell</text>
    </svg>
    <div class="signal-result" role="status" data-supported="${supported}"><strong>${supported ? "↑ Increased insulin release supported" : "? Insulin response not predicted"}</strong>
    <span>${supported ? "Amount unmodeled" : "Unknown ≠ zero"}</span></div></div>`;
}
