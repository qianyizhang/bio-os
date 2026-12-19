import {
  arrow,
  callout,
  dashed,
  dim,
  dot,
  ellipse,
  evidence,
  fade,
  flow,
  g,
  gold,
  hb,
  hit,
  ink,
  inspect,
  lilac,
  line,
  mint,
  nucleus,
  oxygen,
  paint,
  path,
  precursor,
  repeat,
  rose,
  ruler,
  sky,
  text,
  white,
  type Painter,
  type Point,
  type Structures,
} from "./drawing.ts";

/** Rotate all four deposited traces and their metal sites as a rigid unit.
 * The contact view instead uses its own, fixed Fe–O–O reference plane. */
function rotate(input: Structures, angle: number): Structures {
  const c = Math.cos((angle * Math.PI) / 180),
    s = Math.sin((angle * Math.PI) / 180);
  const project = ([x, y, z]: Point): Point => [+(x * c + z * s).toFixed(3), y, +(z * c - x * s).toFixed(3)];
  return {
    ...input,
    traces: input.traces.map((chain) => chain.map(project)),
    metals: input.metals.map(project),
    oxygen: input.oxygen.map(project),
  };
}

function rotation(value: number) {
  return `<label class="rotation"><span>Rotate HbA</span>
    <input type="range" data-input="rotation" aria-label="Rotate hemoglobin" min="-180" max="180" step="3" value="${value}"/>
    <output>${value}°</output></label>`;
}

/** Smooth the display between neighboring alpha carbons. Thickness is symbolic. */
function globins(data: Structures, cx: number, cy: number, size: number, single = false) {
  const spans: { z: number; d: string; tone: string }[] = [];
  data.traces.forEach((trace, chain) => {
    if (single && chain !== 1) return;
    const tone = chain % 2 ? rose : mint;
    const midpoint = (a: Point, b: Point) => ((a[0] + b[0]) / 2).toFixed(3) + " " + (-(a[1] + b[1]) / 2).toFixed(3);
    for (let i = 0; i < trace.length; i++) {
      const p = trace[i]!,
        prev = trace[i - 1] ?? p,
        next = trace[i + 1] ?? p;
      spans.push({ z: p[2], d: `M${midpoint(prev, p)}Q${p[0]} ${-p[1]} ${midpoint(p, next)}`, tone });
    }
  });
  const width = single ? 1.8 : 1.64;
  const sorted = spans.sort((a, b) => a.z - b.z);
  // Overlap successive strokes within a thin depth layer to keep a continuous
  // backbone instead of drawing a dark cap at every alpha carbon.
  let chains = "";
  for (let z = -36; z <= 36; z += 4) {
    const layer = sorted.filter((span) => span.z >= z && span.z < z + 4);
    if (!layer.length) continue;
    const edge = layer.map((s) => s.d).join("");
    const opacity = Math.min(1, 0.76 + z * 0.008);
    chains += path(edge, ink, width + 0.42);
    for (const tone of [mint, rose]) {
      const d = layer
        .filter((s) => s.tone === tone)
        .map((s) => s.d)
        .join("");
      if (d) chains += path(d, tone, width, "none", `opacity="${opacity}"`) + path(d, "#ffffff4d", width * 0.29);
    }
  }
  const sites = data.metals
    .map(([x, y], i) => (single && i !== 1 ? "" : dot(x, -y, 1.56, ink, gold, 0.15) + dot(x, -y, 1.13, paint("iron"))))
    .join("");
  return g(cx, cy, size, chains + sites);
}

