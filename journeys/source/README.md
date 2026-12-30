# Authoring offline journeys

[Open the collection](../index.html). **The red cell** contains journeys 01–03. **Metabolism** contains [the meal](meal/README.md), [insulin](beta/README.md), [diabetes](diabetes/README.md) and [GLP-1](incretin/README.md). The previews of [The red cell](../previews/The-red-cell.mp4) and [Metabolism](../previews/Metabolism.mp4) are silent montages of accelerated passages. Use the interactive films to judge timing.

Before building from Git, [fetch the Git LFS assets](../../README.md#develop-with-codex). Follow [Media and review evidence](../../docs/verification.md#media-and-review-evidence) when sharing comparisons.

To change the time spent watching a valve, edit its shot duration in [the timeline](shared/timeline.ts), rebuild, then inspect the chamber, locator and caption together. In the first two films, playback seconds are derived from cumulative shot durations. The division film uses one 810-second clock for its stage and cues. The reduced division scene maps the same poses onto a shorter interval. Experimental rates remain separate.

The [gut signal film](incretin/README.md) reads the compiled GLP-1 world. After a model change, run `uv run bio-os build` at the repository root first. Then, from this directory with Node.js 22.18 or a newer long-term support release, npm and Google Chrome installed, run

```sh
npm ci
npm run build
npm test
```

Use `node build.mjs` followed by a [film ID](shared/films.ts) for one export, such as `node build.mjs dna` or `node build.mjs incretin`. Each film runs offline. Keep the seven Human Biology HTML files together for **Journeys**. **From start** plays another film. A related time opens a paused scene and offers a return. The collection page also needs the [previews](../previews/) folder. The red cell film uses the browser’s built-in gzip decoder. Run `node ../prototypes/heart/build.mjs` to refresh the [offline comparison](../prototypes/heart/README.md) after changes to the heart. The [design standard](../design.md) describes shot selection and visual review.

To make a film available in the free explorer, follow [Extend the atlas](../../docs/extending-worlds.md#extend-the-atlas). Check the [film directory](../../knowledge/atlas/films.yaml) and [investigation offsets](../../knowledge/atlas/investigations.yaml) after retiming. Rebuild the atlas data and web app to refresh the embedded copies.

The independent [What Is Life?](../../collections/what-is-life/README.md) build uses [the directed player](shared/directed.js) with its own destinations, titles and credits. Its [central film](../../collections/what-is-life/README.md#edit-the-film) uses the same 3D stage with its own cut and player. It has a separate film register and directory. Its current numbers identify first-edition exports. The [ten independent journeys](../../collections/what-is-life/plan.md#explore) use stable slugs such as `cell-death`. Use these slugs in the review and affected commands.

## Direct a shot

1. For Human Biology, choose the film in [the registry](shared/films.ts). For What Is Life?, use its [chapter register and authoring guide](../../collections/what-is-life/README.md#change-a-first-edition-scene). Each release has a folder, a browser test and a review time in film seconds. Add reciprocal related moments only where a viewer can follow a real connection. A standalone film can use an empty `related` object.
2. For a timed close-up, follow the right-heart insert in [the timeline](shared/timeline.ts). The surrounding motion holds at coordinate 263 for 52 playback seconds. The `inspection` record sets `closer` to `valves` and `at.valves` to 18 seconds inside the shot. Moving an earlier cut moves the glossary destination with it. The [circulation renderer](rbc/circuit.js) samples the local clock. Keep the camera and mechanism choreography in the film.
3. Connect a term to a visible actor with `labels` or to an insert with `timeline.target`. Choose a film-local source or reuse [shared references](shared/refs.ts). Keys like `precursor` are local to a story.
4. For a world-backed shot, follow [the rehearsal](studio/rehearsal/build.mjs). Its first shot selects `glp1r`, `receptor_activation` and `c_receptor_signaling`. The [resolver](shared/world.ts) checks participation and citations. Use compiled cases for alternative outcomes. From the repo root, run `uv run bio-os build` after world edits, then `npm --prefix journeys/source run rehearse`. Open `.artifacts/journeys/GLP1-rehearsal.html` and switch glucose to **Unspecified**. The receptor remains available and insulin output reads **not predicted**.

## Direct a metabolic scene

Start with [one story](meal/story.ts). Give a chapter a duration, location, mechanism and evidence, then place short cues in chapter seconds. The first focus in a cue gets the moving label. Its key must also exist in the scene’s `marks` and the film’s `terms`. A second focus can appear on pause. The [direction helper](metabolism/direction.ts) computes the glossary destinations and rejects missing references.

A scene takes a Three.js group and returns a function of local seconds and the selected view. Return a camera pose, named marks and a short action caption. Use `takes` to change fields at a cue boundary. For an optional comparison, choose a chapter time, give each choice a result and make the same change visible in the scene. [Muscle](diabetes/response.js) replays the same receptor encounter and changes the intracellular response.

The stage normally builds a scene on its first visit. If that stalls a dissolve, the optional last argument to [movie](meal/movie.js) lists the scenes to prepare before playback. Check both the first play and the opening time when changing it.

A full build writes [the collection](../index.html) from [its template](collection.html) and [moment choices](collection.mjs). A comparison link uses the chapter’s authored time. Other moment links specify playback seconds. Sample the poster in clean cinema mode and save it as `previews/<film id>.webp`. Rebuild all films when changing the registry or shared controls. Individual builds leave the collection alone.

## Shared responsibilities

- [Session](shared/runtime/session.ts) keeps the origin and up to seven recent detours in memory. [Explore](shared/explore.js) saves layers, speed and labels. Each film captures its selection and camera. Use **Back** for one step or **Resume film** for the main path. Scrubbing or choosing a chapter clears history.
- [Playback](shared/runtime/clock.ts), [orbit recovery and projection](shared/camera/orbit.ts) and [labels, evidence and rulers](shared/presentation/overlay.ts) preserve common behavior while films own camera paths, label lanes and calibrated dimensions.
- [Player](shared/player.ts), [timeline](shared/timeline.ts), [detail choices](shared/detail.ts) and [story records](shared/story.ts) use strict TypeScript. The scene renderers remain JavaScript. The red cell stage still uses its original motion coordinates, including the historical opening offset. Change pacing in the timeline. Update local cue keys if changing the internal action.
- The [template](shared/page.html) has named slots for brand, map and film controls. [Explore](shared/explore.js) uses the same target for a glossary button’s text and its action. Use `labels` for selectable components and `termTarget` for a timed insert. [Connect](shared/connect.js) accepts only registered sibling files and restores the prior view on return.
- [Visibility](shared/reveal.js) owns the positive layer defaults and depth test for thin foreground structures. Anchor each passage to its local anatomy, then project it after the camera moves. The torso overview can follow a short route segment. The [heart section](rbc/section.js) opens whole compartments in their resting frame and deforms them with the muscle.
- [Geography](shared/geography.js), [body cutaway](shared/anatomy.js), [marrow](shared/marrow.js), [erythroblast](shared/erythroblast.js), [ribbons](shared/forms.js) and [density surfaces](shared/density.js) are shared. The same landmark can survive different camera paths and triangle counts.
- [Red cell](rbc/README.md), [gene expression](dna/README.md) and [division](cycle/README.md) retain their own direction, evidence and glossary associations. Each export contains only its required mesh sets.

## Rebuilding the checked-in geometry

The [shared model handoff](../../docs/shared-models.md) governs the
[prepared working set](assets/prepared/) and its [lock](assets/med-assets.lock.json).
A full build checks the local set first. Edit admitted shapes and packing recipes
in med-assets. Keep shot-specific fits and motion with their readers.

The [mitochondrion adapter](shared/mitochondrion.js) loads the [shared section](assets/prepared/mitochondrion.mjs) and exposes the outer and inner surfaces, folds and cut edges of each copy. Geometry and materials are shared. Keep changes to visibility on the individual mesh.

For moving parts, follow [division](shared/division.js). The group owns local geometry, markers give camera targets and `animate` sets a pose directly. The red cell wrapper selects the lighter geometry and maps a shorter clock onto the same poses. Check both consumers before changing a shared landmark.

Ordinary builds use the checked-in working set. For an update, follow
[shared model review](../../docs/shared-models.md). To reproduce the local
film-specific derivatives from this directory, use Python 3.12 with the
[cell dependencies](https://github.com/qianyizhang/med-assets/blob/main/models/molecular/recipes/cell.txt)
and installed Studio dependencies. The atlas extractor, torso and heart
packers read the hydrated med-assets checkout. Run in a disposable checkout
first and compare each output. The bowel exterior feeds the body packer.

```sh
python ../../scripts/extract_anatomy.py
node rbc/prepare-torso.mjs
node assets/pack-overview.mjs
PYTHON=python node assets/pack-heart.mjs
PYTHON=python node assets/pack-volume.mjs
python rbc/check_torso.py
node assets/metabolism/pack-body.mjs
python rbc/prepare.py
node ../../collections/what-is-life/crystal/pack-reader.mjs
python ../../scripts/prepare_atlas.py --check
```

The [molecular recipes](https://github.com/qianyizhang/med-assets/tree/main/models/molecular) include the [Life references](../../collections/what-is-life/structures/README.md).
The [cell forms](https://github.com/qianyizhang/med-assets/tree/main/models/cell_forms) supply the biconcave profiles, fitted cell envelopes, membrane sections and mitochondrial shape.

| Prepared geometry | Source and limits |
| --- | --- |
| [Full body](rbc/torso.json) and [overview](assets/overview.json) | BodyParts3D skeleton with grouped TotalSegmentator organs. Signed coordinates in 1/32 mm. Preserve the marrow opening and the vertebral contours in the approach. See [notices](rbc/organ-notices.txt). |
| [Heart](assets/heart.json) | med-assets `heart/Cardiac_Atlas_Animated/Heart_Cutaway_Animated.glb`. Fitted valve assemblies and 25 synchronized samples. [Section preparation](assets/heart_section.py) uses NumPy, SciPy and scikit-image to build the chamber walls, vessel branches and cut surface. The [valve packer](assets/pack-heart.mjs) also builds the earlier front section for comparison only. The [volume packer](assets/pack-volume.mjs) stores the intact mesh and compressed tissue field in [heart-volume.json](assets/heart-volume.json). Both use the [same edge checks](assets/simplify-wall.mjs). The wall motion and simplified cords are authored for this film. Its local coordinates serve the enlarged section only. |
| [Traces and hemes](assets/prepared/2hhb.json) and [envelopes](assets/prepared/globin-shells.json) | [2HHB](https://www.rcsb.org/structure/2HHB), centered in angstroms. Envelopes approximate the deoxygenated structure. They do not measure changes in volume as oxygen binds. |
| [Precursor landmarks](assets/prepared/precursor.json) | [Pore core](https://www.rcsb.org/structure/7TBJ) in nanometers and [ribosomal subunits](https://www.rcsb.org/structure/6QZP) in angstroms. [The gene film packer](https://github.com/qianyizhang/med-assets/blob/main/models/molecular/recipes/expression.py) reduces the same deposits for the cell views in 01 and 02. Both landmarks are enlarged. |
| [Nucleosome](assets/prepared/nucleosome.json) | Human histone and DNA traces from [2CV5](https://www.rcsb.org/structure/2CV5). The [packer](https://github.com/qianyizhang/med-assets/blob/main/models/molecular/recipes/core.mjs) uses a pinned local deposit. |
| [Metabolic series](assets/metabolism/README.md) | Shared abdominal frame and selected protein traces and envelopes. The [abdomen](metabolism/abdomen.js) places authored routes over the organ meshes. Keep the placement and original notices with the film. |
| [Transferrin](assets/prepared/transferrin.json) | [3V83](https://www.rcsb.org/structure/3V83) chain A, recentered between iron sites and rotated to align them. The two lobes are a smoothed density surface. [Pinned input](https://github.com/qianyizhang/med-assets/blob/main/models/molecular/source/3V83.pdb.gz) under the [Protein Data Bank dedication](https://www.rcsb.org/pages/usage-policy). |

## Review

[Film Studio](../studio.html) lets you inspect shared subjects and compare effects or pinned revisions. See [the workbench guide](studio/bench/README.md) for impact reports and in-context samples.

Run these from `journeys/source`. Captures require FFmpeg with libx264. The ordinary tests use only Chrome and the installed project dependencies.

### Compare one shot

Use `--at` with one released film ID and playback seconds, to the nearest hundredth. For example, `npm run review -- j06 --at=381 --capture-only` shows the villus in *What Is Life?*. For Human Biology, the gut signal film is `incretin`. The development rehearsal is `glp1`.

For a paired review, save the trusted export once before editing. Keep the same directory for each pass.

```sh
mkdir -p ../../.artifacts
before=$(mktemp -d ../../.artifacts/lining.XXXXXXXX)
cp ../A-message-from-the-gut.html "$before/"

# After each edit to the lining
node build.mjs incretin
npm run review -- incretin --at=62 --capture-only --before="$before"
```

Open `../../.artifacts/journeys/incretin/at-62/index.html`. Check the clean silhouette, synchronized motion, paused labels, phone layout and orbit. Each time has its own working folder. The two versions share one video playhead. Near either end of a film the clip shortens to the available interval. After retiming, compare the same event at its two respective times. Omit `--capture-only` to build and run the film checks.

### Review a film or collection

| Command | Result |
| --- | --- |
| `npm run review -- cycle` | Build and test division, then open `../../.artifacts/journeys/cycle/index.html` for chapters, orbit, phone and a two-second motion sample. |
| `npm run review -- incretin` | Check both glucose cases, the remaining fractions, controls, links and the receptor close-up. |
| `npm run review -- j04` | Build the companion collection, test Journey 04, and capture its chapters, named events and motion. Use `prologue` or `epilogue` for a framing film. |
| `npm run review -- what-is-life --capture-only` | Make review sheets for the entire standalone collection from the existing exports. |
| `npm run review` | Check and capture both collections and the development rehearsal. |
| `npm run review -- rbc --before=/path/to/old-exports` | Compare both exports at matched chapter entries and playback times. The directory holds the original HTML files. |
| `npm run review -- dna --capture-only` | Sample the existing HTML without rebuilding or rerunning the interaction suite. |

The studio replaces its working samples on each run. Clips sample deterministic seeks at 12 frames per second. Use actual playback to judge pacing and performance. From the repository root, `uv run python scripts/check.py --journeys` checks both products without recording clips.

The [What Is Life? suite](../../collections/what-is-life/test.mjs) checks the film and reader destinations, the preview clock, repeated detours and the original Chinese text in both interface languages.

The offline suite checks [the two Human Biology series and preview playback](studio/collection.test.mjs) and [arrival and return from either lineage companion](shared/connect.test.cjs). It checks detours, timing, cue visibility, narrow-screen control collisions and marrow sightlines and chromosome inheritance. Compare paired motion at the same event in successive builds. Check near geometry during travel, orbit and backward seeks. A central sightline test leaves side views and transient occlusion for visual review. These are teaching models with authored motion.
