# Explorer frontend

The static Astro app reads the generated `public/worlds/atlas.json` and `public/worlds/glp1.json` bundles. The atlas checks its seed revision before displaying the two together.

From this directory, after the root model build:

```bash
npm ci
npm run dev
```

`npm run check` checks the TypeScript sources, `npm test` exercises personal-state, route/return, sampled-view and agent-handoff contracts, and `npm run build` compiles Astro into `dist/`. The root README includes the no-install preview path for the packaged build.

## Atlas at `/`

- [Main controller](src/atlas/main.ts) owns browser history, motion, dialogs and the optional local notebook.
- [Catalog](src/atlas/catalog.ts) resolves subjects, scales, landmarks, supported settings and direct links.
- [Views](src/atlas/views.ts) joins authored illustrations to the shared selection, evidence and connection controls. [Body](src/atlas/body.ts) mounts a rotating locator with a fallback drawing. [Journey](src/atlas/journey.ts) opens available films on demand.
- [Journal](src/atlas/journal.ts) separates visited, saved, familiar, personal entries and the recall schedule. Private state stays in this browser until explicit export.
- [Questions](src/atlas/questions.ts) handles matching, suggestions and the handoff checked by [the CLI](scripts/atlas.mjs). See the [worked example](../docs/extending-worlds.md#extend-the-atlas).

Use `/#body/marrow`, `/#blood/cargo`, `/#desk/report` or `/#q/globin/assembly` to enter directly. The fragment selects a subject. Browser history restores its exact settings. A copied link excludes personal notes and previous settings.

## GLP-1 files to understand

- `src/components/WorldApp.astro`: shared document shell, styles and script entry point; the two pages select an entry encounter.
- `src/scripts/world.ts`: linked views, evidence inspector, questions, SVG scenes and interaction handling.
- `src/lib/exploration.ts`: personal state, strict import parsing, revision reconciliation, and Codex question/context exports. It has no DOM or storage dependencies.
- `src/styles/world.css`: visual system, desktop and mobile layouts, focus indicators and reduced-motion rules.
- `src/generated/world.d.ts`: generated from the Python schema. Never hand-edit this file.

## Adding to the world

New entities automatically appear in the searchable navigator. Mechanism cards and evidence inspectors are data-driven. Participant and compartment diagrams use curated coordinates for the initial lesson and assign additional rows to unfamiliar IDs. The body and beta-cell drawings are explicitly curated introductory scenes: they do not claim to be a universal anatomy renderer. Extend those drawings deliberately when a new authored lesson requires them.

The atlas and the detailed GLP-1 explorer use separate navigation and storage. Another independent materialized world still needs an explicit presentation and a reviewed way to combine compatible references.

## GLP-1 personal state

The notebook uses the browser's `localStorage`, keyed by world ID and format version. Export it to carry it between browsers, preview ports or devices. Imports validate the format, fields, world identity and current references before replacing the active exploration. If a world revision changed, missing references are reconciled while historical notebook entries retain their original context. Malformed saved data is left untouched until the learner explicitly replaces it, with a download option for recovery.

Nothing in the browser changes source claims or scientific observations. “Ask & grow” exports a real Markdown task or JSON packet for Codex; it does not call an AI service. Authored seed answers are labeled as such. New work becomes visible after Codex edits the source, validates it, rebuilds the bundle/site, and the learner reloads.

The time chart displays precomputed samples from the Python toy model. It does not calculate drug kinetics, predict patient outcomes, or treat ordered qualitative events as measured timestamps.

## Connected learning encounters

Both `/glp1/` and `/explainers/` use `src/components/WorldApp.astro` and the same controller. Legacy `/explainers/#signal` and `#persistence` URLs enter the corresponding shared encounter; a reload resumes that page's current encounter.

- `src/lib/learning-curriculum.ts` owns encounter identities, route order, named nearby questions, focus targets and claim references.
- `src/lib/scene.ts` draws the selected cell pathway and linked organ stops. `src/lib/anatomy.ts` renders static teaching meshes on demand and handles rotation. The [3D credits](public/licenses/organs.txt) describe the independent source frames.
- `src/lib/learning-session.ts` owns transitions and exact return snapshots. A frame contains case, lens, scale, selection, ordinal step, independent day cursor, selected signal case, authored-question identity and disclosures. It does not calculate biology.
- `src/lib/learning-effects.ts` presents the selected scenario's steps and precomputed samples. `selectedSample` is also used by the explorer chart. Instrument geometry stays in `explainer-art.mjs`.
- `src/lib/reading-route.ts` derives the question, route map, onward/return controls and evidence references. The controller owns DOM events and storage.

Add a route by ordering existing encounter IDs and adding useful relationships. A new question using an existing effect adds curriculum content and references; it needs no session-engine changes. New effects belong in the presentation module. The dynamic curriculum test exercises this seam.

Navigation is tab-local (`sessionStorage`), separate from the portable notebook. The live session view is also the exploration view used for question exports. A detour snapshots that view; Return restores it while leaving all newer notebook entries intact. Reload validates the saved session and every return against the exact world revision. Authored answers and their dismissal survive reload; a deliberate case change clears the prior answer. Invalid or stale navigation is rejected with a notice; historical journal reconciliation remains in `exploration.ts`. No visit is treated as mastery.

Changing from native GLP-1 to semaglutide is explicit and starts the new post-entry clock at day zero. Switching between oral and injected semaglutide retains the day and matches explanation steps by stable ID. Event order is never converted to elapsed days. The shared normalized curves omit absorption; overlapping lines do not establish equal exposure.
