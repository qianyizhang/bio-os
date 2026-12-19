import type { Landmark } from "../generated/atlas";
import {
  dot,
  drift,
  ellipse,
  fade,
  g,
  glucose,
  gold,
  grad,
  hb,
  hit,
  ink,
  line,
  mint,
  oxygen,
  paint,
  path,
  plate,
  rbc,
  rect,
  repeat,
  text,
  white,
} from "./drawing.ts";

// The desk is a collection of fictional specimens. It never supplies inputs to a model.
const paper = "#fffaf0",
  pen = "#19353e",
  muted = "#566f73";

export function echoSlice(x: number, y: number, scale: number, cut: boolean, angle = 0) {
  const fan = "M0 -111L-123 46Q0 143 123 46Z";
  return g(
    x,
    y,
    scale,
    path(fan, "#a9c2ce", 1.2, "#374c5b") +
      repeat(260, (i) => {
        const a = Math.sin(i * 15.51) * 0.645,
          d = 12 + ((i * 12.233) % 177);
        return dot(d * Math.sin(a), d * Math.cos(a) - 111, 1 + (i % 2), "#daebf140");
      }) +
      (cut
        ? g(
            0,
            -11,
            1,
            path("M-29 11Q-37-37-14-68Q-4-82 6-76Q33-21 28 10Z", "none", 0, "#14222f") +
              path("M4-78Q-10-80-19-56Q-33-25-29 11L28 10L29-1", "#d0e5f0", 6) +
              path("M-31 20Q-54 59-10 72Q49 76 34 24Z", "#aac4da", 5, "#14222f") +
              path("M6-78L58-33L46-5L5-9Z", "none", 0, "#14222f"),
            -6,
          )
        : g(
            0,
            -10,
            1,
            path("M5 -64Q31-88 58-2L45 13L5 5Z", "#d6ecf5", 6, "#14222f") +
              path("M-9 -49Q-47-43-55 5Q-27 7-12 5Z", "#acc8da", 5, "#14222f") +
              path("M8 16Q-12 82 42 73Q83 60 53 20Z", "#aac4da", 5, "#14222f") +
              path("M-10 15Q-24 104-72 43Q-89 24-63 17Z", "#c0d6e5", 5, "#14222f"),
            -10,
          )) +
      repeat(7, (i) => path(`M${14 + i * 17} ${-92 + i * 22}l5 -4`, "#b1b7bd", 2)),
    angle,
  );
}