export const binding: Painter = ({ index, structures, frame }) => {
  const m = rotate(structures, frame.settings.rotation);
  const controls = rotation(frame.settings.rotation);
  const credit = "2DN1 · Coordinate projection";
  if (!index) {
    return {
      credit,
      controls,
      art:
        hit("step:pocket", "See the heme pocket", globins(m, 242, 216, 6.05)) +
        text(239, 28, "Adult hemoglobin", white, 22, "middle", 600) +
        inspect("heme", callLabel, dot(204, 397, 9, paint("iron")) + text(223, 403, "Iron", gold, 19, "start")) +
        inspect(
          "oxygen",
          "oxygen",
          oxygen(536, 208, 0.55) +
            dot(536, 208, 18, "none", white, 1.4) +
            dashed("M542 192L592 101M553 212L663 161") +
            dot(654, 98, 65, "#204150", dim) +
            oxygen(654, 98, 2.55, 10) +
            text(654, 190, "O₂ inset", rose),
        ) +
        text(536, 254, "Oxygen", white, 22) +
        hit(
          "step:pocket",
          "Find the pocket",
          arrow("M510 209C465 195 461 179 433 170", gold) + text(546, 346, "Would it fit?", gold, 26, "middle", 580),
        ) +
        ruler(121, "2 nm") +
        text(708, 428, "O₂ enlarged in inset", dim, 17, "end"),
    };
  }
  if (index === 1) {
    const [mx, my] = m.metals[1]!;
    const [gx, gy] = m.traces[1]![17]!;
    const size = 7.3;
    return {
      credit,
      controls,
      art:
        fade(0.22, globins(m, 482, 222, size)) +
        hit(
          "step:contact",
          "Zoom into this iron–oxygen contact",
          globins(m, 482, 222, size, true) +
            dot(482 + mx * size, 222 - my * size, 33, "#ffc75b24", gold, 2.1) +
            callout(482 + mx * size, 222 - my * size, 180, 144, "Heme iron", gold) +
            m.oxygen.map(([x, y]) => dot(482 + x * size, 222 - y * size, 5.8, paint("gas"), ink, 0.8)).join(""),
        ) +
        inspect("globin", "β-globin", callout(482 + gx * size, 222 - gy * size, 165, 316, "β chain", rose)) +
        text(40, 47, "One of four sites", white, 23, "start", 600) +
        ruler(146, "2 nm"),
    };
  }
  const pt = (i: number): [number, number] => [356 + m.contact[i]![2] * 30, 245 + m.contact[i]![3] * 30];
  const atom = (name: string, n: number) => pt(m.contact.findIndex((p) => p[0] === name && p[1] === n));
  const strokes = m.strokes
    .map(([a, b]) => line(...pt(a), ...pt(b), m.contact[a]![1] === 147 ? "#bc885b" : "#7894b4", 4))
    .join("");
  const atoms = m.contact
    .map(([name, n], i) =>
      dot(
        ...pt(i),
        name === "FE" ? 14 : n === 148 ? 11 : 5,
        name === "FE"
          ? paint("iron")
          : name.startsWith("O")
            ? paint("gas")
            : name.startsWith("N")
              ? sky
              : n === 147
                ? "#efbd84"
                : "#c0c7e0",
      ),
    )
    .join("");
  return {
    credit,
    art:
      strokes +
      line(...atom("FE", 147), ...atom("NE2", 92), sky, 3) +
      line(...atom("FE", 147), ...atom("O1", 148), gold, 4) +
      atoms +
      evidence(
        "contact",
        "Fe–O distance",
        path("M378 192H391V245H378", gold, 2) + text(404, 219, m.distance + " Å", gold, 22, "start", 660),
      ) +
      inspect("oxygen", "oxygen", callout(...atom("O2", 148), 512, 107, "Bound O₂", rose)) +
      inspect("heme", callLabel, callout(356, 245, 534, 305, "Heme iron", gold)) +
      evidence(
        "chemistry",
        "pocket interactions",
        callout(...atom("NE2", 63), 218, 85, "Distal His", lilac) +
          callout(...atom("NE2", 92), 213, 350, "Proximal His", sky),
      ) +
      ruler(60, "2 Å") +
      text(723, 430, "Fe and O₂ in the projection plane", dim, 17, "end"),
  };
};
const callLabel = "heme iron";

function helix() {
  const strand = (i: number, side: number) => 202 + side * 80 * Math.cos((i * Math.PI) / 5.25);
  return repeat(15, (i) => {
    const x = 154 + i * 32;
    const a = strand(i, 1),
      b = strand(i, -1);
    return (
      line(x, a, x, b, i % 2 ? gold : dim, 3.5) +
      (i ? line(x - 32, strand(i - 1, 1), x, a, sky, 9) + line(x - 32, strand(i - 1, -1), x, b, mint, 9) : "") +
      dot(x, a, 6.5, sky) +
      dot(x, b, 6.5, mint)
    );
  });
}

