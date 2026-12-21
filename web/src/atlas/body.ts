import type { Landmark } from "../generated/atlas";
import type { Frame } from "./catalog.ts";
import { e, tool } from "./ui.ts";
import { ellipse, g, heart, kidney, path, repeat, plate, paint, fade, rose, sky } from "./drawing.ts";

type Camera = Frame["camera"];
type Anchor = [number, number, number, number, number];
// Display coordinates followed by label position as a share of the viewport.
const positions: Record<string, Anchor> = {
  brain: [-26, 524, 18, 0.24, 0.095],
  lungs: [-78, 198, -6, 0.155, 0.29],
  heart: [33, 141, 18, 0.84, 0.345],
  liver: [-83, 43, 22, 0.145, 0.465],
  stomach: [37, 61, 16, 0.86, 0.49],
  pancreas: [-11, -16, 26, 0.85, 0.62],
  kidneys: [-70, -48, -8, 0.165, 0.64],
  marrow: [108, -268, -30, 0.82, 0.845],
  circulation: [21, -59, -6, 0.2, 0.79],
};
export const bodyKeys = Object.keys(positions);

function fallback() {
  // Operable without a GPU. This flat drawing uses the same label anchors.
  const hemisphere =
    path(
      "M-2 38C-9 53-23 50-27 44Q-46 46-49 31Q-65 24-62 9Q-71-2-60-16Q-62-33-46-37Q-40-52-25-51Q-10-61-3-48Z",
      "#ffcec3",
      1.5,
      "#df93a4",
    ) +
    path(
      "M-3-26Q-13-19-24-26T-46-23M-60-16Q-51-10-54 5M-25-51Q-17-46-24-37M-38-25Q-34-13-42-9T-42 8Q-37 18-48 23M-3 3Q-15 3-18-7T-28-11M-28-1Q-33 13-16 16T-4 28M-27 44Q-21 38-27 32T-42 31",
      "#9c566e",
      3,
    );
  const brain = g(
    0,
    -525,
    1,
    path("M-8 43L-6 91H6L9 43Z", "#c87f91", 2, "#db91a1") +
      ellipse(0, 45, 46, 19, "#c47e93", "#eba9ad", 2) +
      hemisphere +
      `<g transform="scale(-1 1)">${hemisphere}</g>`,
  );
  const shell = "M0 -410H54L56 -388Q76-307 188-288Q254-267 257-121L289 255L250 330L190 43L173 266L181 450H22L0 311";
  const half =
    path(shell, "#83c4d877", 3, "#548fa638") +
    repeat(8, (i) => path(`M0 ${-213 + i * 27} Q204 ${-285 + i * 30} 110 ${-165 + i * 28}`, "#94bdc745", 7)) +
    path("M77 233Q121 200 147 259L122 452H91L93 279Q70 261 77 233", "#b9dbd1", 2, "#cce3de88") +
    path("M25-197Q98-337 135-150T20-95Z", rose, 2, paint("tissue"));
  return plate(
    "Schematic body, front view",
    g(
      390,
      612,
      1,
      half +
        `<g transform="scale(-1 1)">${half}</g>` +
        ellipse(0, -503, 89, 99, "#6499a946", sky, 2) +
        brain +
        path("M111 226Q144 231 129 257L126 323Q119 343 112 318L107 256Q88 245 111 226Z", rose, 2, "#dd6466") +
        path("M20-130Q6-234 47-204T21-108V65", "#dc7264", 15) +
        heart(25, -145, 0.6) +
        path("M-141-25Q-98-155 54-75L47-38Q-102 71-141-25Z", rose, 2, "#b36151") +
        path("M5-103L8-52Q76-112 63-25T-17-6Q25-29 5-103", "#f6c3ad", 2, paint("tissue")) +
        fade(0.94, kidney(-61, 41, 0.68) + kidney(93, 19, 0.64)) +
        path("M-26 20Q-40-4 10-6L52-9Q40 4 6 8Q-4 25-26 20Z", "#f7b86e", 4, "#e89b4c"),
    ),
    780,
    1060,
    "flat-body",
  );
}

