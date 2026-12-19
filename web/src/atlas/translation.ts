import {
  dim,
  dot,
  ellipse,
  g,
  gold,
  hit,
  ink,
  inspect,
  line,
  mint,
  path,
  rect,
  repeat,
  rose,
  sky,
  text,
  white,
  type Painter,
} from "./drawing.ts";
import { btn, e, icon } from "./ui.ts";
import type { TranslationExample } from "../generated/atlas";

const effect = {
  reference: "Reference",
  same: "Same chain",
  substitution: "Amino acid swap",
  early_stop: "Early stop",
};

function chain(example: TranslationExample, through: number, y: number, highlight: boolean) {
  return example.chain
    .slice(0, through)
    .map((name, i) => {
      const x = 250 + i * 95;
      const tone = i === 2 ? (highlight ? rose : gold) : mint;
      return (
        (i ? line(x - 61, y, x - 31, y, dim, 5) : "") +
        rect(x - 34, y - 22, 68, 44, tone, 22) +
        text(x, y + 7, name, ink, 20, "middle", 650)
      );
    })
    .join("");
}

export const codon: Painter = ({ c, frame, index }) => {
  const { codon: triplet, read } = frame.settings;
  const options = c.atlas.translations;
  const toy = options.find((t) => t.codon === triplet)!;
  const stop = read === toy.stop_index;
  const center = 137 + read * 121;
  const current = ["AUG", "GCU", triplet, "GGU", "UAA"];
  const active = current[read]!;
  const col = toy.outcome === "early_stop" ? rose : gold;
  const fragment = repeat(5, (i) => {
    const u = 137 + i * 121,
      inactive = i > toy.stop_index;
    return g(
      u,
      276,
      1,
      rect(-54, -25, 108, 50, i === 2 ? col : i === read ? "#cbf5e8" : "#18435a", 8) +
        repeat(3, (k) =>
          text(
            (k - 1) * 30,
            9,
            current[i]![k]!,
            inactive ? "#6f8894" : i === 2 || i === read ? ink : white,
            26,
            "middle",
            650,
          ),
        ) +
        (i === 2 && toy.changed_base
          ? line((toy.changed_base - 2) * 30 - 8, 16, (toy.changed_base - 2) * 30 + 8, 16, "#8c313e", 3)
          : ""),
    );
  });
  const atRibosome =
    inspect(
      "ribosome",
      "ribosome",
      g(
        center,
        270,
        1,
        path("M-68-19Q-90-53-66-89T-12-116Q21-150 53-112T66-34L50-17Z", "#7cc9c6", 2, "#347677") +
          ellipse(0, 41, 72, 31, "#466e87", sky, 2) +
          dot(35, -71, 21, "#569697") +
          dot(-32, -76, 27, "#41898a") +
          path("M-57 47Q3 69 58 44", "#98c3e1", 2),
      ),
    ) + line(center, stop ? 149 : 133, center, 106, stop ? "transparent" : mint, 3.5);
  const result = stop
    ? toy.outcome === "early_stop"
      ? "Early stop · chain released"
      : "Stop · chain released"
    : active + "  →  " + toy.chain[read];
  const choices = [1, 2, 3]
    .map((i) => {
      const set = options.filter((t) => t.changed_base === i);
      return `<div class="base-choice" role="group" aria-label="Change letter ${i}"><b>${i}</b>${set
        .map((t) => {
          const name = t.codon;
          return btn(
            "codon:" + name,
            name.slice(0, i - 1) + "<strong>" + name[i - 1] + "</strong>" + name.slice(i),
            "bases",
            name === triplet,
            name + " · " + t.meaning,
          );
        })
        .join("")}</div>`;
    })
    .join("");
  const changed = toy.outcome === "substitution";
  return {
    art:
      text(44, 36, stop ? "Released chain" : "Growing chain", mint, 19, "start") +
      text(714, 36, result, stop ? gold : white, 20, "end", 640) +
      chain(toy, read + 1, 84, changed) +
      atRibosome +
      inspect("mrna", "mRNA", line(62, 276, 692, 276, "#65899d", 6) + fragment) +
      text(45, 283, "5′", dim) +
      text(714, 283, "3′", dim) +
      (index === 1
        ? text(59, 401, "Original", dim, 20, "start") +
          chain(options.find((t) => t.outcome === "reference")!, 4, 394, false)
        : hit(
            "step:compare",
            "Compare with the original chain",
            text(380, 398, "Compare with the original chain →", mint, 21),
          )) +
      (toy.outcome === "early_stop" && stop ? text(613, 343, "Unread", dim, 18) : ""),
    controls: `<div class="codon-picks">${btn("codon:UAU", "UAU", "reference", triplet === "UAU", "UAU · Reset to original")}${choices}</div>
    <div class="read-control">${btn("replay", icon("play", 16) + " Replay", "small-action")}
      <input aria-label="Ribosome position" data-input="read" type="range" value="${read}" min="0" max="${toy.stop_index}" step="1"/>
      <output>${e(triplet)} · ${e(toy.meaning)} · ${effect[toy.outcome]}</output></div>`,
    credit: "Fictional fragment · Standard code",
  };
};