function subunits(m: Structures) {
  return m.subunits
    .map((part, i) => {
      const dots = part
        .map(([x, y, z]) =>
          dot(x, y, 0.61, i ? sky : mint, "none", 0).replace(
            "<circle",
            `<circle opacity="${Math.min(1, 0.65 + z * 0.035)}"`,
          ),
        )
        .join("");
      return g(363, 226, 10, dots);
    })
    .join("");
}

export const globin: Painter = ({ index, structures: m, frame }) => {
  switch (index) {
    case 0:
      return {
        art:
          inspect("precursor_cell", "precursor", precursor(369, 219, 150)) +
          hit("step:dna", "Read HBB in the nucleus", callout(321, 211, 178, 130, "Nucleus", lilac)) +
          hit("step:ribosome", "Visit the ribosome", callout(455, 183, 533, 141, "Cytoplasm", mint)) +
          text(367, 36, "Marrow precursor", white, 23) +
          ruler(100, "5 µm") +
          text(720, 430, "15 µm example", dim, 18, "end"),
      };
    case 1:
      return {
        art:
          inspect("hbb", "HBB", helix() + text(380, 49, "HBB  ·  Chromosome 11", white, 22)) +
          evidence("gene_scale", "DNA rise", path("M154 97v-10h32v10", gold, 2.5) + text(170, 71, "0.34 nm", gold)) +
          hit(
            "step:export",
            "See the message pass through a pore",
            path("M419 210Q465 331 245 349", gold, 6) + callout(365, 328, 497, 359, "RNA copy", gold),
          ) +
          ruler(32 / 0.34, "1 nm") +
          text(723, 431, "Axial spacing · Ideal B-DNA", dim, 17, "end"),
      };
    case 2:
      return {
        art:
          rectBand(0, 248) +
          rectBand(512, 248) +
          repeat(2, (i) =>
            g(
              i ? 469 : 291,
              228,
              1,
              ellipse(0, 0, 25, 72, "#6a9fb2", "#98d8e2", 3) +
                repeat(5, (k) => ellipse(0, (k - 2) * 27, 19, 16, paint("pearl"))),
            ),
          ) +
          evidence(
            "gene_scale",
            "pore width",
            path("M266 146v-11H494v11", mint, 2) + text(380, 112, "Pore complex", mint),
          ) +
          text(42, 65, "Nucleus", lilac, 22, "start") +
          text(42, 359, "Cytoplasm", mint, 22, "start") +
          hit(
            "step:ribosome",
            "Follow messenger RNA into the cytoplasm",
            path("M514 47C342 32 386 163 379 232S361 374 530 360", "#bd8d54", 4) +
              flow("M514 47C342 32 386 163 379 232S361 374 530 360", gold, 9) +
              arrow("M424 187v99", gold) +
              callout(465, 360, 546, 337, "mRNA", gold),
          ) +
          ruler(95, "50 nm") +
          text(724, 430, "120 nm pore example", dim, 17, "end"),
      };
    case 3:
      return {
        credit: "6QZP · Surface projection",
        art:
          inspect("ribosome", "ribosome", subunits(m) + callout(280, 136, 178, 78, "Ribosome", mint)) +
          hit(
            "q:codon",
            "Change a codon in a toy message",
            path("M75 257Q375 249 681 257", "#684f33", 10) +
              repeat(61, (i) => line(80 + i * 10, 249, 80 + i * 10, 258, i % 3 ? gold : "#ffeaba", 4)) +
              callout(614, 254, 671, 308, "mRNA", gold),
          ) +
          hit(
            "step:assembly",
            "Follow the growing chain",
            repeat(20, (i) =>
              dot(395 + i * 11, 124 + Math.cos(i * 0.72) * 15 - i * 2.25, 6.5, i % 3 ? rose : "#ffbba4", ink),
            ) + text(600, 45, "β-globin", rose),
          ) +
          ruler(100, "10 nm") +
          text(724, 430, "Larger subunit ≈ 28 nm", dim, 17, "end"),
      };
    case 4: {
      const data = rotate(m, frame.settings.rotation);
      const [x, y] = data.metals[1]!;
      return {
        credit: "2DN1 · Coordinate projection",
        controls: rotation(frame.settings.rotation),
        art:
          hit("q:binding:pocket", "Inspect the heme pocket", globins(data, 379, 226, 6.7)) +
          inspect("globin", "β chain", dot(58, 76, 7, rose) + text(74, 83, "β chain", rose, 20, "start")) +
          inspect("hemoglobin", "hemoglobin", dot(58, 110, 7, mint) + text(74, 117, "α chain", mint, 20, "start")) +
          hit(
            "q:binding:contact",
            "See the iron–oxygen contact",
            callout(379 + x * 6.7, 226 - y * 6.7, 634, 336, "Iron", gold),
          ) +
          ruler(134, "2 nm") +
          text(724, 429, "Adult HbA", dim, 18, "end"),
      };
    }
    default:
      return {
        art:
          // The horizontal width is the full illustrated diameter.
          inspect(
            "red_cell",
            "red cell",
            ellipse(374, 216, 200, 139, paint("disc"), rose, 2) + ellipse(374, 216, 106, 79, paint("dip")),
          ) +
          hit(
            "q:binding",
            "See hemoglobin binding oxygen",
            dot(414, 194, 79, "#421c32", "#ffd1ab", 2) +
              repeat(7, (i) => hb(414 + Math.sin(i * 0.898) * 51, 194 + Math.cos(i * 0.898) * 51, 0.78)) +
              hb(414, 194) +
              callout(441, 174, 528, 90, "HbA inset", gold),
          ) +
          inspect("oxygen", "oxygen", oxygen(598, 260, 1.4) + text(635, 308, "O₂", rose)) +
          ruler(100, "2 µm") +
          text(723, 430, "8 µm cell · Cargo enlarged", dim, 17, "end"),
      };
  }
};
function rectBand(x: number, width: number) {
  return g(
    x,
    227,
    1,
    repeat(2, (i) => {
      const y = i ? 26 : -26;
      return line(0, y, width, y, "#638696", 7) + repeat(16, (k) => dot(11 + k * 15, y, 6, paint("pearl")));
    }),
  );
}

