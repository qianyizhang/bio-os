// Static teaching surfaces from scripts/extract_anatomy.py. A small orthographic
// depth buffer also works in browsers without GPU acceleration. No idle frames.
interface Mesh { vertices: Float32Array; triangles: Uint16Array }
const cache = new Map<string, Promise<Mesh>>();
const poses = new Map<string, { yaw: number; pitch: number }>();

async function load(name: string): Promise<Mesh> {
  const response = await fetch(`${import.meta.env.BASE_URL}anatomy/${name}.bin`);
  if (!response.ok) throw new Error("Surface unavailable");
  const data = await response.arrayBuffer();
  const count = new DataView(data).getUint32(0, true);
  const vertices = new Float32Array(data, 4, count * 6);
  const triangles = new Uint16Array(data, 4 + vertices.byteLength);
  if (!count || !triangles.length || triangles.length % 3 || triangles.some(i => i >= count))
    throw new Error("Invalid teaching surface");
  return { vertices, triangles };
}

function draw(canvas: HTMLCanvasElement, mesh: Mesh, yaw: number, pitch: number, moving: boolean) {
  const { vertices: v, triangles: t } = mesh;
  const size = moving ? 240 : Math.min(850, Math.ceil(canvas.clientWidth * 2));
  if (!size) return;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const image = ctx.createImageData(size, size);
  const depth = new Float32Array(size * size).fill(-2);
  const p = new Float32Array(v.length / 6 * 4);
  const c = Math.cos(yaw), s = Math.sin(yaw), u = Math.cos(pitch), w = Math.sin(pitch);
  const half = size / 2;
  for (let i = 0, j = 0; i < v.length; i += 6, j += 4) {
    const z = c * v[i+2]! - s * v[i]!;
    p[j] = half * (1 + c * v[i]! + s * v[i+2]!);
    p[j+1] = half * (1 - u * v[i+1]! + w * z);
    p[j+2] = u * z + w * v[i+1]!;
    const nz = c * v[i+5]! - s * v[i+3]!;
    const x = c * v[i+3]! + s * v[i+5]!, y = u * v[i+4]! - w * nz, front = u * nz + w * v[i+4]!;
    const diffuse = -.43*x + .65*y + .63*front;
    const gloss = Math.max(0, -.23*x + .36*y + .90*front) ** 30;
    p[j+3] = .56 + .42 * diffuse + .18 * gloss + .10 * (1 - Math.abs(front));
  }
  // Interpolate depth and light across each triangle. Keep the nearest surface.
  const gold = canvas.dataset.mesh === "pancreas";
  for (let i = 0; i < t.length; i += 3) {
    const a = t[i]! * 4, b = t[i+1]! * 4, d = t[i+2]! * 4;
    const x = p[a]!, y = p[a+1]!, bx = p[b]! - x, by = p[b+1]! - y;
    const dx = p[d]! - x, dy = p[d+1]! - y, det = bx*dy - by*dx;
    if (Math.abs(det) < .0001) continue;
    const right = Math.min(size - 1, x + Math.max(0,bx,dx)), bottom = Math.min(size - 1, y + Math.max(0,by,dy));
    const left = Math.max(0, Math.ceil(x + Math.min(0,bx,dx)));
    for (let py = Math.max(0,Math.ceil(y + Math.min(0,by,dy))); py <= bottom; py++) {
      for (let px = left; px <= right; px++) {
        const f = ((px-x)*dy - (py-y)*dx) / det, g = ((py-y)*bx - (px-x)*by) / det;
        const h = 1-f-g;
        if (f < 0 || g < 0 || h < 0) continue;
        const k = py*size + px, z = h*p[a+2]! + f*p[b+2]! + g*p[d+2]!;
        if (depth[k]! >= z) continue;
        depth[k] = z;
        const light = h*p[a+3]! + f*p[b+3]! + g*p[d+3]! + z * .095;
        image.data[4*k] = 84 + 169*light;
        image.data[4*k+1] = 25 + (gold ? 169 : 134)*light;
        image.data[4*k+2] = 28 + (gold ? 84 : 112)*light;
        image.data[4*k+3] = 255;
      }
    }
  }
  ctx.putImageData(image, 0, 0);
}

export function mountAnatomy(root: HTMLElement) {
  const observer = new ResizeObserver(entries => {
    for (const entry of entries) redraw.get(entry.target)?.();
  });
  const redraw = new Map<Element, () => void>();
  for (const canvas of root.querySelectorAll<HTMLCanvasElement>("canvas[data-mesh]")) {
    const name = canvas.dataset.mesh!;
    const button = canvas.closest("button")!;
    const initial = name === "stomach" ? .6 : 0;
    const pose = poses.get(name) ?? { yaw: initial, pitch: 0 };
    poses.set(name, pose);
    const request = cache.get(name) ?? load(name);
    cache.set(name, request);
    request.then(mesh => {
      if (!canvas.isConnected) return;
      let dragging = false, startX = 0, startY = 0, startYaw = 0, startPitch = 0;
      let frame = 0;
      const paint = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          if (canvas.isConnected) draw(canvas, mesh, pose.yaw, pose.pitch, dragging);
        });
      };
      redraw.set(canvas, paint);
      observer.observe(canvas);
      canvas.onpointerdown = event => {
        if (event.button !== 0) return;
        canvas.setPointerCapture(event.pointerId);
        startX = event.clientX; startY = event.clientY;
        startYaw = pose.yaw; startPitch = pose.pitch; dragging = false;
      };
      canvas.onpointermove = event => {
        if (!canvas.hasPointerCapture(event.pointerId)) return;
        const dx = event.clientX - startX, dy = event.clientY - startY;
        if (!dragging && Math.hypot(dx,dy) < 4) return;
        dragging = true;
        pose.yaw = startYaw + dx * .017;
        pose.pitch = startPitch + dy * .017;
        paint();
      };
      canvas.onpointercancel = () => { dragging = false; paint(); };
      canvas.onclick = event => {
        if (dragging) { event.stopPropagation(); dragging = false; paint(); }
      };
      const resetPose = () => { pose.pitch = 0; pose.yaw = initial; paint(); };
      button.onkeydown = event => {
        if (event.key === "Home") resetPose();
        else if (event.key === "ArrowLeft" || event.key === "ArrowRight") pose.yaw += event.key === "ArrowLeft" ? -.3 : .3;
        else if (event.key === "ArrowUp" || event.key === "ArrowDown") pose.pitch += event.key === "ArrowUp" ? -.3 : .3;
        else return;
        event.preventDefault(); paint();
      };
      const reset = root.querySelector<HTMLButtonElement>(`[data-reset="${name}"]`);
      if (reset) reset.onclick = resetPose;
    }).catch(() => {
      cache.delete(name);
      if (!canvas.isConnected) return;
      const message = document.createElement("span");
      message.className = "mesh-error";
      message.textContent = "3D unavailable";
      canvas.replaceWith(message);
      if (button.classList.contains("is-current")) {
        root.querySelectorAll<HTMLElement>("[data-reset], [data-action=inspect-organ]").forEach(control => control.hidden = true);
      }
      const retry = root.querySelector<HTMLButtonElement>("[data-mesh-retry]");
      if (retry) retry.hidden = false;
    });
  }
  return () => observer.disconnect();
}
