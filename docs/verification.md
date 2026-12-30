# Release verification

Check the source contracts, then exercise the built browser. Dated sections below describe the builds tested at that time.

## Standalone collections

For a shared input change, follow [shared model review](shared-models.md) before accepting the rebuilt shots.

Run `uv run python scripts/check.py --journeys` in the full checkout for both collections, Film Studio and the GLP-1 rehearsal alongside the world and web checks. The [film production guide](../journeys/source/README.md#review) covers motion samples. The [independent collection](../collections/what-is-life/README.md#build-and-check) has a separate offline directory and ZIP.

- In [Watch](../collections/what-is-life/site/film.html), open the chapter map, switch language, inspect Sources, and return from both a reading and a journey detour. Verify the original time and playing or paused state. On a narrow screen, follow the same red carrier from the electron handoff at 4:19 through the opening at 4:53. Compare the DNA loop at 6:30 with the ancestral illustration at 6:36. Check both directions of flow at 8:13, the closing title, replay and recovery from an obsolete chapter link.
- In Explore, try a question from the gallery and a chapter from its disclosure. Switch language in a comparison, then inspect its evidence. In Read, open a question, follow a second detour and return twice. Check that the original paragraph and language remain in place.
- Enable **First-edition links** and open a chapter from a secondary passage in the Chinese essay. Scrub, open **Essay** or **阅读**, switch languages and return twice. The passage, chapter and playback position should agree. Try the last frame and the link to the next film. A missing chapter should offer a local recovery link.
- In the first-edition preview, pause and seek between cuts. The link to the interactive scene must use that chapter’s clock. Try the transcript, the expanded view and Escape. Check a short portrait phone and a landscape phone, including a comparison with a long scope note.
- Run the [reader and film suite](../collections/what-is-life/test.mjs) against the extracted viewing folder with Chrome offline. Compare the body to the supplied Markdown in both interface languages. Check the rights notice, paragraph anchors and film links. The ZIP contains the rendered essay. Keep the Markdown source, Studio and review captures out of the ZIP.
- In [Film Studio](../journeys/source/studio/bench/README.md), orbit a model, compare the same time with a layer hidden and restore the view from its link. Use the pinned comparison test after changing a shared effect. Check the transition in each affected film as well as the isolated pose.

Automated coverage checks links, timing and rendered interaction. Review the underlying science, readability and learning value separately. A comparison of selected frames cannot rule out brief occlusions between samples.

## Media and review evidence

- Run `git lfs pull` before building from Git. [Git LFS](../.gitattributes) stores published MP4 previews and binary anatomy meshes. The shared molecular packages retain their own deposits in med-assets. Keep the preview exceptions in [the ignore rules](../.gitignore) aligned with the offline collections.
- Prefer WebP for raster images. JPEG works well for photographs and review frames. Use lossless WebP for fine text or transparency and PNG when a consumer requires it.
- Keep working captures in `.artifacts/`. Publish selected before/after images, comparison videos and reports as [pull request artifacts](https://docs.github.com/en/pull-requests/reference/pull-request-artifacts) on the relevant PR at the full tested commit. Match the shot, time and viewport. Summarize the result and limitations in the PR and verify the attachment opens.
- Keep original evidence needed for future review independently of the PR. If there is no PR, keep comparisons local. Exclude private material from shared artifacts.

## Atlas browser check

Run `uv run python scripts/check.py` from the repository root. In the full checkout with Chrome and the Journey test dependencies installed, serve the generated preview in one terminal and exercise it from another.

```sh
python3 preview.py --port 4391
```

```sh
node scripts/verify_atlas.mjs 4391
```

The [browser test](../scripts/verify_atlas.mjs) uses disposable Chrome contexts, a loopback server and fictional inputs. Add `--capture` to keep working screenshots under `.artifacts/open-atlas/`. It checks the report round trip, all illustrated steps and landmarks, access to evidence at narrow width, comparisons, codon replay, shared flow settings, rotation, GLP-1 cases, both film modes and restoration. The discovery check covers entry sites, the age comparison, the drug warning, links between marked and unvisited questions, the GLP-1 notebook index, public collection links and an unmatched question through preview and download. The detour from β-globin assembly opens the pocket view and can reopen the film at the original playhead. Missing optional films are reported separately. It also exercises malformed files, revision reconciliation, unavailable storage and recovery after missing data.

For visual review, rotate the body and inspect how the leader lines follow their targets. Compare the two echo windows and check the open border. Turn hemoglobin, enter the contact and check that the ruler refers to that projection. Inspect the five scale changes along the β-globin route. Compare animations with motion paused.

Use `python3.12 scripts/prepare_atlas.py --check` in a full checkout with the pinned med-assets sibling to check geometry provenance. These checks cover technical behavior. Scientific interpretation, visual teaching quality, screen-reader usability and physical touch still merit human review.

## Interactive signal scene · 2026-12-12

World revision `37f29033b12e1cee`. The integrated checks passed locally with 29 Python and 28 frontend tests, type checking and the static build. The generated world passed the freshness check. The test suite compares all eight compiled signal cases with the Python mechanism and exercises invalid choices, missing cases, evidence order, return state and question export.

In-app browser checks included the opening 3D route, drag and keyboard rotation, enlargement, the three cell inputs, keyboard relay selection, oral and insulin evidence, Reactome navigation, reload, nested returns and the Explorer time view. The combined organ and cell overview was inspected at 1280 × 800. A 390 × 844 viewport covered the narrow cell controls and sources. A separate loopback server returned one HTTP 503 for the gut mesh. Retry restored its surface with the same stop selected. That test server was stopped.

The meshes are independently scaled teaching exteriors. No clinical validation, learning assessment, physical touch test, screen reader audit or cross-browser performance study was performed. Older entries below describe prior builds.

## Progressive learning update · 2026-11-11

**Implemented:** six shared encounters across three optional stories, contextual explorer entry, nested exact returns, tab-local reload, explicit native/drug conversion, overlapping normalized oral/injection curves, and a gauge index on the scale plane. Authored questions now belong to the saved session: the answer and its case survive reload, and dismissal stays dismissed. Their case/clock changes are explicit. The scientific revision remains `e3998c90c0e32d2d`.

**Technical pass:** `uv run python scripts/check.py` passed 27 Python tests, 25 frontend tests, TypeScript checks and the regenerated static build on macOS (Python 3.12.13, Node 25.9.0). A temporary uv cache was selected with `UV_CACHE_DIR`; no dependency changes were needed. The final CSS-only relay adjustment was rebuilt and browser-checked afterward. The frontend suite includes the portable journal boundary, route continuation, nested returns, reload, stale/malformed references, bounded detours, dynamic curriculum extension, missing samples, gauge geometry, entry highlights, and authored-question persistence.

**Browser pass:** Chrome at 1280 × 800 and 390 × 844 requested viewports. Exercised the signal overview → cell → whole-body return; relay/cell stage correspondence; oral/injection comparison at the same post-entry day; shared-encounter continuation; nested return after reload; contextual explorer entry and return after changing case/day/lens/scale/selection; claim-level evidence in a narrow dialog; and authored-answer reload and dismissal. Keyboard checks included Enter, range Home/End/ArrowLeft, lens-arrow navigation, Escape and inspector focus restoration. The narrow entry, time and relay controls were checked beside their visible effects, without document horizontal overflow. The explorer now uses the same percentage formatter as the learning view.

**Recovery pass:** an isolated preview on port 4328 returned one intentional HTTP 503 for the world request. The app showed its recovery screen. Retry restored semaglutide at day 28, its return path and a note saved during the explorer detour. Returning to the original native case also preserved the note. The failure flag and test server were removed afterward; the normal preview remains on port 4327. No scientific files were altered to induce the fault.

**Limits:** the earlier Chrome disconnection is resolved. These are bounded functional and visual checks, not a full accessibility audit. Screen-reader use, physical touch, OS-level reduced-motion settings, cross-browser behavior and text enlargement were not tested in this update. Malformed/stale session and journal rejection were tested through their stable import interfaces, not by editing browser storage. Learning comprehension and transfer remain unmeasured.

The earlier verification material used the local `.artifacts/progressive-learning/` directory. The sections below retain their historical scope.

## Automated gates

The integrated command is:

```sh
uv run python scripts/check.py
```

It validates the world, runs the Python and TypeScript state tests, regenerates the bundle/schema/types, checks TypeScript, and builds the static Astro app. The original starter release was checked on Linux with Python 3.12.14 and Node.js 24.22.1. The illustrated route update also passed the integrated gates on macOS.

The Python suite covers atlas composition, source-step reuse, example invariants, film references and broken references, duplicate identities and YAML keys, unsafe YAML tags, missing claim context, unsupported causal claims, invented certainty, containment cycles, scenario composition, qualitative state transitions, stale downstream results, numeric bounds, deterministic compilation, source revision tracking, and preserving the last valid bundle after an invalid source edit.

The browser state suite covers the portable personal-state boundary through round trips, schema/world mismatches, invalid references and cursor values, revision reconciliation, historical context preservation, malformed journal records, a full 500-entry notebook, and question exports that retain their exact context.

Generated output can be checked without changing it:

```sh
uv run bio-os build --check
```

The source digest manifest is in `generated/build-report.json`. The release packager refuses missing required files, stale model inputs, and a static preview whose world bundle differs from the generated bundle. The ZIP includes a `RELEASE_MANIFEST.json` with individual file hashes.

## Compiled interaction smoke check · original starter

The actual compiled JavaScript and generated world bundle were also exercised in an isolated Happy DOM 20.8.8 environment. Ten workflow checks passed, with no runtime errors. The checks covered initial mount, scenario/lens/scale changes, selected-ligand filtering and distinct diagram-node coordinates, time controls and labels, evidence markup, navigator search/disclosures, guide and seed questions, the contents of an exported Markdown Blob, note persistence and restoration, malformed-state recovery, and the narrow-viewport navigation state.

The app's world-data fetch was supplied from the built local JSON; it made no external service call. This was a DOM/runtime check, not a real-browser rendering check. The emulator and temporary harness are not runtime dependencies or part of the packaged test suites.

## Clean extraction · original starter

The release ZIP was extracted into a fresh directory without its development environment or `node_modules`. All archive CRCs and manifest file hashes matched. The extracted Python tests, TypeScript state tests, and `bio-os build --check` passed using the installed language runtimes and Python dependencies.

The extracted `preview.py` was started from a different working directory using only Python's standard library. An HTTP smoke check inside the permitted command environment received 200 responses for the page and world JSON, and the served world revision matched the manifest. This checks the packaged server and assets; it is distinct from the visual browser limitation below.

## Browser verification · illustrated GLP-1 route

The illustrated route was exercised in Chrome for Testing on macOS at 1360 and 390 pixels wide. The check covered scene navigation, sources, keyboard focus, the chart handoff, scenario changes, mechanism evidence, and saving a question. Cross-browser and learner acceptance were not assessed.

Actual visual browser verification of the original starter could not be completed in its build environment. Its command sandbox isolated local preview connections, permission escalation for the local server was rejected, and the available browser's URL policy blocked file-based previews. No browser security settings were changed to work around those restrictions.

Passing the model/state tests and compiling the app does not establish that every visual detail, browser-specific focus behavior, or narrow-screen layout is correct. Treat those as a local acceptance check when you open the repo. The CSS includes responsive layouts and reduced-motion rules; those are implemented features, not a claim of completed cross-browser visual testing.

## Earlier separate explainers · historical build

The earlier separate explainer page used the compiled native scenario steps and semaglutide samples. It has now been replaced by the shared encounter shell; the historical checks below apply to that earlier page.

Chrome for Testing verified navigation from the illustrated route and back,
keyboard station selection, gauge readouts and pointer movement, source
disclosure and link navigation, touch at 390 px, reduced motion, and the
static fallback with JavaScript disabled. Anatomy’s line-end checker reported
zero floating ends at all three relay stations and all five labeled gauge stops.

## GLP-1 acceptance path

Start `python3 preview.py` and open `/glp1/` on the printed origin.

1. Follow the body route into the blood and cell. Inspect a question's sources and close the dialog with Escape. Each control must change a visible highlight while preserving the scene.
2. From the cell, open the relay detour. Change its stage, reload, then Return. The original cell stage and case must be restored.
3. Open the half-life story. Native GLP-1 must show unavailable numeric output; deliberately select semaglutide. Move to day 7 (50%), day 14 (25%) and day 28 (6.25%). Open the gauge and confirm its index agrees with the curve. Event order is separate from elapsed days.
4. Detour into entry-route comparison. Switch injection/oral + SNAC. The entry site changes; the molecule, day and normalized tail remain. Return to the earlier time experiment, then the original cell case.
5. Open World explorer. Check the matching scenario, lens, scale and selection; change them and return. Save a note during the detour and confirm it survives the view restoration.
6. Check a failed world fetch → Retry and malformed/stale navigation without destroying notebook data. Then exercise journal import/export and the existing unmodeled/unresolved evidence boundaries.
7. Repeat at a narrow width with keyboard navigation, text enlargement and reduced motion. Input and result must remain usable together; inspect full dialogs and all route returns.

For scientific edits, these software checks are only one part of review. Confirm the cited source, context, interpretation, and model boundary separately.