export const division: Painter = ({ index }) => {
  const chromosome = (x: number, y: number, tint: string) => g(x, y, 1, path("M-11 -24Q10-8 0 0T11 24", tint, 9));
  const gene = (x: number, y: number, count: number) =>
    g(x, y, 1, chromosome(-1, 0, sky) + (count > 1 ? chromosome(20, 0, gold) : ""));
  const early = index < 2;
  const art =
    text(380, 43, early ? "An earlier division" : "A later descendant", white, 23, "middle", 620) +
    inspect("precursor_cell", "precursor", precursor(158, 221, 113, true)) +
    (early
      ? gene(140, 218, index === 1 ? 2 : 1)
      : repeat(5, (i) => hb(159 + Math.sin(i * 1.26) * 78, 222 + Math.cos(i * 1.26) * 78, 0.58))) +
    hit(
      "step:" + ["share", "exit", "retain", "copy"][index],
      "Compare the next state",
      arrow("M294 222H409", gold) + text(350, 198, ["Copy", "Divide", "Expel", "Keep RNA"][index]!, gold, 18),
    );
  if (index === 0)
    return {
      art:
        art +
        inspect("dna", "copied DNA", precursor(571, 221, 123) + gene(547, 218, 2)) +
        text(158, 385, "Before division", dim) +
        text(572, 385, "Copied DNA", gold),
    };
  if (index === 1)
    return {
      art:
        art +
        hit(
          "q:globin:dna",
          "Where does each copy go?",
          precursor(541, 142, 83) + gene(531, 143, 1) + precursor(614, 311, 86) + chromosome(603, 311, gold),
        ) +
        text(157, 385, "One precursor", dim) +
        text(544, 438, "Two daughters", mint),
    };
  const retained =
    precursor(565, 220, 112, false) +
    repeat(6, (i) => hb(564 + Math.sin(i * 1.045) * 64, 222 + Math.cos(i * 1.045) * 64, 0.64)) +
    path("M515 223q22 -18 42 0t51 0", gold, 4);
  return {
    art:
      art +
      hit(
        "q:codon",
        "Inspect translation in a toy message",
        retained +
          (index === 3 ? dot(551, 221, 12, mint) + repeat(4, (i) => dot(558 + i * 7, 211 - i * 6, 4, rose)) : ""),
      ) +
      (index === 2
        ? nucleus(692, 108, 0.64) + text(662, 47, "Nucleus", lilac)
        : callout(533, 215, 478, 99, "Existing mRNA", gold)) +
      text(157, 385, "Late precursor", dim) +
      text(558, 385, "Reticulocyte", mint),
  };
};