export function bodyArt(landmarks: Landmark[], selected: string, hints = new Map<string, string>()) {
  return `<div class="body-model" data-selected="${e(selected)}">
    ${fallback()}
    <svg class="leaders" aria-hidden="true"></svg>
    ${landmarks
      .map((m) => {
        const [, , , u, v] = positions[m.id]!;
        return `<button class="pin" style="left:${u * 100}%;top:${v * 100}%" data-go="land:${m.id}" aria-pressed="${m.id === selected}">${e(m.label)}${hints.has(m.id) ? `<small>${e(hints.get(m.id)!)}</small>` : ""}</button>`;
      })
      .join("")}
    <div class="orbit" aria-label="Rotate and zoom" hidden>
      ${tool("orbit:left", "left", "Rotate left")}${tool("orbit:right", "next", "Rotate right")}
      ${tool("orbit:minus", "minus", "Zoom out")}${tool("orbit:plus", "plus", "Zoom toward selection")}${tool("orbit:reset", "reset", "Front view")}
    </div>
    <span class="body-tip">Front view · Schematic</span>
  </div>`;
}

const color: Record<string, [number, number, number]> = {
  brain: [0.94, 0.63, 0.71],
  lungs: [0.94, 0.55, 0.53],
  heart: [1, 0.32, 0.3],
  liver: [0.73, 0.31, 0.22],
  kidneys: [0.97, 0.36, 0.33],
  stomach: [0.98, 0.62, 0.44],
  pancreas: [0.99, 0.76, 0.34],
  marrow: [1, 0.38, 0.35],
  bone: [0.66, 0.81, 0.8],
  skin: [0.4, 0.72, 0.79],
  circulation: [0.78, 0.32, 0.29],
  trachea: [0.73, 0.73, 0.53],
  portal_vein: [0.32, 0.65, 0.87],
  spleen: [0.66, 0.44, 0.65],
  gallbladder: [0.49, 0.75, 0.48],
};
function group(name: string) {
  if (name === "aorta") return "circulation";
  if (name.startsWith("lung")) return "lungs";
  if (name.startsWith("kidney")) return "kidneys";
  if (name.startsWith("brain")) return "brain";
  return Object.hasOwn(color, name) ? name : "bone";
}

function geometry(buffer: ArrayBuffer) {
  const data = new DataView(buffer);
  const decoder = new TextDecoder();
  if (data.getUint32(0) !== 0x42494f31) throw new Error("Unexpected anatomy format.");
  const meshes = [];
  for (let offset = 4; offset < buffer.byteLength; ) {
    const name = decoder.decode(new Uint8Array(buffer, offset, 24)).split("\0")[0]!;
    const n = data.getUint32(offset + 24, true),
      count = data.getUint32(offset + 28, true);
    offset += 32;
    const points = new Int16Array(buffer, offset, n * 3);
    offset += points.byteLength;
    const triangles = new Uint16Array(buffer, offset, count);
    offset += triangles.byteLength;
    if (!n || !count || count % 3 || triangles.some((i) => i >= n)) throw new Error("Invalid triangles.");
    const vertices = Float32Array.from(points, (x) => x / 32);
    const normals = new Float32Array(n * 3);
    for (let i = 0; i < count; i += 3) {
      const a = 3 * triangles[i]!,
        b = 3 * triangles[i + 1]!,
        c = 3 * triangles[i + 2]!;
      for (let k = 0; k < 3; k++) {
        const j = (k + 1) % 3,
          l = (k + 2) % 3;
        const v =
          (vertices[b + j]! - vertices[a + j]!) * (vertices[c + l]! - vertices[a + l]!) -
          (vertices[b + l]! - vertices[a + l]!) * (vertices[c + j]! - vertices[a + j]!);
        for (const p of [a, b, c]) normals[p + k] = normals[p + k]! + v;
      }
    }
    // Average neighboring unit normals on the small scan-derived surfaces.
    // This softens contour banding without moving vessel walls or organ borders.
    const key = group(name);
    if (key !== "brain" && key !== "skin" && key !== "bone") {
      const unit = new Float32Array(normals.length);
      for (let i = 0; i < normals.length; i += 3) {
        const length = Math.hypot(normals[i]!, normals[i + 1]!, normals[i + 2]!) || 1;
        for (let k = i; k < i + 3; k++) unit[k] = normals[k]! / length;
      }
      normals.fill(0);
      for (let i = 0; i < count; i += 3) {
        for (let k = 0; k < 3; k++) {
          const a = triangles[i + k]!,
            b = triangles[i + ((k + 1) % 3)]!;
          for (let j = 0; j < 3; j++)
            normals[3 * a + j] = normals[3 * a + j]! + unit[3 * b + j]! + 0.5 * unit[3 * a + j]!;
        }
      }
    }
    meshes.push({ key, vertices, normals, triangles });
  }
  return meshes;
}

