import {
  arrow,
  callout,
  dashed,
  dim,
  dot,
  drift,
  ellipse,
  evidence,
  fade,
  flow,
  g,
  glucose,
  gold,
  hb,
  hit,
  ink,
  inspect,
  kidney,
  line,
  mint,
  oxygen,
  paint,
  path,
  precursor,
  rbc,
  rect,
  repeat,
  rose,
  sky,
  text,
  white,
  type Painter,
} from "./drawing.ts";
import { pillGroup } from "./ui.ts";

export const signal: Painter = ({ index }) => {
  const route = "M191 199C308 143 352 310 526 243";
  const make = hit(
    "step:sense",
    "Look at the kidney",
    kidney(140, 196, 1.36) +
      text(133, 348, "Kidney", white, 23, "middle", 600) +
      repeat(2, (i) => oxygen(79 + i * 40, 80 - i * 17, 0.75, -27)),
  );
  const bone =
    path(
      "M497 125C456 81 508 44 558 79Q597 120 627 113C689 91 696 157 651 174L627 301H542L543 182Q539 150 497 125Z",
      "#ffdfb8",
      2,
      "#c39471",
    ) +
    path("M516 106Q534 77 575 131L638 147L606 299H560L566 163Z", "#f8b19d", 1.3, "#7e394a") +
    repeat(19, (i) =>
      dot(585 + Math.sin(i * 2.41) * 20, 162 + ((i * 37) % 121), 5 + (i % 4), i % 2 ? rose : "#c95263", ink, 1),
    );
  const response = hit("step:respond", "Inspect red marrow", bone + text(588, 348, "Marrow", white, 23, "middle", 600));
  const travel = hit(
    "step:travel",
    "Follow EPO in the circulation",
    path(route, "#6e2943", 35) +
      path(route, "#a34250", 28) +
      flow(route, gold, 8) +
      text(349, 163, "EPO", gold, 27, "middle", 650) +
      arrow("M294 177Q339 182 385 219", gold),
  );
  const inset =
    dot(536, 219, 149, "#1c344b", mint, 2.5) +
    hit("q:division", "Follow a precursor", precursor(569, 243, 86)) +
    repeat(5, (i) => dot(436 + i * 17, 175 + Math.cos(i) * 14, 6, paint("sugar"))) +
    callout(514, 263, 372, 332, "Precursor", mint);
  return {
    art:
      fade(index === 0 ? 1 : 0.66, make) +
      (index === 2 ? "" : response) +
      (index === 2 ? inset : fade(index === 1 ? 1 : 0.68, travel)) +
      (index === 0
        ? evidence("epo", "oxygen sensing", callout(111, 86, 220, 74, "Low oxygen", rose))
        : index === 2
          ? inspect("epo", "erythropoietin", callout(452, 177, 362, 113, "EPO", gold))
          : text(361, 332, "Blood", rose)) +
      text(380, 419, ["Sense a shortage", "Carry the signal", "Support a developing cell"][index]!, mint, 22),
  };
};

