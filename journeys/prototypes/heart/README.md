# Inside the beating heart

[Open the offline study](Heart-review.html) or [start with the matched motion comparison](motion/main.mp4). This is a standalone review of two passages from the red cell film at revision `1a56fbf`. It leaves the release and shared design guide unchanged.

At **4:48**, watch the right ventricular wall while the cell crosses the valve. At **7:25**, watch the cell pass behind the transverse vessel. Pause and switch between **Current film** and **Prototype**. Drag or use the arrow keys on the model to orbit. Press **C** for a clean view and **Escape** to return. The timing display uses the original film clock.

| Review clip | Right passage | Left passage | What differs |
| --- | --- | --- | --- |
| [Current and proposed](motion/main.mp4) | 4:36–5:15 | 7:02–7:33 | The prototype opens anatomical regions, holds them through the passage and reduces cell glow and trail brightness. |
| [Brief occlusion](motion/occlusion.mp4) | 4:46–4:54 | 7:18–7:26 | At the crossing, compare a transparent leaflet with a leaflet that briefly hides the cell. |
| [Interior detail](motion/interior.mp4) | 4:44–4:54 | 7:16–7:26 | Compare a plain interior with the shaded cut face, relief, contact shadow and valve support cords. Both retain the cavity and its far wall. |
| [Opening time](motion/timing.mp4) | 4:39–4:57 | 7:12–7:32 | Compare immediate changes at each boundary with opening ahead, holding through traversal and closing behind. |

The recordings sample the offline player at 24 frames per second with equal crops. Each effect clip uses the same proposed frames on the right and switches off one control on the left. The virtual camera, cell path and heartbeat timing stay fixed between sides. The clips show authored motion, independent of live rendering speed.

## Scope and limits

The prototype uses the existing Cardiac Atlas valve assemblies, motion and local coordinate frame. The [resting volume](volume.py) restores an outer muscular wall around the cavities. The [section planes](section.glsl) follow an organ-local schedule. The [renderer](section.js) applies the same contraction to the wall and the exposed section, samples tissue thickness from the volume and preserves a translucent landmark at the vessel crossing. The cell is enlarged. The opening, shading and circulation path are explanatory. No blood flow or surgical opening is simulated.

The opening stays on the anterior side when the viewer orbits. From behind, intact tissue can hide the cell. The temporal sequence is specific to this route. Adaptation to other anatomy remains outside this review. For anatomy sources and license notices see **Study notes** in the player and the [source credits](../../source/rbc/README.md).

## Local replay

With the [film build dependencies](../../source/README.md) installed and a Python environment containing NumPy, SciPy and scikit-image, run `PYTHON=python node build.mjs` here. This rebuilds only the prototype HTML. The review uses the Web Graphics Library version 2 and built-in gzip decompression in a current browser.

Verified in a disposable offline Chrome profile. The current-film rendering was compared with the unchanged release at 4:48, 5:03 and 7:25. Checks covered backward seeks, toggling each effect at a fixed time, orbit, steady mode, reduced motion, desktop and narrow layout, playback and clip decoding. Keep this isolated bundle for the motion review.