const vert = `#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
uniform vec2 turn, zoom, center;
centroid out vec3 n;
out vec3 p;
void main(){
  mat3 r=mat3(turn.x,0.,-turn.y, 0.,1.,0., turn.y,0.,turn.x);
  p=r*point;
  vec3 rotated=r*normal;
  n=rotated*inversesqrt(max(dot(rotated,rotated),1e-12));
  gl_Position=vec4((p.xy-center)*zoom,-p.z/600.,1.);
}`;
const frag = `#version 300 es
precision highp float;
centroid in vec3 n;
in vec3 p;
uniform vec3 tint;
uniform float alpha;
uniform float selected;
out vec4 outColor;
void main(){
  // Keep the normal continuous around silhouettes and across shallow folds.
  vec3 v=n*inversesqrt(max(dot(n,n),.00001));
  float facing=clamp(v.z,0.,1.);
  float rim=pow(1.-facing,2.);
  float key=dot(v,normalize(vec3(-.45,.68,.75)));
  float diffuse=smoothstep(-.65,1.,key);
  float spec=pow(max(0.,dot(v,normalize(vec3(-.24,.37,1.)))),16.);
  vec3 lit=tint*(.42+.61*diffuse+.065*p.z/110.);
  lit+=vec3(.13,.105,.10)*spec+vec3(.035,.068,.08)*rim;
  lit+=selected*vec3(.17,.11,.04)*rim;
  float edge=smoothstep(-402.,-336.,p.y);
  outColor=vec4(lit,edge*(alpha<0.?(.055+.32*rim):alpha));
}`;

