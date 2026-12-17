# Authoring the three biological journeys

To change the time spent watching a valve, edit its shot duration in [the timeline](shared/timeline.ts), rebuild, then inspect the chamber, locator and caption together. In the first two films, playback seconds are derived from cumulative shot durations. The division film uses one 810-second clock for its stage and cues. The reduced division scene maps the same poses onto a shorter interval. Experimental rates remain separate.

From this directory with Node.js 22.18 or a newer long-term support release, npm and Google Chrome installed, run

```sh
npm ci
npm run build
npm test
```

Use `node build.mjs dna`, `node build.mjs rbc` or `node build.mjs cycle` for just one export. Each file runs offline. Keep the three files together for the **Journeys** navigator. Each destination offers a related scene and a direct start. The red cell film uses the browser’s built-in gzip decoder. Run `node ../prototypes/heart/build.mjs` to refresh the [offline comparison](../prototypes/heart/README.md) after changes to the heart. The [design standard](../design.md) describes shot selection and visual review.

## Shared responsibilities

- [Player](shared/player.ts), [timeline](shared/timeline.ts), [detail choices](shared/detail.ts) and [story records](shared/story.ts) use strict TypeScript. The scene renderers remain JavaScript. The red cell stage still uses its original motion coordinates, including the historical opening offset. Change pacing in the timeline. Update local cue keys if changing the internal action.
- The [template](shared/page.html) has named slots for brand, map and film controls. [Explore](shared/explore.js) uses the same target for a glossary button’s text and its action. Use `labels` for selectable components and `termTarget` for a timed insert. [Connect](shared/connect.js) accepts only registered sibling files and restores the prior view on return.
- [Visibility](shared/reveal.js) owns the positive layer defaults and depth test for thin foreground structures. Anchor each passage to its local anatomy, then project it after the camera moves. The torso overview can follow a short route segment. The [heart section](rbc/section.js) opens whole compartments in their resting frame and deforms them with the muscle.
- [Geography](shared/geography.js), [body cutaway](shared/anatomy.js), [erythroblast](shared/erythroblast.js), [ribbons](shared/forms.js) and [density surfaces](shared/density.js) are shared. The same landmark can survive different camera paths and triangle counts.
- [Red cell](rbc/README.md), [gene expression](dna/README.md) and [division](cycle/README.md) retain their own direction, evidence and glossary associations. Each export contains only its required mesh sets.

## Rebuilding the checked-in geometry

Ordinary builds need only the prepared files. The following order reproduces both levels of anatomy and the molecular surfaces. See the film guides for source credits and Python dependencies. The anatomy steps read a sibling med-assets checkout.

```sh
node rbc/prepare-torso.mjs
node assets/pack-overview.mjs
node assets/pack-core.mjs
PYTHON=python node assets/pack-heart.mjs
PYTHON=python node assets/pack-volume.mjs
python rbc/check_torso.py
(cd dna && shasum -a 256 -c structures.sha256 && python models.py)
python assets/prepare_surfaces.py
python rbc/prepare.py
```

| Prepared geometry | Source and limits |
| --- | --- |
| [Full body](rbc/torso.json) and [overview](assets/overview.json) | BodyParts3D skeleton with grouped TotalSegmentator organs. Signed coordinates in 1/32 mm. Preserve the marrow opening and the vertebral contours in the approach. See [notices](rbc/organ-notices.txt). |
| [Heart](assets/heart.json) | med-assets `heart/Cardiac_Atlas_Animated/Heart_Cutaway_Animated.glb`. Fitted valve assemblies and 25 synchronized samples. [Section preparation](assets/heart_section.py) uses NumPy, SciPy and scikit-image to build the chamber walls, vessel branches and cut surface. The [valve packer](assets/pack-heart.mjs) also builds the earlier front section for comparison only. The [volume packer](assets/pack-volume.mjs) stores the intact mesh and compressed tissue field in [heart-volume.json](assets/heart-volume.json). Both use the [same edge checks](assets/simplify-wall.mjs). The wall motion and simplified cords are authored for this film. Its local coordinates serve the enlarged section only. |
| [Traces and hemes](assets/2hhb.json) and [envelopes](assets/globin-shells.json) | [2HHB](https://www.rcsb.org/structure/2HHB), centered in angstroms. Envelopes approximate the deoxygenated structure. They do not measure changes in volume as oxygen binds. |
| [Nucleosome](assets/nucleosome.json) | Human histone and DNA traces from [2CV5](https://www.rcsb.org/structure/2CV5). The [packer](assets/pack-core.mjs) uses a pinned local deposit. |
| [Transferrin](assets/transferrin.json) | [3V83](https://www.rcsb.org/structure/3V83) chain A, recentered between iron sites and rotated to align them. The two lobes are a smoothed density surface. [Local input](assets/3V83.pdb.gz) under the [Protein Data Bank dedication](https://www.rcsb.org/pages/usage-policy). |

## Review

The offline suite includes a [two-companion test](shared/connect.test.cjs) for arrival and return. It checks detours, timing, cue visibility, narrow-screen control collisions and marrow sightlines and chromosome inheritance. Compare paired motion at the same event in successive builds. Check near geometry during travel, orbit and backward seeks. A central sightline test leaves side views and transient occlusion for visual review. These are teaching models with authored motion.
