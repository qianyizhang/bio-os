import {
  arrow,
  dashed,
  dim,
  dot,
  drift,
  ellipse,
  evidence,
  fade,
  flow,
  g,
  gold,
  hit,
  ink,
  inspect,
  kidney,
  line,
  mint,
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
import { stomachShape } from "./tissues.ts";
import { pillGroup } from "./ui.ts";

const receptor = (x: number, y: number) =>
  g(
    x,
    y,
    1,
    repeat(7, (i) => rect(-50 + i * 15, -44 + ((i % 2) - 1) * 8, 13, 85, i % 2 ? sky : mint, 6)) +
      path("M-43 -48Q-36-92-24-80C-2-59-6-30 23-51T46-45", sky, 5),
  );
function ligand(x: number, y: number, scale: number, native = false) {
  return g(
    x,
    y,
    scale,
    repeat(15, (i) =>
      dot((i - 7) * 6, Math.sin(i * 0.64) * 10, 6, native ? paint("pearl") : paint("sugar"), ink, 0.65),
    ) + (native ? "" : path("M-7 -4Q-23-28 21-27", gold, 4)),
    -17,
  );
}

export const beta: Painter = ({ c, frame, index }) => {
  const s = c.signal(frame.settings.signal);
  const receptorOn = s.receptor_supported,
    camp = s.camp_supported;
  const secretion = s.secretion === "potentiation_supported";
  const route = frame.settings.route;
  const known = s.exposure === "available";
  const label = route === "native" ? "Native GLP-1" : "Semaglutide";
  const membrane = repeat(33, (i) =>
    g(
      12 + i * 23,
      150 + Math.sin(i * 0.25) * 4,
      1,
      dot(0, -18, 9, "#5b8ea4") + dot(0, 18, 9, "#5b8ea4") + path("M-4-9V9M4-9V9", "#456887", 3),
    ),
  );
  const relay = (x: number, y: number, title: string, on: boolean) =>
    rect(x - 53, y - 23, 106, 46, on ? "#256a67" : "#213747", 21, on ? mint : dim) +
    text(x, y + 7, title, on ? white : dim, 20);
  const connect = (d: string, on: boolean) => (on ? arrow(d, mint) + flow(d, mint, 3) : dashed(d));
  const describe = [
    receptorOn ? "Receptor engagement supported" : "Receptor engagement unresolved",
    camp ? "Selected cAMP branch supported" : "cAMP response unpredicted",
    secretion ? "Potentiation supported" : "Secretion unpredicted",
  ][index]!;
  return {
    art:
      text(30, 43, "Outside", dim, 18, "start") +
      text(30, 211, "Inside", dim, 18, "start") +
      (index === 0
        ? rect(146, 57, 150, 180, "#a6eedc12", 28, mint)
        : index === 1
          ? rect(140, 244, 516, 94, "#a6eedc12", 28, mint)
          : rect(513, 14, 219, 245, "#a6eedc12", 28, mint)) +
      membrane +
      (known
        ? inspect(
            route === "native" ? "native_glp1" : "semaglutide",
            label,
            drift(ligand(215, 66, 0.91, route === "native")) + text(310, 66, label, gold, 21, "start"),
          )
        : text(228, 53, "Exposure ?", gold, 21)) +
      hit(
        "step:membrane",
        "Inspect receptor",
        fade(s.receptor === "available" ? 1 : 0.26, receptor(221, 151)) +
          text(222, 218, s.receptor === "available" ? "GLP-1R" : "GLP-1R ?", sky, 20),
      ) +
      hit(
        "step:relay",
        "Inspect the Gs and cAMP relay",
        fade(
          index === 0 ? 0.62 : 1,
          connect("M220 233V264", receptorOn) +
            relay(220, 291, "Gs", receptorOn) +
            connect("M280 291H344", camp) +
            relay(404, 291, "cAMP", camp) +
            connect("M463 291H521", camp) +
            relay(580, 291, "PKA/Epac", camp),
        ),
      ) +
      hit(
        "step:secretion",
        "Inspect glucose-dependent secretion",
        text(607, 51, "Glucose", dim, 18) +
          text(607, 80, s.glucose === "elevated" ? "Elevated" : "Unspecified", gold, 21) +
          connect("M592 263Q651 241 653 184", secretion) +
          (secretion
            ? repeat(8, (i) => dot(649 + Math.sin(i) * 35, 135 - i * 6, 5, mint))
            : text(655, 208, "?", gold, 24)),
      ) +
      evidence(
        "glucose_dependence",
        "glucose context",
        text(380, 391, describe, secretion || index < 2 ? mint : gold, 24, "middle", 610) +
          text(380, 430, secretion ? "Selected beta-cell pathway" : "A dashed link leaves the response open.", dim, 17),
      ),
    controls:
      pillGroup(
        "Exposure",
        "signal:exposure",
        [
          ["available", "Present"],
          ["unspecified", "?"],
        ],
        s.exposure,
      ) +
      pillGroup(
        "Receptor",
        "signal:receptor",
        [
          ["available", "Present"],
          ["unspecified", "?"],
        ],
        s.receptor,
      ) +
      pillGroup(
        "Glucose",
        "signal:glucose",
        [
          ["elevated", "Elevated"],
          ["unspecified", "?"],
        ],
        s.glucose,
      ),
    status: describe + ". Question marks mean unspecified.",
    credit: "Compiled GLP-1 case · Condensed relay",
  };
};

const intestine = path(
  "M-35 -58Q-66-60-65-29V45Q-65 66-32 66H32Q62 65 57 32V-41Q56-63 27-63H-6Q-30-62-25-39T19-26Q43-20 28-6H-29Q-46-3-34 10H17Q48 24 27 36H-34",
  "#ffac8f",
  15,
);
const sites: Record<string, { label: string; entity: string; art: string }> = {
  gut_site: { label: "Intestine", entity: "gut", art: intestine },
  subcutaneous_site: {
    label: "Under the skin",
    entity: "subcutaneous_space",
    art:
      path("M-70-16H70", rose, 14) +
      path("M-70 10H70", gold, 27) +
      path("M-25-94L23-4M-35-89L11-9", sky, 6) +
      dot(26, 21, 10, gold),
  },
  stomach_site: { label: "Stomach", entity: "stomach", art: stomachShape(0, 0, 0.78) },
};

export function entrySite(place: string) {
  const site = sites[place];
  if (!site) throw new Error("No entry illustration for " + place);
  return site;
}

export const routes: Painter = ({ step, q }) => {
  const site = entrySite(step.place_id ?? q.place_id);
  const native = step.id === "native";
  return {
    art:
      inspect(site.entity, "entry site", g(125, 194, 1, site.art) + text(125, 324, site.label, white, 23)) +
      hit(
        "claim:" + step.claim_ids[0],
        "entry into circulation",
        arrow("M202 197H300", gold) + flow("M204 197H299", gold, 3.5),
      ) +
      hit(
        "q:persistence",
        "See the post-entry tail",
        rect(314, 71, 137, 212, "#63283c", 52, "#d47677") +
          rbc(390, 119, 0.64, 25) +
          drift(ligand(378, 192, 0.76, native)) +
          rbc(369, 242, 0.58, -29) +
          text(382, 324, "Blood"),
      ) +
      hit(
        "q:beta_signal",
        "Explore the beta cell",
        arrow("M468 197H545", gold) +
          precursor(636, 188, 83, false) +
          g(634, 154, 0.76, receptor(0, 0)) +
          text(634, 324, "Beta cell"),
      ) +
      text(
        380,
        403,
        native ? "Native GLP-1" : step.id === "oral" ? "Semaglutide · Tablet with SNAC" : "Semaglutide",
        native ? mint : gold,
        22,
      ),
    credit: "Routes · Selected target only",
  };
};

export const persistence: Painter = ({ c, frame }) => {
  const { day, route } = frame.settings;
  const curve = c.scenario(route).persistence;
  const point = curve?.points.find((p) => p.day === day);
  const controls = pillGroup(
    "Entry",
    "route",
    [
      ["injection", "Injection"],
      ["oral", "Oral"],
      ["native", "Native"],
    ],
    route,
  );
  if (!curve || !point)
    return {
      art:
        hit(
          "q:routes:native",
          "Return to native release",
          ligand(190, 208, 1.5, true) + dashed("M311 213H469") + text(537, 222, "?", gold, 60),
        ) + text(381, 349, "No native GLP-1 curve in this model", gold, 23),
      controls,
      credit: "No numerical model for this route",
    };
  const x = (d: number) => 107 + d * 20;
  const y = (amount: number) => 353 - amount * 238;
  const curvePath = curve.points.map((p, i) => (i === 0 ? "M" : "L") + x(p.day) + " " + y(p.fraction)).join("");
  const result = `Day ${day} · ${point.fraction.toLocaleString("en-US", { style: "percent", maximumFractionDigits: 2 })} of initial amount`;
  return {
    art:
      text(381, 57, result, gold, 27, "middle", 620) +
      [0, 0.25, 0.5, 0.75, 1]
        .map(
          (f) =>
            line(107, y(f), 667, y(f), "#ffffff2c") + text(87, y(f) + 6, Math.round(f * 100) + "%", dim, 18, "end"),
        )
        .join("") +
      evidence(
        "half_life",
        "elimination half-life",
        path(curvePath + "L667 353H107Z", "none", 1, "#66d4bb1c") + path(curvePath, mint, 4),
      ) +
      dashed(`M${x(day)} ${y(point.fraction)}V353`, gold) +
      dot(x(day), y(point.fraction), 8, gold, ink, 2) +
      [0, 7, 14, 21, 28].map((d) => hit("day:" + d, "Day " + d, text(x(d), 385, d, white, 19))).join("") +
      text(380, 428, "Days after entry into blood", dim, 18),
    controls:
      controls +
      `<label class="scrub"><span>Day ${day}</span><input data-input="day" aria-label="Post-entry day" type="range" min="0" max="28" step="1" value="${day}"/></label>`,
    status: result,
    credit: "Normalized teaching curve · One pool",
  };
};

export const trial: Painter = ({ q, index, c }) => {
  const reported = q.steps.find((s) => s.comparison);
  if (!reported || q.steps.length !== 2 || q.steps.every((s) => s.comparison))
    throw new Error("A trial needs one reported comparison and one limit.");
  const chart = reported.comparison!;
  const step = q.steps[index]!;
  const limit = step !== reported;
  const other = limit ? reported : q.steps.find((s) => s !== reported)!;
  const subject = c.entity(q.subject_id);
  const groups = (x: number, y: number, name: string, n: string, tone: string) =>
    g(
      x,
      y,
      1,
      rect(-119, -53, 238, 106, "#1b3b4e", 18, tone) +
        text(0, -15, name, white, 21) +
        text(0, 26, n, tone, 26, "middle", 630),
    );
  const symbols: Record<string, () => string> = {
    kidney: () => kidney(595, 206, 1.42),
    brain: () =>
      ellipse(587, 214, 90, 76, paint("nucleus"), "#bcafd7", 2) +
      repeat(7, (i) => path(`M${524 + i * 18} 194q-20 45 3 65`, "#dfbded", 5)),
  };
  return {
    art:
      hit(
        "claim:" + step.claim_ids[0],
        "Evidence for " + step.label,
        limit
          ? rect(52, 156, 205, 96, "#1b3b4e", 18, mint) +
              text(154, 212, "Observation", mint, 23) +
              dashed("M257 204H475", dim, 3) +
              dot(366, 204, 41, ink, gold, 2) +
              text(366, 219, "?", gold, 40) +
              (symbols[subject.id]?.() ?? dot(590, 204, 65, "#1b3b4e", sky)) +
              text(590, 320, subject.label, white) +
              text(380, 76, "Does the study establish a mechanism?", white, 24)
          : text(380, 69, chart.heading, white, 24) +
              groups(204, 217, chart.left_label, chart.left_value, mint) +
              groups(554, 217, chart.right_label, chart.right_value, sky) +
              text(380, 351, chart.summary, mint, 21),
      ) +
      hit(
        "step:" + other.id,
        "Compare observation and mechanism",
        text(380, 424, limit ? "Return to study groups →" : "What explains the difference? →", gold, 20),
      ),
    status: limit ? q.boundary : reported.detail,
    credit: ["Group comparison", reported.time].filter(Boolean).join(" · "),
  };
};

export const interaction: Painter = ({ frame, index, step }) => {
  const together = frame.settings.pair !== "alone";
  const result = together ? "Can rise" : "Reference";
  return {
    art:
      inspect(
        "clarithromycin",
        "clarithromycin",
        rect(46, 48, 254, 67, "#173c4c", 30, together ? sky : dim) +
          text(173, 89, together ? "Clarithromycin" : "No clarithromycin", together ? white : dim, 21),
      ) +
      evidence(
        "interaction",
        "CYP3A inhibition",
        (together ? path("M303 81H386V146M350 146H422", gold, 5) + text(468, 88, "Inhibits", gold, 20) : "") +
          path(
            "M327 213C320 150 453 144 453 215C453 270 399 279 354 258L372 229Q378 199 327 213Z",
            "#ceb9ef",
            2,
            "#58487c",
          ) +
          text(397, 226, "CYP3A", white, 20) +
          text(388, 302, together ? "Less activity" : "Reference", together ? gold : dim, 20),
      ) +
      inspect(
        "simvastatin",
        "simvastatin",
        dot(141, 216, 32, mint) +
          text(141, 225, "S", ink, 25) +
          text(141, 302, "Simvastatin", white, 21) +
          arrow("M181 216H311", sky) +
          arrow("M465 216H555", together ? gold : dim) +
          text(648, 194, "Exposure", white, 21) +
          text(648, 238, result, together ? gold : white, 28, "middle", 640),
      ) +
      hit(
        "claim:" + step.claim_ids[0],
        "Read the label evidence",
        rect(41, 341, 678, 98, "#482b3b", 16, rose) +
          text(380, 379, "The combination is contraindicated", rose, 23, "middle", 650) +
          text(
            380,
            413,
            index ? "Increased risk of muscle injury · Evidence →" : "Read the label evidence →",
            white,
            19,
          ),
      ),
    controls: pillGroup(
      "Simvastatin",
      "pair",
      [
        ["alone", "Alone"],
        ["together", "With clarithromycin"],
      ],
      frame.settings.pair ?? "together",
    ),
    status: "Simvastatin exposure · " + result + ". The combination is contraindicated.",
    credit: "Named pair · No individual risk estimate",
  };
};

export const prediction: Painter = ({ index }) => {
  const pair = (x: number, y: number, a: string, b: string) =>
    g(
      x,
      y,
      1,
      line(-48, 0, 48, 0, dim, 4) +
        [a, b]
          .map(
            (letter, i) =>
              dot(i === 0 ? -48 : 48, 0, 30, letter === "A" ? mint : letter === "B" ? gold : sky) +
              text(i === 0 ? -48 : 48, 7, letter, ink, 21, "middle", 650),
          )
          .join(""),
    );
  return {
    art:
      text(185, 62, "Training pairs", white, 23) +
      text(576, 62, "Test pair", white, 23) +
      line(380, 64, 380, 385, "#87abbc77", 2) +
      pair(185, 131, "A", "C") +
      hit(
        index ? "step:pair" : "step:drug",
        "Change the split",
        fade(index ? 0.28 : 1, pair(185, 226, "B", "D")) + (index ? line(107, 245, 263, 201, rose, 4) : ""),
      ) +
      pair(185, 322, "C", "D") +
      pair(576, 206, "A", "B") +
      text(576, 291, index ? "B is new" : "Both drugs familiar", gold, 21) +
      text(380, 423, "A · Simvastatin     B · Clarithromycin", dim, 19),
    credit: "Fictional split · No trained model",
  };
};
