import {
  dim,
  dot,
  evidence,
  fade,
  g,
  gold,
  hb,
  heart,
  hit,
  ink,
  inspect,
  line,
  mint,
  oxygen,
  path,
  rect,
  repeat,
  rose,
  sky,
  text,
  white,
  arrow,
  type Painter,
  type Scene,
} from "./drawing.ts";
import { echoSlice } from "./surfaces.ts";
import { pillGroup } from "./ui.ts";
import type { TransportKey } from "./catalog.ts";

const labels: Record<TransportKey, [string, string]> = {
  ejected_percent: ["Ejected", "%"],
  filling_ml: ["Filled", " mL"],
  beats_per_min: ["Rate", " bpm"],
  hemoglobin_g_dl: ["Hemoglobin", " g/dL"],
  saturation_percent: ["Saturation", "%"],
};
function controls({ c, frame }: Scene, keys: TransportKey[]) {
  const sample = c.sample(frame.settings.transport);
  return keys
    .map((key) => {
      const [label, unit] = labels[key];
      const values = Array.from(new Set(c.atlas.transport.map((s) => s[key])));
      return pillGroup(
        label,
        "sample:" + key,
        values.map((v) => [v, v + unit]),
        sample[key],
      );
    })
    .join("");
}
const quantity = (x: number, y: number, value: string, label: string, tint: string) =>
  text(x, y, value, tint, 34, "middle", 620) + text(x, y + 33, label, dim, 18);

export const pump: Painter = (scene) => {
  const { c, frame, index } = scene;
  const s = c.sample(frame.settings.transport);
  const {
    filling_ml: filled,
    ejected_percent: fraction,
    beats_per_min: beats,
    flow_l_min: flow,
    stroke_ml: stroke,
  } = s;
  return {
    art:
      inspect("heart", "the heart", heart(158, 162, 1.1)) +
      evidence(
        "ejection",
        "ejection fraction",
        rect(321, 102, 307, 95, "#416174", 12) +
          rect(321, 102, (307 * fraction) / 100, 95, "#ee8a72", 12) +
          text(322, 77, filled + " mL before contraction", white, 22, "start") +
          text(321 + (307 * fraction) / 200, 155, fraction + "% out", ink, 22, "middle", 650) +
          text(637 - (307 * (1 - fraction / 100)) / 2, 155, "Left", white, 20) +
          path("M321 215v14h" + (307 * fraction) / 100 + "v-14", rose, 2) +
          text(321 + (307 * fraction) / 200, 259, stroke + " mL", rose, 23, "middle", 620),
      ) +
      line(44, 303, 714, 303, "#ffffff36") +
      hit("step:beat", "Inspect a single beat", quantity(142, 366, stroke + " mL", "Per beat", rose)) +
      (index === 1
        ? evidence(
            "flow",
            "flow per minute",
            text(248, 366, "×", dim, 25) +
              quantity(353, 366, beats + " bpm", "Heart rate", sky) +
              text(474, 366, "=", dim, 26),
          ) +
          hit(
            "q:delivery:minute",
            "Carry flow to oxygen delivery",
            quantity(601, 366, flow + " L/min", "Cardiac output  →", mint),
          )
        : hit(
            "step:minute",
            "Calculate per minute",
            arrow("M279 362H409", gold) + text(557, 369, "How much per minute?", gold, 20),
          )),
    controls: controls(
      scene,
      index ? ["filling_ml", "ejected_percent", "beats_per_min"] : ["filling_ml", "ejected_percent"],
    ),
    status: index
      ? `${stroke} mL per beat at ${beats} beats per minute gives ${flow} L/min.`
      : `${stroke} mL ejected per beat.`,
    credit: "Teaching values · Forward flow",
  };
};

