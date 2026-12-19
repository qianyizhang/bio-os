import { e } from "./ui.ts";
import type { Catalog, Frame } from "./catalog.ts";
import type { Investigation, Step } from "../generated/atlas";

export type Point = [number, number, number];
export type Structures = {
  traces: Point[][];
  metals: Point[];
  oxygen: Point[];
  contact: [string, number, number, number][];
  strokes: [number, number][];
  distance: number;
  subunits: Point[][];
};
export type Scene = {
  c: Catalog;
  frame: Frame;
  q: Investigation;
  step: Step;
  index: number;
  structures: Structures;
};
export type Diagram = { art: string; controls?: string; status?: string; credit?: string };
export type Painter = (scene: Scene) => Diagram;

export const ink = "#09212d",
  white = "#f2f7f0",
  dim = "#a3c1cb",
  mint = "#78ead1",
  sky = "#8bcff7",
  rose = "#ff9187",
  gold = "#ffd38c",
  lilac = "#c5b3f3";
export const repeat = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join("");
export const g = (x: number, y: number, s: number, body: string, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`;
export const fade = (opacity: number, body: string) => `<g opacity="${opacity}">${body}</g>`;
export const path = (d: string, color = "none", width = 1, fill = "none", extra = "") =>
  `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="${fill}" ${extra}/>`;
export const line = (x: number, y: number, u: number, v: number, col = dim, w = 1) =>
  path(`M${x} ${y}L${u} ${v}`, col, w);
export const dot = (x: number, y: number, r: number, fill: string, col = "none", w = 1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${col}" stroke-width="${w}"/>`;
export const ellipse = (x: number, y: number, rx: number, ry: number, fill: string, col = "none", w = 1) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${col}" stroke-width="${w}"/>`;
export const rect = (x: number, y: number, w: number, h: number, fill: string, r = 6, col = "none") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${col}"/>`;
export const text = (
  x: number,
  y: number,
  str: string | number,
  color = white,
  size = 20,
  anchor = "middle",
  bold = 500,
) =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${bold}" text-anchor="${anchor}">${e(str)}</text>`;
export const hit = (action: string, label: string, content: string) =>
  `<g role="button" tabindex="0" aria-label="${e(label)}" class="target" data-go="${e(action)}"><title>${e(label)}</title>${content}</g>`;
export const inspect = (id: string, label: string, body: string) => hit("entity:" + id, "Inspect " + label, body);
export const evidence = (id: string, label: string, body: string) =>
  hit("claim:c_" + id, "Evidence for " + label, body);
export const callout = (x: number, y: number, u: number, v: number, label: string, col = white) => {
  const side = u > x ? 1 : -1;
  return (
    path(`M${x} ${y}L${u - side * 15} ${v}H${u}`, col, 1.5) +
    dot(x, y, 4, col) +
    text(u + side * 7, v + 6, label, col, 19, side === 1 ? "start" : "end")
  );
};
export const arrow = (d: string, color = mint, w = 3) =>
  path(d, color, w, "none", `marker-end="url(#${color === gold ? "amber" : "aqua"}Arrow)"`);
export const dashed = (d: string, col = dim, w = 2) => path(d, col, w, "none", 'stroke-dasharray="4 7"');
export const grad = (id: string, a: string, b: string, c: string) =>
  `<radialGradient id="${id}" cx="30%" cy="22%" r="81%"><stop stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
export const paint = (id: string) => "url(#" + id + ")";
const marker = (id: string, color: string) =>
  `<marker id="${id}Arrow" viewBox="0 0 8 8" markerWidth="7" markerHeight="7" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8L2 4Z" fill="${color}"/></marker>`;
const defs =
  grad("disc", "#ffae90", "#e65851", "#8a1932") +
  grad("dip", "#782038", "#ac323e", "#f06358") +
  grad("cell", "#43667b", "#234a61", "#0d3148") +
  grad("nucleus", "#ab92d1", "#8267ae", "#48396e") +
  grad("sugar", "#fff4c3", "#ffc261", "#aa5b22") +
  grad("gas", "#ffd6c5", "#f66d66", "#9a1941") +
  grad("iron", "#ffffd6", "#ffc051", "#9b4923") +
  grad("pearl", "#e7ffff", "#83dacb", "#208795") +
  grad("tissue", "#f7ab90", "#d26971", "#702744") +
  grad("air", "#265a75", "#204562", "#162e47") +
  marker("amber", gold) +
  marker("aqua", mint);
export const plate = (label: string, body: string, w = 760, h = 460, extra = "") =>
  `<svg class="plate ${extra}" viewBox="0 0 ${w} ${h}" role="group" aria-label="${e(label)}" stroke-linejoin="round" stroke-linecap="round"><defs>${defs}</defs>${body}</svg>`;
export const ruler = (length: number, label: string, x = 35, y = 425) =>
  g(x, y, 1, path(`M0 -6v12M0 0H${length}m0 -6v12`, white, 3) + text(length + 12, 6, label, white, 18, "start"));
export const drift = (body: string, seconds = 6, phase = 0) =>
  `<g class="drift" style="animation-duration:${seconds}s;animation-delay:-${phase}s">${body}</g>`;
export const flow = (d: string, color = gold, width = 5) =>
  path(d, color, width, "none", 'class="trace" stroke-dasharray="2 24"');
export const rbc = (x: number, y: number, size = 1, angle = 0) =>
  g(
    x,
    y,
    size,
    ellipse(0, 7, 65, 46, "#701936") +
      ellipse(0, 0, 66, 46, paint("disc"), "#ec6758", 1) +
      ellipse(1, 1, 37, 23, paint("dip")) +
      path("M-51 -19Q-33 -42 6 -40", "#ffceac95", 3) +
      path("M-30 9Q-6 29 24 15", "#ff997a60", 2),
    angle,
  );
export const oxygen = (x: number, y: number, size = 1, angle = 0) =>
  g(x, y, size, dot(7, 3, 10, paint("gas")) + dot(-6, -4, 10.5, paint("gas")), angle);
export const glucose = (x: number, y: number, size = 1) =>
  g(x, y, size, path("M0 -11L10 -5V5L0 11L-10 5V-5Z", "#ffd88b", 1, paint("sugar")));
export const hb = (x: number, y: number, size = 1, marked = false) =>
  g(
    x,
    y,
    size,
    dot(-10, -8, 13, "#7abebd") +
      dot(10, -8, 13, "#e18a99") +
      dot(-10, 11, 13, "#cf647d") +
      dot(10, 11, 13, paint("pearl")) +
      (marked ? glucose(24, -15, 0.92) : ""),
  );
export const kidney = (x: number, y: number, size = 1) =>
  g(
    x,
    y,
    size,
    path("M21-18C53-57 4-84-32-48C-66-15-45 71-6 66Q33 65 11 27Q-5 4 21-18Z", rose, 1.6, paint("tissue")) +
      path("M6-17Q-25 1 7 31", "#8e4055", 6) +
      path("M-3 2Q26 4 34 27T52 66", gold, 4),
  );
export const heart = (x: number, y: number, s = 1) =>
  g(
    x,
    y,
    s,
    path("M-36-24Q-61-79-31-88C-13-94-15-63-7-49Q-13-96 18-94C61-97 77-48 46-43", rose, 18) +
      path("M-49-23Q-93-56-96-9Q-99 58 62 109Q97 110 82 28C74-44 43-66-14-37Z", "#f7968c", 2, paint("tissue")) +
      path("M-22-46C-31-18-7 1 13 28L29 78M6 18Q47 30 65 47M-4 4Q-19 21-42 18", "#f0b478", 3) +
      path("M-45-32Q-30-75 61-61", "#90bed6", 15),
    -10,
  );
export const nucleus = (x: number, y: number, s = 1) =>
  g(
    x,
    y,
    s,
    dot(0, 0, 66, paint("nucleus"), lilac, 2) +
      dot(-12, -16, 16, "#523f73") +
      repeat(18, (i) => g(0, 0, 1, dot(56, 0, 3, "#dcd1fc8c"), i * 20)),
  );
export const precursor = (x: number, y: number, radius: number, nucleated = true) =>
  g(
    x,
    y,
    radius / 150,
    dot(0, 0, 150, paint("cell"), "#86c6d9", 3) +
      repeat(26, (i) => {
        const a = i * 2.4,
          r = 80 + (i % 6) * 10;
        return dot(r * Math.cos(a), r * Math.sin(a), 3 + (i % 3), i % 2 ? "#eca99499" : "#99efe294");
      }) +
      (nucleated ? nucleus(-18, 5, 1.04) : ""),
  );