export function deskArt(marks: Landmark[], id: string) {
  const item = (key: string, art: string, w: number, h: number) =>
    hit(
      "land:" + key,
      marks.find((m) => m.id === key)!.label,
      rect(-7, -7, w + 14, h + 14, id === key ? "#ffd38c37" : "transparent", 12, id === key ? gold : "none") + art,
    );
  const report =
    rect(6, 7, 274, 292, "#8ba4a7") +
    rect(0, 0, 274, 292, paper) +
    rect(0, 0, 274, 11, "#529d8d", 1) +
    text(22, 51, "Blood tests", pen, 28, "start", 660) +
    text(22, 78, "FICTIONAL SAMPLE", muted, 14, "start", 620) +
    ["report", "hb", "spot"]
      .map((key, i) => {
        const y = 106 + i * 48,
          active = key === id;
        const { label, sample_value } = marks.find((m) => m.id === key)!;
        return hit(
          "land:" + key,
          label + " " + sample_value,
          rect(10, y - 12, 254, 45, active ? "#ffe2a9" : "#eef2ec", 3) +
            text(21, y + 17, label, pen, 19, "start", 570) +
            text(251, y + 17, sample_value!, pen, 19, "end", 640),
        );
      })
      .join("") +
    repeat(21, (i) => rect(20 + i * 4.5, 252, i % 3 === 1 ? 3 : 1.5, 21, pen, 0)) +
    text(253, 270, "Select a row", muted, 16, "end");
  const scan =
    rect(0, 0, 212, 225, paper) +
    rect(9, 9, 194, 168, "#122331") +
    echoSlice(105, 100, 0.72, true) +
    path("M18 163h23l4-8 7 8 7-19 3 19h23m7 0h22l4-8 7 8 7-19 3 19h23", mint, 1.6) +
    text(106, 207, "Echo print", pen, 22, "middle", 600);
  const meter =
    rect(1, 12, 158, 185, "#254457", 36) +
    rect(0, 0, 158, 187, "#578299", 36) +
    rect(6, 2, 146, 174, "#d1dfe1", 32) +
    rect(16, 15, 126, 117, ink, 20) +
    text(34, 45, "SpO₂   %", "#a2dace", 18, "start") +
    text(79, 94, marks.find((m) => m.id === "meter")!.sample_value!.replace("%", ""), mint, 55, "middle", 650) +
    path("M30 117Q43 115 47 101L53 118L59 112L67 118Q81 116 83 104L92 119L102 113L113 118H130", "#cce98b", 2) +
    dot(79, 152, 12, "#547488") +
    dot(79, 152, 6, "none", "#b2c3c7", 1.8);
  const pack =
    rect(3, 6, 247, 123, "#837891") +
    rect(0, 0, 247, 123, paper) +
    rect(0, 0, 17, 123, "#967cab", 3) +
    text(32, 29, "MEDICATION LIST", muted, 14, "start", 670) +
    line(32, 41, 233, 41, "#afbbbe") +
    text(32, 70, "Simvastatin", pen, 22, "start", 620) +
    text(32, 99, "Clarithromycin", pen, 22, "start", 620) +
    g(217, 70, 1, rect(-8, -23, 16, 46, "#dd917e", 8) + rect(-8, -3, 16, 26, "#8e78ac", 7), 24);
  const slide =
    rect(2, 4, 180, 108, "#5a878a") +
    rect(0, 0, 180, 108, "#c9e1df", 4, "#ecfcfa") +
    rect(9, 9, 161, 90, "#b6cbca") +
    ellipse(103, 53, 51, 37, "#c27891") +
    repeat(37, (i) =>
      dot(
        103 + Math.sin(i * 2) * Math.sqrt(i) * 7,
        53 + Math.cos(i * 2) * Math.sqrt(i) * 5,
        4,
        i % 3 ? "#e39ca4" : "#935a7d",
      ),
    ) +
    path("M67 27Q108 76 138 63M96 52L120 21M109 62L129 82", "#507a90", 3.5) +
    rect(4, 4, 38, 100, "#fff9e8", 2) +
    g(28, 54, 1, text(0, 0, "Liver", pen, 19, "middle", 570), -90);
  const note =
    rect(4, 6, 205, 144, "#b39361") +
    rect(0, 0, 205, 144, "#fff0be") +
    repeat(5, (i) => line(6, 30 + i * 23, 198, 30 + i * 23, "#c3bca8")) +
    repeat(10, (i) => rect(12 + i * 19, -6, 6, 16, "#617278", 3)) +
    text(22, 52, "One letter", pen, 22, "start", 620) +
    text(21, 94, "UAU → UAC", "#286887", 25, "start") +
    path("M21 107Q66 101 86 111T169 107", "#c45d48", 2.5);
  return plate(
    "Fictional study desk. Select an object or one of three report rows.",
    g(40, 56, 1, item("scan", scan, 212, 225), -8) +
      g(318, 21, 1, report, 3) +
      g(629, 62, 0.85, item("meter", meter, 158, 197), 8) +
      g(23, 317, 1, item("pack", pack, 250, 129), 4) +
      g(328, 367, 1, item("slide", slide, 180, 108), -9) +
      g(553, 323, 1, item("note", note, 205, 144), 6),
    795,
    505,
    "desk-plate",
  );
}