function renderer(canvas: HTMLCanvasElement, meshes: ReturnType<typeof geometry>) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) throw new Error("WebGL unavailable.");
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vert],
    [gl.FRAGMENT_SHADER, frag],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader) || "Shader error");
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Could not draw body.");
  gl.useProgram(program);
  const loc = (key: string) => gl.getUniformLocation(program, key);
  const turn = loc("turn"),
    center = loc("center"),
    zoom = loc("zoom");
  const tint = loc("tint"),
    alpha = loc("alpha"),
    selected = loc("selected");
  const surfaces = meshes.map(({ key, vertices, normals, triangles }) => {
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    for (const [i, points] of [vertices, normals].entries()) {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, triangles, gl.STATIC_DRAW);
    let low = Infinity,
      high = -Infinity;
    for (let i = 1; i < vertices.length; i += 3) {
      low = Math.min(low, vertices[i]!);
      high = Math.max(high, vertices[i]!);
    }
    return { key, vao, count: triangles.length, low, high };
  });
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return (width: number, height: number, angle: number, x: number, y: number, scale: number, active: string) => {
    // Resolve subpixel folds and fine vessels even on a 1× display.
    const ratio = Math.max(1, Math.min(2, Math.sqrt(3_500_000 / (width * height))));
    if (canvas.width !== Math.round(width * ratio)) canvas.width = Math.round(width * ratio);
    if (canvas.height !== Math.round(height * ratio)) canvas.height = Math.round(height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(turn, Math.cos(angle), Math.sin(angle));
    gl.uniform2f(center, x, y);
    gl.uniform2f(zoom, (scale * 2) / width, (scale * 2) / height);
    // Keep the skeleton as context behind the organs. Drawing translucent
    // bones on top looks like bands across the liver and lungs during rotation.
    for (const layer of ["bone", "organs", "skin", "focus"]) {
      gl.clear(gl.DEPTH_BUFFER_BIT);
      // Only translucent layers need a prepass to prevent stacking.
      const translucent = layer === "bone" || layer === "skin";
      for (const visible of translucent ? [false, true] : [true]) {
        gl.colorMask(visible, visible, visible, visible);
        gl.depthFunc(translucent && visible ? gl.EQUAL : gl.LESS);
        for (const { key, vao, count, low, high } of surfaces) {
          if (low > y + height / (2 * scale) || high < y - height / (2 * scale)) continue;
          const on = key === active;
          if ((on ? "focus" : key === "skin" || key === "bone" ? key : "organs") !== layer) continue;
          gl.uniform3fv(tint, on ? [1, 0.65, 0.31] : color[key]!);
          gl.uniform1f(selected, on ? 1 : 0);
          gl.uniform1f(alpha, on ? 1 : key === "bone" ? 0.16 : key === "skin" ? -1 : 1);
          gl.bindVertexArray(vao);
          gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
        }
      }
    }
  };
}

let pending: Promise<{ canvas: HTMLCanvasElement; draw: ReturnType<typeof renderer> }> | undefined;
async function prepare() {
  const response = await fetch("/anatomy/atlas.bin");
  if (!response.ok) throw new Error("Anatomy unavailable.");
  const canvas = document.createElement("canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", "Rotate the body with left and right arrow keys. Use plus and minus to zoom.");
  canvas.addEventListener("webglcontextlost", () => {
    pending = undefined;
  });
  return { canvas, draw: renderer(canvas, geometry(await response.arrayBuffer())) };
}

export function orbit(camera: Camera, command: string): Camera {
  const yaw = camera.yaw + (command === "left" ? -20 : command === "right" ? 20 : 0);
  const zoom = camera.zoom + (command === "plus" ? 0.5 : command === "minus" ? -0.5 : 0);
  return command === "reset"
    ? { yaw: 0, zoom: 1 }
    : { yaw: ((((yaw + 540) % 360) + 360) % 360) - 180, zoom: Math.max(1, Math.min(2.5, zoom)) };
}

