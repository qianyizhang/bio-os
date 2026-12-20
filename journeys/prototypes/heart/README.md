# Inside the beating heart

[Open the offline study](Heart-review.html) or [start with the matched motion comparison](motion/main.mp4). The study and the [red cell film](../../RBC-lifecycle.html) share the same renderer. **Updated film** starts with all three controls on. **Earlier film** restores the previous front section and moving window from revision `1a56fbf`. The earlier wall is bundled only in this player.

At **4:48**, watch the right ventricular wall while the cell crosses the valve. At **7:25**, watch the cell pass behind the transverse vessel. Pause and switch between **Earlier film** and **Updated film**. Drag or use the arrow keys on the model to orbit. Press **C** for a clean view and **Escape** to return. The timing display uses the original film clock.

| Review clip | Right passage | Left passage | What differs |
| --- | --- | --- | --- |
| [Earlier and updated](motion/main.mp4) | 4:36–5:15 | 7:02–7:33 | The updated film opens anatomical regions, holds them through the passage and reduces cell glow and trail brightness. |
| [See through obstructions](motion/occlusion.mp4) | 4:46–4:54 | 7:18–7:26 | The left view lets the leaflet hide the cell. The right view makes the intervening leaflet and crossing vessel translucent. |
| [Interior detail](motion/interior.mp4) | 4:44–4:54 | 7:16–7:26 | Compare a plain interior with the shaded cut face, relief, contact shadow and valve support cords. Both retain the cavity and its far wall. |
| [Opening time](motion/timing.mp4) | 4:39–4:57 | 7:12–7:32 | Compare immediate changes at each boundary with opening ahead, holding through traversal and closing behind. |

The recordings sample the offline player at 24 frames per second with equal crops. Each effect clip uses the same updated frames on the right and switches off one control on the left. The virtual camera, cell path and heartbeat timing stay fixed between sides. The clips show authored motion, independent of live rendering speed.

## Scope and limits

The updated film uses the existing Cardiac Atlas valve assemblies, motion and local coordinate frame. The [resting volume](../../source/assets/heart_volume.py) restores an outer muscular wall around the cavities. The [section planes](../../source/rbc/section.glsl) follow an organ-local schedule. The [renderer](../../source/rbc/section.js) applies the same contraction to the wall and the exposed section, samples tissue thickness from the volume and preserves a translucent landmark at the vessel crossing. The cell is enlarged. The opening, shading and circulation path are explanatory. No blood flow or surgical opening is simulated.

The opening stays on the anterior side when the viewer orbits. From behind, intact tissue can hide the cell. The temporal sequence is specific to this route. For anatomy sources and license notices see **Study notes** in the player and the [source credits](../../source/rbc/README.md).

## Local replay

With the [film build dependencies](../../source/README.md) installed, run `node build.mjs` here to rebuild the study HTML from the prepared assets. The player runs offline in a current browser with Web Graphics Library (WebGL) 2 and built-in gzip decompression. The comparison videos preserve the cutaway study as recorded. The live study and release now use the same raised rim and central depression to keep the red cell visible against the heart wall.

For review, match clean frames in the player and release at 4:48, 4:50, 5:03 and 7:25. Seek backward and toggle each effect twice to check that the original pose returns. Check the controls at a narrow width, then try orbit and steady mode.