function peptide(x: number, y: number, size: number, drug: boolean) {
  return g(
    x,
    y,
    size,
    repeat(drug ? 16 : 35, (i) => {
      const u = drug ? i * 5.5 - 42 : 24 * Math.cos(i * 0.56) * Math.sin(i * 0.23);
      const v = drug ? Math.sin(i * 0.68) * 9 : Math.cos(i) * 17;
      return dot(u, v, 6, drug ? (i % 4 ? "#b6a5e3" : "#fae1bb") : paint("pearl"), "#224158", 0.55);
    }) + (drug ? path("M-7 -9Q1-30 31-35", gold, 4) : ""),
    -16,
  );
}
export function bloodArt(marks: Landmark[], id: string) {
  const active = (key: string, art: string, x: number, y: number, u: number, v: number, r: number) => {
    const on = key === id;
    const label = marks.find((m) => m.id === key)!.label;
    const w = 30 + label.length * 11;
    return hit(
      "land:" + key,
      label,
      art +
        dot(x, y, r, "transparent", on ? gold : "#ffffff40", on ? 2.4 : 1) +
        path(`M${x} ${y + (v < y ? -r : r)}L${u} ${v}`, on ? gold : "#d4d9dc", 1.5) +
        rect(u - w / 2, v - 21, w, 42, on ? gold : "#112d3b", 21, on ? gold : "#4c7181") +
        text(u, v + 7, label, on ? ink : white, 20, "middle", 590),
    );
  };
  const wall = repeat(12, (i) =>
    g(
      i * 74 - 25,
      66 + Math.sin(i * 1.2) * 14,
      1,
      path("M-39-17Q-9-24 36-14L42 3Q26 28-38 18Z", "#b46a7044", 1.5, "#753849") + ellipse(3, 3, 16, 6, "#ad6270"),
      Math.cos(i) * 9,
    ),
  );
  const discs = repeat(13, (i) =>
    g(
      i * 81 - 145,
      114 + ((i * 113) % 250),
      0.74 + (i % 5) * 0.13,
      drift(rbc(0, 0, 0.36 + (i % 4) * 0.13, i * 57), 9 + (i % 6), i),
    ),
  );
  const cell =
    rbc(349, 211, 1.78, -20) +
    dot(357, 211, 69, "#441f31", "#ffc5a9", 2) +
    repeat(5, (i) =>
      hb(357 + Math.sin(i * 1.256) * 40, 211 + Math.cos(i * 1.256) * 40, 0.79, id === "sugar" && i % 2 === 0),
    ) +
    hb(357, 211, 0.84, id === "sugar") +
    (id === "cargo" ? oxygen(370, 201, 0.68) : "");
  return plate(
    "A blood vessel with enlarged selectable cells, molecules and a cutaway of one red cell.",
    `<defs>${grad("vessel", "#803344", "#591e37", "#24192e")}</defs>` +
      path("M-40 65Q160 102 399 70T851 101V435Q615 378 377 415T-40 398Z", "#bb536766", 6, paint("vessel")) +
      wall +
      g(786, 480, 1, wall, 180) +
      fade(0.48, discs) +
      repeat(95, (i) => dot((i * 139) % 790, 94 + ((i * 179) % 293), 0.8 + (i % 4) * 0.6, "#fad0ac40")) +
      repeat(7, (i) => drift(glucose(((i * 173) % 740) + 32, 105 + ((i * 133) % 237), 0.59), 6 + i, i)) +
      fade(
        0.94,
        drift(rbc(7, 313, 1.46, 45), 11) +
          drift(rbc(751, 180, 1.26, -31), 9, 4) +
          drift(rbc(449, 380, 0.92, -10), 8, 5) +
          rbc(67, 152, 0.9, 23),
      ) +
      active("cells", cell, 353, 211, 326, 36, 106) +
      active("sugar", drift(glucose(162, 201, 1.8)), 162, 201, 120, 58, 32) +
      active("message", drift(peptide(218, 331, 1.28, false)), 218, 331, 167, 427, 40) +
      active("cargo", drift(oxygen(548, 151, 1.48, -15)), 548, 151, 588, 49, 34) +
      active("agonist", drift(peptide(607, 301, 1.39, true)), 607, 290, 642, 431, 68),
    786,
    480,
    "blood-plate",
  );
}
