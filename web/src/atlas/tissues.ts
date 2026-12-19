import {
  arrow,
  callout,
  dashed,
  dot,
  ellipse,
  evidence,
  fade,
  flow,
  g,
  gold,
  hit,
  ink,
  inspect,
  line,
  mint,
  paint,
  path,
  repeat,
  rose,
  sky,
  text,
  white,
  type Painter,
} from "./drawing.ts";
import { pillGroup } from "./ui.ts";

export const stomachShape = (x: number, y: number, s: number) =>
  g(
    x,
    y,
    s,
    path(
      "M-17-106L-15-63C3-82 53-98 75-59Q113 16 42 73C12 93-24 80-49 55Q-65 42-80 75L-99 67Q-88 10-42 23C11 48 3-3-22-22L-38-52V-106",
      "#ffc0a4",
      2,
      paint("tissue"),
    ) +
      repeat(4, (i) =>
        path(`M${18 + i * 10}-52Q${81 + i * 2} ${-17 + i * 10} ${18 + i * 7} ${58 + i * 1.2}`, "#ffb69b77", 3),
      ),
  );
const nerve = "M409 259Q478 195 375 167T344 101";
const motor = "M370 105Q472 126 524 207";
function torso(squeeze: boolean) {
  return (
    path(
      "M288 101L271 142Q154 144 138 196Q127 250 201 245Q220 294 196 384H537Q510 282 534 227Q578 212 547 176Q529 149 441 139L427 103",
      "#6393a2",
      2.2,
      "#23445777",
    ) +
    path(
      squeeze ? "M303 386Q241 328 263 250M481 388Q522 303 490 253" : "M261 383Q198 345 226 248M509 382Q565 288 509 245",
      "#b95e70",
      21,
    ) +
    path(
      squeeze ? "M220 241Q266 198 338 231M398 232Q454 201 516 241" : "M218 236Q243 168 347 200M375 200Q481 171 525 232",
      "#ecac8e",
      12,
    ) +
    path("M349 88C330 107 334 127 362 126L374 91", lilacBrain, 8, "#695582") +
    ellipse(359, 66, 64, 45, "#705e92", lilacBrain, 1.6) +
    repeat(6, (i) => path(`M${312 + i * 15} 77q-12-21 8-38`, "#bdb3e5", 3)) +
    path("M368 121V218", "#d99587", squeeze ? 27 : 16) +
    stomachShape(390, 287, 0.78)
  );
}
const lilacBrain = "#c5a7f3";

export const emesis: Painter = ({ index }) => {
  if (index === 3)
    return {
      art:
        text(375, 36, "Which observation counts?", white, 23, "middle", 650) +
        line(375, 85, 375, 375, "#9cbbcf66") +
        hit(
          "step:squeeze",
          "Review expulsion",
          stomachShape(187, 241, 0.92) +
            arrow("M206 242Q164 205 163 105", gold, 5) +
            arrow("M45 254H90") +
            arrow("M324 254H276") +
            text(187, 370, "Emetic mammal", mint, 22) +
            text(187, 404, "Forceful expulsion", white, 19),
        ) +
        evidence(
          "rat",
          "rat comparison",
          path(
            "M448 242Q444 177 515 177Q557 141 599 193Q640 201 687 245Q653 273 555 274Q463 301 448 242Z",
            "#adc8dc",
            2,
            "#577892",
          ) +
            dot(605, 193, 24, "#7896af", "#d7b3b8", 3) +
            dot(642, 224, 5, ink) +
            path("M454 245Q409 267 443 304T502 320", "#e8b2a8", 4) +
            stomachShape(544, 238, 0.35) +
            dashed("M553 222Q609 242 687 245", gold, 3) +
            text(704, 253, "?", gold, 33) +
            text(575, 370, "Rat", gold, 22) +
            text(575, 404, "Expulsion unproven", white, 19),
        ),
    };
  const squeeze = index === 2;
  return {
    art:
      torso(squeeze) +
      hit(
        index ? "step:gut" : "step:relay",
        "Follow a stomach signal",
        dot(411, 266, 9, gold) + callout(424, 287, 568, 295, "Stomach", rose),
      ) +
      inspect("brainstem", "brainstem", callout(343, 114, 216, 93, "Brainstem", lilacBrain)) +
      (squeeze
        ? evidence(
            "expulsion",
            "expulsion",
            arrow("M415 301Q374 275 368 217V131", gold, 5) +
              arrow("M157 321H258", mint, 4) +
              arrow("M595 328H515", mint, 4) +
              arrow("M270 159V210", mint, 4) +
              arrow("M445 157V207", mint, 4) +
              callout(521, 331, 563, 368, "Abdominal wall", mint),
          )
        : evidence(
            "emesis_signal",
            "vagal sensory input",
            arrow(nerve, gold, 3) + flow(nerve) + callout(420, 198, 540, 148, "Sensory input", gold),
          )) +
      (index === 1 ? hit("step:squeeze", "See which muscles act", arrow(motor, mint, 3) + flow(motor, mint, 6)) : "") +
      inspect("diaphragm", "diaphragm", callout(252, squeeze ? 223 : 199, 172, 175, "Diaphragm", white)) +
      text(
        380,
        435,
        ["Follow sensory input", "Coordinate a response", "Compress below · Open above"][index]!,
        mint,
        21,
      ),
  };
};

