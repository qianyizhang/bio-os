# Review a shared subject

Open [Film Studio](../../../studio.html) in a browser with WebGL 2. Choose **Mitochondrion**, orbit the rim, hide the cristae and switch to **Inside a beta cell**. Compare directional light on the same pose. The two views share the playhead, zoom and orbit. **Review in film** opens the complete scene. A study reframes the scene to fit its panel. It leaves the film's timing and model intact.

Run these commands from [journeys/source](../..).

| Goal | Command | Result |
| --- | --- | --- |
| Rebuild the films and study | `npm run build` | Standalone HTML, with module usage under ignored `.artifacts/journeys/inputs/` at the repo root |
| Find films affected by a change | `npm run affected -- shared/mitochondrion.js` | Consumers and named review moments from the last build. Rebuild after changing imports. A module match can include other functions in that file. |
| Save a live reference before a refinement | `npm run studio -- --pin` | One local executable snapshot under `journeys/.artifacts/studio/`. Pinning again replaces it. Use only your own trusted local build. |
| Review the change | `npm run studio -- --compare` | Open [comparison.html](../../../.artifacts/studio/comparison.html) locally. The two short IDs identify the actual renderer bundles. |
| Update the ordinary study | `npm run studio` | Updates the public study without embedding the earlier version |
| Check the comparison | `node studio/bench/test.mjs --compare` | Exercise both linked cameras, seek, layers, opening the film and revision switching. Requires a pinned comparison build. |

The revision view matches subjects by stable sample ID and measures the offset from each cut's named event. If a sample is new or its review interval changed length, only effect comparisons are available. If a scene has been redirected, check the camera paths separately. Paired frames alone cannot test playback performance or what someone learned.

## Add a subject

Use the actual actor and a short isolated presentation in [samples.js](samples.js). Keep scientific interpretation in the journey. Expose a layer only when toggling it changes that view. For a film shot register the named event at its chapter offset in [shots.ts](../shots.ts). The capture suite includes those moments in addition to its default review time. A link alone is sufficient if the film has a different stage. For a detailed example of a specialist review see the [heart](../../../prototypes/heart/README.md).

The review tool has no editing or publishing controls. Edit the source that owns the decision. Do not edit exported HTML, recorded clips or a pinned snapshot.
