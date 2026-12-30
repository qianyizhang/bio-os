# Review a shared subject

Open [Film Studio](../../../studio.html) in a browser with WebGL 2. Choose **Mitochondrion**, orbit the rim, hide the cristae and switch to **Inside a beta cell**. Compare directional light on the same pose. The two views share the playhead, zoom and orbit. **Review in film** opens the complete scene. A study reframes the scene to fit its panel. It leaves the film's timing and model intact.

Search by subject, film title, file or collection ID such as `j10`. Choose **View link** to select a local address for the exact pose. It carries the sample, playhead, orbit, zoom, layers and comparison. Copy the part starting at `#` if another reviewer has the same build on a different machine. No address or annotation is uploaded. A saved revision is available only in a comparison build with a matching reference.

## Follow a refinement

- Open [DNA packaging](../../../studio.html#core-j04-chromatin). The camera passes behind the nucleosome. In [the film](../../../../collections/what-is-life/site/j04.html#chapter=chromatin&offset=17) a background fiber originally crossed the histones. [The scene](../../../../collections/what-is-life/river/reading.js) fades the background at grazing angles. The deposited core remains intact.
- Open [Genome in the matrix](../../../studio.html#mitochondrion-j10-traces). Hide the cristae, then bring them back. The [DNA circle](../../../../collections/what-is-life/site/j10.html#chapter=traces&offset=14) should stay readable between folds as the camera moves closer. [Its position](../../../../collections/what-is-life/partners/organelles.js) belongs to this scene. The [fold geometry](../../assets/prepared/mitochondrion.mjs) belongs to the shared model.
- For a material or effect, compare [the globe](../../../studio.html#earth) across daylight and early Earth, the [colony’s flagella](../../../studio.html#volvox) during the cutaway, or [the shore](../../../studio.html#kite) as the viewpoint moves. Check the [globe](../../../../collections/what-is-life/art/planet/globe.js), [alga](../../../../collections/what-is-life/art/alga.js) or [water shader](../../../../collections/what-is-life/memory/dusk.glsl) at its source.

Run these commands from [journeys/source](../..).

| Goal | Command | Result |
| --- | --- | --- |
| Rebuild the films and study | `npm run build` | Standalone HTML, with module usage under ignored `.artifacts/journeys/inputs/` at the repo root |
| Find films affected by a change | `npm run affected -- shared/mitochondrion.js` | Consumers and named review moments from the last build. Rebuild after changing imports. Includes the central film as `film`. A module match can include other functions in that file. |
| Find uses of a collection shader | `npm run affected -- ../../collections/what-is-life/memory/dusk.glsl` | The report follows surviving imports. A named event offers a review time, with no guarantee the effect is visible at that instant. |
| Compare two exports | `npm run review -- j04 --before=/path/to/previous/site` | Before and after stills and sampled motion under `.artifacts/journeys/j04/` at the repo root |
| Save a live reference before a refinement | `npm run studio -- --pin` | One local executable snapshot under `journeys/.artifacts/studio/`. Pinning again replaces it. Use only your own trusted local build. |
| Review the change | `npm run studio -- --compare` | Open the generated `journeys/.artifacts/studio/comparison.html` from the repository root. The two short IDs identify the actual renderer bundles. |
| Update the ordinary study | `npm run studio` | Updates the shared review page without embedding the earlier version |
| Check the comparison | `node studio/bench/test.mjs --compare` | Exercise both linked cameras, seek, layers, opening the film and revision switching. Requires a pinned comparison build. |

The revision view matches subjects by stable sample ID and measures the offset from each cut's named event. If a sample is new or its review interval changed length, only effect comparisons are available. If a scene has been redirected, check the camera paths separately. Paired frames alone cannot test playback performance or what someone learned.

For example, run `npm run affected -- assets/prepared/6ZPO.json`.
Inspect the rotor at 280 seconds in `j03` and 201 seconds in the central
[film](../../../../collections/what-is-life/site/film.html#chapter=engine).
The central film uses its [own clock](../../../../collections/what-is-life/film/cut.mjs)
and [test](../../../../collections/what-is-life/film/test.mjs). It is outside
the Studio capture selectors. The impact report excludes the web atlas,
the development rehearsal, pre-rendered previews and Studio itself.

## Add a subject

Use the actual actor and a short isolated presentation in [samples.js](samples.js). Keep scientific interpretation in the journey. Expose a layer only when toggling it changes that view. For a film shot register the named event at its chapter offset in [shots.ts](../shots.ts). The capture suite includes those moments in addition to its default review time. A link alone is sufficient if the film has a different stage. For a detailed example of a specialist review see the [heart](../../../prototypes/heart/README.md).

The review tool has no editing or publishing controls. Edit the source that owns the decision. Do not edit exported HTML, recorded clips or a pinned snapshot.
