---
name: journey-polish
description: Polish or critique 3D shots in Bio OS Human Biology and What Is Life? journeys. Use for cheap primitives, dense repeated detail, model realism, cutaways, contact, camera or label drift, and matched before/after review.
---

# Journey polish

Pick an observable action. For example, at 515 seconds in Cell division, follow one planted motor head as its track slides. For a series, group shots by shared cause and try the hardest view first. For critique only, stop at the diagnosis and examples.

## Find the cause

- Resolve the collection first. Human Biology uses [film IDs](../../../journeys/source/shared/films.ts) such as `cycle` and `incretin`. What Is Life? uses [its own register](../../../collections/what-is-life/source/releases.mjs) with IDs such as `j03`. Capture in playback seconds.
- Inspect a clean frame, the approach and an orbit. Hide the foreground or switch the effect off. If only one angle fails, try framing or a local reveal before remodeling.
- Preserve the trusted export before rebuilding. For a shared part, use [Studio’s affected report](../../../journeys/source/studio/bench/README.md#follow-a-refinement) to find consumers, then confirm where the part is visible. Fix a staging problem in the scene that owns it.

## Choose the smallest convincing change

| Symptom | Technique and working example |
| --- | --- |
| Rows of beads, pits or identical ovals | Shape a [continuous bed with varied roots](../../../journeys/source/metabolism/mucosa.js). Use broad stain and grazing light. Resolve cell boundaries only as the camera approaches. Keep distinct particles where the viewer follows one. |
| Overlapping balloons | [Fit cell surfaces](../../../journeys/source/metabolism/packing.js) to neighboring cells and vessel clearances. Check the silhouette from the side. |
| Generic machinery | Inspect credited [existing assets](../../../journeys/source/README.md#rebuilding-the-checked-in-geometry) first. Keep the same landmarks in a reduced surface, ribbon and close-up. Separate structural evidence from authored motion. |
| Sliding contact or floating label | Drive the mesh, attachment and label from the same surface coordinates or moving support. Test [contact relative to the track](../../../journeys/source/cycle/motion.test.js) or [clearance](../../../journeys/source/rbc/motion.test.js) through the action. |
| A pasted-on cut or crawling texture | [Open only the obstructing surface](../../../journeys/source/shared/reveal.js) and retain the far wall. Anchor detail in material coordinates, filter subpixel patterns and reuse buffers. |

For a moving sheet, try [the fold starter](assets/fold.mjs) and [its contact test](assets/fold.test.mjs) with `node --test .agents/skills/journey-polish/assets/fold.test.mjs` from the repo root. Adapt the profile and import paths in the owning scene. Keep the film independent of the skill.

## Judge the action

Use [`review --at`](../../../journeys/source/README.md#compare-one-shot) to iterate on one shot. Watch at normal speed, seek back, and check the label and the next scale. If timing changed, match the biological event in each cut separately. Follow [the visual standard](../../../journeys/design.md#review-stylized-anatomical-realism-in-motion) and the repository checks for the affected scope. Show the revised view first, link the comparison, and state what remains schematic.
