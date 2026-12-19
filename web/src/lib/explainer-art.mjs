// Dimensions are for the teaching instruments only. They do not represent biology.
import * as k from "../vendor/anatomy/iso-kit.mjs";

export { ISO_CSS } from "../vendor/anatomy/iso-kit.mjs";

const width = 640;
const height = 328;
const bed = { x: 0, y: 0, w: 274, d: 114, r: 6 };
const camera = (top) => k.fitProjection(k.boxCorners(bed, -17, top), width, height, {
  pad: 21, azimuth: 64, elevation: 38,
});
const plan = (x, y, w, d, r = 1.8) => ({ x, y, w, d, r });

function drawing(P) {
  const top = (box, z) => k.lineSvg(k.planOutline(box, z, P), { tone: "lo" });
  const solid = (box, z, h, tone = "mid", className) =>
    k.solidSvg(k.slabOf(box, z, h, P, 6, Math.min(0.7, h / 3)), { tone, className });
  const screw = (x, y, z, radius = 1.65) =>
    k.lineSvg(k.ring(x, y, radius, z, P, 16), { tone: "mid" }) +
    k.dotsSvg([k.iso([x, y, z], P)], { size: radius * .44, tone: "hi" });
  const screws = (box, z, inset = 4) =>
    k.corners(box, inset).map(([x, y]) => screw(x, y, z)).join("");
  const face = (x, y, z, label, size) =>
    k.faceTextSvg(k.topMatrix([x, y], z, P), label, { size, tone: "hi", anchor: "middle" });
  const plaque = (box, label, size) => solid(box, 0, 1.2, "lo", "plaque") +
    screws(box, 1.2, 3) + face(box.x + box.w / 2, box.y + box.d * .67, 1.2, label, size);
  const base = () => {
    const feet = k.corners(bed, 13)
      .sort((a, b) => k.depthOf([...a, 0], P) - k.depthOf([...b, 0], P))
      .map(([x, y]) => solid(plan(x - 8, y - 7, 16, 14), -16, 5, "lo"));
    return [
      `<path class="iso-halo" d="${k.haloOf(bed, -16, 3, P)}"/>`,
      ...feet, solid(bed, -11, 11, "mid", "bed"),
      top(k.insetPlan(bed, 5), 0), screws(bed, 0, 10),
    ].join("");
  };
  // The carriage only travels along the fixed rail. SVG offsets are precomputed.
  const offset = (x) => k.axisVector(P, [x, 0, 0]).map(n => n.toFixed(3)).join(" ");
  const carriage = (art, x) => {
    const [dx, dy] = offset(x).split(" ");
    return `<g class="carriage" style="translate:${dx}px ${dy}px">${art}</g>`;
  };
  const wrap = (label, body) => k.figureSvg({ width, height, label, body });
  return { top, solid, screw, screws, face, plaque, base, offset, carriage, wrap };
}

export function relayArt(initial) {
  const P = camera(27);
  const d = drawing(P);
  const stops = [53, 137, 221];
  const modules = stops.map((x, i) => {
    const mount = plan(x - 33, 17, 66, 47, 3);
    const caseTop = plan(x - 27, 23, 54, 35, 3);
    const badge = plan(x - 14, 28, 28, 13);
    const slots = [x - 13, x - 5, x + 3, x + 11].map(a => {
      const slot = plan(a, 46, 3, 8, 1);
      return d.solid(slot, 23, .4, "mid", "vent");
    }).join("");
    return `<g data-station="${i}" ${i === initial ? "data-active" : ""}>${[
      d.solid(mount, 0, 3), d.screws(mount, 3),
      d.solid(caseTop, 3, 20, "mid", "housing"),
      d.top(k.insetPlan(caseTop, 2), 23),
      d.solid(badge, 23, .8, "mid", "relay-badge"),
      d.face(x, 37.5, 23.8, `0${i + 1}`, 8),
      slots,
    ].join("")}</g>`;
  });
  const mount = plan(22, 74, 230, 21, 3);
  const rail = plan(27, 80, 220, 8);
  const stopsArt = [23, 245].map(x => d.solid(plan(x, 77, 6, 14), 3, 6, "mid")).join("");
  const shoe = plan(-9, 77, 18, 14);
  const head = plan(-6, 78, 12, 12);
  const marker = d.solid(shoe, 7, 3, "hi", "probe") +
    d.screw(-7.5, 84, 10, 1.1) + d.screw(7.5, 84, 10, 1.1) +
    d.solid(head, 10, 4, "hi", "probe");
  return {
    svg: d.wrap("Mechanical analogy: a scanner slides along a rail beneath three numbered relay stations. The chosen station is highlighted.", [
      d.base(), ...modules,
      d.solid(mount, 0, 3), d.screws(mount, 3), d.solid(rail, 3, 4), stopsArt,
      d.carriage(marker, stops[initial]),
      d.plaque(plan(97, 99, 80, 10), "SIGNAL RELAY", 4.4),
    ]),
    poses: stops.map(d.offset),
  };
}