function beaker(x: number, level: number, count: number) {
  return g(
    x,
    304,
    1,
    rect(-64, -level, 128, level, "#dfae6766", 7) +
      ellipse(0, -level, 64, 7, "#f2c674ab", gold, 1.4) +
      repeat(count, (i) => rbc(-40 + (i % 3) * 40 + Math.sin(i * 5) * 3, -23 - Math.floor(i / 3) * 26, 0.23, i * 19)) +
      path("M-66-206V-13Q-66 2-51 2H51Q66 2 66-13V-206", "#c1dfe7", 4) +
      repeat(7, (i) => line(52, -28 * (i + 1), 66, -28 * (i + 1), dim, 2)) +
      line(-55, -195, -55, -10, "#ffffff38", 9),
  );
}
export const altitude: Painter = ({ index }) => {
  const later = index === 1;
  return {
    art:
      fade(
        0.3,
        path("M0 291L159 79L219 153L316 56L471 257L544 163L621 227L696 125L760 221V318H0Z", sky, 2, "#17364f") +
          path("M247 126L316 56L391 152L318 115L305 138L291 110Z", "none", 1, "#c3ecf9"),
      ) +
      inspect(
        "hb_result",
        "hemoglobin concentration",
        beaker(173, 180, 12) + text(173, 352, "Starting sample", white),
      ) +
      hit(
        later ? "step:early" : "step:sustained",
        "Compare the two explanations",
        arrow("M310 231H447", gold) + text(380, 197, later ? "More red cells" : "Less plasma", gold, 21, "middle", 620),
      ) +
      evidence(
        later ? "epo" : "altitude",
        "adaptation",
        beaker(592, later ? 180 : 127, later ? 18 : 12) +
          text(592, 352, later ? "Later production" : "Earlier shift", white),
      ) +
      (!later ? dashed("M490 124H686") + arrow("M679 132V175", gold) : "") +
      text(
        380,
        421,
        later ? "Here, only the number of carriers changes." : "Same red cells, smaller volume.",
        mint,
        21,
      ),
  };
};

function ageCell(x: number, y: number, age: number, s: number, replacement = false) {
  return g(
    x,
    y,
    s,
    (replacement ? dot(0, 0, 65, "none", mint, 4) : "") +
      dot(0, 0, 58, paint("disc"), rose, 2) +
      dot(0, 0, 44, "#622637") +
      repeat(4, (i) => hb(-17 + (i % 2) * 33, -16 + Math.floor(i / 2) * 32, 0.62, i < age)),
  );
}
export function cellInset(age: "young" | "mixed" | "old"): string {
  const n = { young: 1, mixed: 4, old: 7 }[age];
  return (
    dot(376, 250, 123, "#441b30", "#ff9785", 3) +
    repeat(8, (i) => {
      const r = i === 0 ? 0 : 78,
        a = (i * Math.PI * 2) / 7;
      return hb(376 + r * Math.sin(a), 250 + r * Math.cos(a), 1.05, i < n);
    })
  );
}
export const age: Painter = ({ frame, index }) => {
  const age = frame.settings.age;
  const fixed =
    text(382, 43, "Same glucose level", gold, 21, "middle", 620) +
    repeat(10, (i) => drift(glucose(128 + i * 56, 82 + 5 * Math.sin(i * 4), 0.72), 5 + i, i));
  if (index === 1) {
    return {
      art:
        fixed +
        hit(
          "step:cell",
          "Inspect one cell",
          repeat(10, (i) => ageCell(173 + (i % 5) * 106, 185 + Math.floor(i / 5) * 110, i % 4, 0.79)),
        ) +
        evidence(
          "a1c",
          "the HbA1c window",
          path("M116 361v12h530v-12", dim, 2.4) + text(382, 412, "One HbA1c result · Many cell ages", white, 23),
        ),
    };
  }
  return {
    art:
      fixed +
      inspect("red_cell", "red cell", rbc(374, 248, 2.91, -8)) +
      inspect("hemoglobin", "hemoglobin", cellInset(age) + callout(313, 211, 173, 168, "Hemoglobin", mint)) +
      evidence("turnover", "cell age", callout(402, 231, 586, 186, "Attachment", gold)) +
      text(
        374,
        437,
        age === "young" ? "Less time in blood" : age === "old" ? "More time in blood" : "Time in circulation",
        white,
        21,
      ),
    controls: pillGroup(
      "Cell age",
      "age",
      [
        ["young", "Younger"],
        ["mixed", "In between"],
        ["old", "Older"],
      ],
      age,
    ),
    credit: "Gold marks are symbolic",
  };
};