export function mountBody(
  node: HTMLElement,
  initial: Camera,
  update: (camera: Camera) => void,
  choose: (id: string) => void,
) {
  const id = node.dataset.selected!;
  const leaders = node.querySelector<SVGElement>(".leaders")!;
  const tip = node.querySelector<HTMLElement>(".body-tip")!;
  let gpu: Awaited<ReturnType<typeof prepare>> | undefined;
  let camera = { ...initial };
  let active = true;
  let points: [string, number, number][] = [];
  function draw() {
    const w = node.clientWidth,
      h = node.clientHeight;
    if (!w || !h || !active) return;
    const angle = gpu ? (camera.yaw * Math.PI) / 180 : 0;
    const magnification = gpu ? camera.zoom : 1;
    const sc = Math.min(w / 780, h / 1060) * magnification;
    const project = ([x, , z]: Anchor) => x * Math.cos(angle) + z * Math.sin(angle);
    const target = positions[id]!;
    const shift = 1 - 1 / magnification;
    const baseline = 82;
    const x = shift * project(target),
      // Leave room for the crown above the brain when zooming in.
      y = baseline + (target[1] - baseline) * (id === "brain" ? Math.min(1, 1.5 * shift) : shift);
    if (gpu) {
      gpu.draw(w, h, angle, x, y, sc, id);
      tip.textContent = `${Math.abs(camera.yaw) < 2 ? "Front" : Math.abs(camera.yaw) > 178 ? "Back" : Math.round(camera.yaw) + "°"} · Drag to rotate`;
    }
    points = [];
    leaders.innerHTML = Object.entries(positions)
      .map(([key, p]) => {
        const a = w / 2 + (project(p) - x) * sc,
          b = h / 2 + (y - p[1]) * sc;
        points.push([key, a, b]);
        if (b < 0 || b > h || a < 0 || a > w) return "";
        const end = p[3] * w,
          v = p[4] * h,
          bend = end + (a - end) * 0.52;
        return `<g class="${key === id ? "selected" : ""}"><path d="M${end} ${v} H${bend} L${a} ${b}"/><circle cx="${a}" cy="${b}" r="${id === key ? 5 : 3}"/></g>`;
      })
      .join("");
  }
  const observer = new ResizeObserver(draw);
  observer.observe(node);
  const events = new AbortController();
  const opts = { signal: events.signal };
  (pending ??= prepare())
    .then((model) => {
      if (!active) return;
      gpu = model;
      const { canvas } = model;
      node.prepend(canvas);
      node.classList.add("ready");
      node.querySelector<HTMLElement>(".orbit")!.hidden = false;
      let drag: { x: number; yaw: number; moved: boolean } | null = null;
      canvas.addEventListener(
        "pointerdown",
        (ev) => {
          if (!ev.isPrimary || ev.button !== 0) return;
          canvas.setPointerCapture(ev.pointerId);
          drag = { x: ev.clientX, yaw: camera.yaw, moved: false };
        },
        opts,
      );
      canvas.addEventListener(
        "pointermove",
        (ev) => {
          if (!drag || !canvas.hasPointerCapture(ev.pointerId)) return;
          const delta = ev.clientX - drag.x;
          if (!drag.moved && Math.abs(delta) < 4) return;
          drag.moved = true;
          camera = orbit({ ...camera, yaw: drag.yaw + delta * 0.55 }, "");
          draw();
        },
        opts,
      );
      canvas.addEventListener(
        "pointerup",
        (ev) => {
          if (!drag || !ev.isPrimary) return;
          if (drag.moved) update(camera);
          else {
            const box = canvas.getBoundingClientRect();
            const d = ([, x, y]: [string, number, number]) =>
              Math.hypot(x - ev.clientX + box.left, y - ev.clientY + box.top);
            const closest = [...points].sort((a, b) => d(a) - d(b))[0]!;
            if (d(closest) < 50 * camera.zoom) choose(closest[0]);
          }
          drag = null;
        },
        opts,
      );
      canvas.addEventListener(
        "pointercancel",
        () => {
          drag = null;
          update(camera);
        },
        opts,
      );
      canvas.addEventListener(
        "keydown",
        (ev) => {
          const keys: Record<string, string> = {
            ArrowLeft: "left",
            ArrowRight: "right",
            "+": "plus",
            "=": "plus",
            "-": "minus",
            Home: "reset",
          };
          if (!Object.hasOwn(keys, ev.key)) return;
          ev.preventDefault();
          camera = orbit(camera, keys[ev.key]!);
          draw();
          update(camera);
        },
        opts,
      );
      canvas.addEventListener(
        "webglcontextlost",
        () => {
          gpu = undefined;
          node.classList.remove("ready");
          tip.textContent = "Front view · Schematic";
          node.querySelector<HTMLElement>(".orbit")!.hidden = true;
          canvas.remove();
          draw();
        },
        opts,
      );
      draw();
    })
    .catch(() => {
      pending = undefined;
      draw();
    });
  return () => {
    active = false;
    events.abort();
    observer.disconnect();
  };
}