export const delivery: Painter = (scene) => {
  const { c, frame, index } = scene;
  const sample = c.sample(frame.settings.transport);
  const {
    hemoglobin_g_dl: concentration,
    saturation_percent: saturation,
    bound_ml_l: content,
    delivery_ml_min: delivery,
    flow_l_min: flow,
  } = sample;
  const count = concentration === 15 ? 15 : 10;
  const carriers = repeat(15, (i) => {
    const x = 110 + (i % 5) * 62,
      y = 105 + Math.floor(i / 5) * 59;
    return i >= count ? dot(x, y, 20, "none", "#3a5561", 1.4) : hb(x, y, 0.94);
  });
  const sites = repeat(10, (i) => {
    const x = 477 + (i % 5) * 42,
      y = 128 + Math.floor(i / 5) * 57;
    return dot(x, y, 18, "#163749", "#95b8c7", 1.5) + (i === 9 && saturation === 90 ? "" : oxygen(x, y, 0.88));
  });
  return {
    art:
      inspect(
        "hemoglobin",
        "hemoglobin concentration",
        carriers + text(230, 52, concentration + " g/dL hemoglobin", white, 21),
      ) +
      inspect("saturation", "saturation", text(561, 52, saturation + "% occupied", white, 21) + sites) +
      line(48, 274, 712, 274, "#ffffff36") +
      (index
        ? evidence("delivery", "oxygen content", quantity(147, 340, content + " mL/L", "Bound oxygen", rose)) +
          text(266, 341, "×", dim, 24) +
          hit(
            "q:pump:minute",
            "Change flow at the heart",
            quantity(376, 340, flow + " L/min", "Flow · Change ↗", sky),
          ) +
          text(474, 341, "=", dim, 24) +
          evidence("delivery", "delivery per minute", quantity(606, 340, delivery + " mL", "Delivered per min", mint))
        : evidence("delivery", "oxygen content", quantity(228, 342, content + " mL/L", "Bound oxygen content", mint)) +
          hit(
            "step:minute",
            "Include blood flow",
            arrow("M361 344H440", gold) + text(576, 351, "Include blood flow", gold, 21),
          )) +
      text(380, 435, "Each side illustrates a different quantity.", dim, 17),
    controls: controls(
      scene,
      index ? ["hemoglobin_g_dl", "saturation_percent", "beats_per_min"] : ["hemoglobin_g_dl", "saturation_percent"],
    ),
    status: index
      ? `${content} mL/L at ${flow} L/min gives ${delivery} mL of bound oxygen per minute.`
      : `${content} mL of bound oxygen per liter.`,
    credit: "Teaching values · Arterial blood",
  };
};

export const echo: Painter = ({ index }) => {
  const view = (x: number, cut: boolean) =>
    g(
      x,
      224,
      1,
      rect(-161, -162, 322, 276, "#0a1929", 12, "#315165") +
        echoSlice(0, -11, 1.15, cut) +
        (index
          ? cut
            ? g(0, -24, 1.15, path("M4-78Q-10-80-19-56Q-33-25-29 11L28 10L29-1", rose, 2.6), -6) +
              text(31, -59, "?", gold, 33)
            : g(0, -22.5, 1.15, path("M5 -64Q31-88 58-2L45 13L5 5Z", mint, 2.5), -10)
          : "") +
        text(0, 151, cut ? "Apical two-chamber" : "Apical four-chamber", white, 20) +
        (index ? text(0, 187, cut ? "Missing border" : "Illustrative outline", cut ? gold : mint) : ""),
    );
  return {
    art:
      text(380, 33, "Two schematic apical windows", white, 22) +
      inspect("heart", "heart", view(192, false)) +
      hit(index ? "claim:c_echo" : "step:measure", "Check the boundary", view(568, true)) +
      fade(index ? 1 : 0, text(380, 446, "Biplane measurement withheld", gold, 19)),
    status: index ? "No measurement is reported from these drawings." : "Can both outlines be traced?",
    credit: "Drawings · No acquired image",
  };
};