export const donation: Painter = ({ index }) => {
  const removed = new Set([1, 4, 6, 11]);
  const art = repeat(12, (i) => {
    const x = 145 + (i % 4) * 119,
      y = 103 + Math.floor(i / 4) * 119;
    if (index === 1 && removed.has(i)) return dot(x, y, 43, "none", "#74888e", 1.5);
    const young = index === 2 && removed.has(i);
    return ageCell(x, y, young ? 0 : (i + Math.floor(i / 4)) % 4, 0.81, young);
  });
  const bag =
    rect(598, 122, 96, 147, "#b3cad6", 15) +
    rect(605, 169, 82, 94, "#992742", 12) +
    rect(611, 174, 70, 44, "#fff6e8") +
    text(646, 203, "Blood", ink, 16, "middle", 620) +
    path("M648 122V93h34", dim, 5);
  return {
    art:
      hit("q:a1c:cell", "Inspect glucose on one red cell", art) +
      (index === 2
        ? hit(
            "q:division",
            "Where do replacements come from?",
            precursor(644, 190, 65) + arrow("M582 246L520 305") + text(646, 288, "Marrow", mint),
          )
        : index === 1
          ? evidence("donation", "donation follow-up", bag)
          : inspect("a1c", "glycated hemoglobin", hb(643, 195, 2.2, true) + text(644, 292, "HbA1c", gold))) +
      text(
        380,
        431,
        ["Different ages · Same glucose environment", "The draw removes a mix of ages", "Mint rings mark new cells"][
          index
        ]!,
        white,
        20,
      ),
  };
};

export const breath: Painter = ({ index }) => {
  const barrier = path("M17 207Q310 146 743 212", "#3e7e8c", 24) + path("M17 215Q310 154 743 220", "#e98d91", 7);
  return {
    art:
      index === 2
        ? inspect("lung", "lungs", ellipse(112, 210, 74, 109, paint("tissue")) + text(112, 368, "Lungs")) +
          hit(
            "q:pump",
            "Visit the pump",
            path("M190 202H330", "#b43d53", 45) +
              flow("M190 202H330") +
              rbc(263, 203, 0.38) +
              dot(379, 204, 72, paint("disc")) +
              text(379, 211, "Heart", white, 22, "middle", 600),
          ) +
          hit(
            "q:delivery:minute",
            "Measure oxygen delivery",
            path("M443 204Q536 170 643 206", "#ac4851", 43) +
              flow("M443 204Q536 170 643 206") +
              arrow("M454 111H588", gold) +
              repeat(5, (i) => precursor(660 + Math.sin(i * 2.51) * 39, 208 + Math.cos(i * 2.51) * 66, 31)) +
              text(641, 368, "Tissue"),
          )
        : inspect(
            "lung",
            "air space",
            path("M17 202Q51-12 380 31T743 205Z", "none", 1, paint("air")) + text(122, 127, "Air sac", sky, 23),
          ) +
          inspect(
            "blood",
            "blood",
            path("M17 207Q310 146 743 212L743 368Q340 418 17 374Z", "none", 1, "#74283e") +
              text(118, 355, "Blood", white, 21),
          ) +
          evidence("gas", "the air–blood barrier", barrier + callout(546, 192, 583, 129, "Thin wall", white)) +
          hit(
            "q:binding",
            "See oxygen bind",
            rbc(150, 273, 1.04, -15) +
              rbc(397, 300, 1.65, 8) +
              rbc(643, 299, 1.16, -32) +
              (index === 1 ? hb(395, 298, 1.24) + oxygen(417, 284, 0.85) : ""),
          ) +
          hit(
            index === 0 ? "step:cross" : "step:carry",
            "Follow oxygen",
            drift(oxygen(227, 106, 1.1)) +
              drift(oxygen(368, 73, 1.28)) +
              drift(oxygen(504, 120, 0.98)) +
              (index === 1 ? arrow("M366 111Q354 190 391 256", gold) + flow("M366 111Q354 190 391 256") : ""),
          ) +
          text(380, 438, index ? "O₂ crosses · The cell stays in blood" : "Air above · Blood below", mint, 21),
  };
};