export function gaugeArt(initialFraction) {
  const P = camera(32);
  const d = drawing(P);
  const start = 35;
  const span = 204;
  const pos = (fraction) => start + span * fraction;
  const scale = plan(21, 28, 232, 29, 2);
  const mount = plan(21, 59, 232, 26, 3);
  const rail = plan(28, 67, 218, 9);
  const ticks = Array.from({ length: 21 }, (_, i) => {
    const x = pos(i / 20);
    return k.lineSvg(k.lineOnTop([x, 54], [x, i % 5 ? 50 : 46], 3, P), {
      tone: i % 5 ? "mid" : "hi", className: "gauge-tick",
    });
  });
  const tickEdges = [46, 54].map(y =>
    k.lineSvg(k.lineOnTop([start, y], [pos(1), y], 3, P), { tone: "mid" }),
  );
  const labels = [0, .25, .5, .75, 1].map(n => d.face(pos(n), 41, 3, String(100 * n), 8));
  const ends = [22, 246].map(x => {
    const box = plan(x, 63, 7, 17);
    return d.solid(box, 3, 10, "mid") + d.screw(x + 3.5, 67, 13) + d.screw(x + 3.5, 76, 13);
  });
  const shoe = plan(-6, 63, 12, 17);
  const shoulder = plan(-5, 64, 10, 15);
  const pointer = k.solidSvg(k.extrude([[-3.6, 64], [0, 56], [3.6, 64]], 11, 3, P), {
    tone: "hi", className: "probe",
  });
  // Read the fraction on the scale's plane, not at the elevated carriage tip.
  // Both this index and each fixed tick use the same x coordinate/projection.
  const index = k.lineSvg(k.lineOnTop([0, 44], [0, 55], 3, P), {
    tone: "hi", className: "gauge-index",
  });
  const lead = k.lineSvg(k.segment([0, 56, 14], [0, 55, 3], P), { tone: "hi" });
  const marker = d.solid(shoe, 8, 3, "hi", "probe") + d.solid(shoulder, 11, 3, "hi", "probe") + pointer + lead + index;
  const collars = [42, 80, 118, 156, 194, 232].map(x => {
    const box = plan(x - 3, 79, 6, 5, .5);
    return d.solid(box, 3, 1.4, "lo") + d.screw(x, 81.5, 4.4, 1.25);
  });
  return {
    svg: d.wrap("Mechanical analogy: a dark index on the numbered scale reads the fraction remaining. A raised carriage moves with it.", [
      d.base(), d.plaque(plan(94, 10, 86, 13), "REMAINING / %", 5.4),
      d.solid(scale, 0, 3, "mid", "scale-bed"),
      ...tickEdges, ...ticks, ...labels,
      d.solid(mount, 0, 3), d.solid(rail, 3, 5), ...collars, ...ends,
      d.carriage(marker, pos(initialFraction)),
      d.plaque(plan(92, 93, 90, 12), "PERSISTENCE GAUGE", 4.6),
    ]),
    pose: (fraction) => d.offset(pos(fraction)),
  };
}