function collagen(x: number, y: number, s: number, angle = 0) {
  return g(
    x,
    y,
    s,
    repeat(9, (i) =>
      path(
        `M-49 ${i * 2 - 9}Q-17 ${-21 + i * 2} 8 ${-6 + i * 2}T52 ${-16 + i * 2}`,
        i % 2 ? "#ffce8b" : "#df9958",
        1.9,
      ),
    ),
    angle,
  );
}
function lobule(x: number, y: number, bridges: boolean, flowMode: boolean) {
  const tissue = path("M0-99L86-50V50L0 99L-86 50V-50Z", "#dc9c9e80", 1.5, "#743448");
  const rays = repeat(6, (i) => {
    const crowded = bridges && (i === 1 || i === 4);
    const route = crowded ? "M0 -89Q42 -57 10 -26L0 -9" : "M0-89Q-17-52 0-9";
    return g(
      0,
      0,
      1,
      repeat(3, (k) => dot(17 + k * 4, -39 - k * 16, 7 + k, "#ae6676", "#cb8792", 1)) +
        path(route, "#4c2540", crowded ? 6 : 14) +
        path(route, "#71bacc", crowded ? 2 : 5) +
        (flowMode ? flow(route, mint, 4) : "") +
        (i % 2 === 0 ? dot(0, -94, 8, "#5d9eda", sky, 1.5) : ""),
      i * 60,
    );
  });
  return g(x, y, 1, tissue + rays + dot(0, 0, 12, paint("pearl"), mint, 2));
}

export const fibrosis: Painter = ({ index, frame }) => {
  const connected = frame.settings.scar === "bridges";
  if (!index)
    return {
      art:
        `<defs><clipPath id="tissue-window"><circle cx="379" cy="223" r="172"/></clipPath></defs>
    <g clip-path="url(#tissue-window)">` +
        g(
          379,
          223,
          3.65,
          lobule(52, 35, false, false) +
            lobule(-120, 35, false, false) +
            lobule(-34, -114, false, false) +
            collagen(0, 0, 1, -17),
        ) +
        "</g>" +
        hit(
          "step:architecture",
          "See the surrounding liver",
          dot(379, 223, 172, "transparent", white, 3) +
            dashed("M191 222H91M564 222H677") +
            text(110, 204, "?", gold, 36) +
            text(646, 204, "?", gold, 36),
        ) +
        evidence("fibrosis", "fibrosis", callout(390, 213, 546, 78, "Collagen", gold)) +
        text(380, 438, "What continues beyond this field?", white, 22),
    };
  const flowMode = index === 2;
  const patch = collagen(328, 190, 1, -17);
  const field =
    lobule(380, 225, connected, flowMode) +
    repeat(6, (i) =>
      lobule(
        380 + 172 * Math.cos((i * Math.PI) / 3),
        225 + 149 * Math.round(Math.sin((i * Math.PI) / 3)),
        connected,
        flowMode,
      ),
    );
  const bands = connected
    ? collagen(235, 216, 1.04, -14) +
      collagen(409, 180, 0.93, 19) +
      collagen(495, 208, 1.25, 17) +
      collagen(550, 290, 1.43, 95) +
      collagen(414, 316, 1.42, 144) +
      collagen(339, 344, 0.9, 3) +
      collagen(285, 131, 0.86, 78)
    : collagen(494, 276, 0.38, 55) + collagen(177, 182, 0.45, 10);
  return {
    art:
      `<defs><clipPath id="lobule-field"><rect x="106" y="38" width="550" height="360" rx="65"/></clipPath></defs><g clip-path="url(#lobule-field)">` +
      fade(flowMode ? 0.81 : 1, field) +
      bands +
      patch +
      "</g>" +
      hit("step:patch", "Return to the same patch", dot(328, 190, 47, "transparent", gold, 2.5)) +
      (flowMode
        ? inspect("portal_vein", "portal inflow", callout(210, 131, 115, 79, "Portal", sky)) +
          evidence(
            "portal",
            "sinusoidal flow",
            callout(553, 226, 609, 156, "Central", mint) + arrow("M221 144Q242 172 219 208", mint),
          )
        : g(328, 113, 1, ellipse(0, 0, 79, 20, ink) + text(0, 7, "Same patch", gold, 20, "middle", 660))) +
      text(
        380,
        436,
        flowMode
          ? "Portal branch → Sinusoids → Central vein"
          : connected
            ? "Bands now link neighboring regions"
            : "Deposits remain local",
        white,
        21,
      ),
    controls: pillGroup(
      "Surroundings",
      "scar",
      [
        ["local", "Isolated"],
        ["bridges", "Bridging"],
      ],
      frame.settings.scar,
    ),
    credit: flowMode ? "Direction only · Flow held fixed" : "Schematic tissue field",
  };
};
