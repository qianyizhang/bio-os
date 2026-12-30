# Release verification

Check the source contracts, then exercise the built application in a browser. Record the revision, affected views, failures and limits.

## Automated gates

Run `uv run python scripts/check.py` for world validation, Python and browser state tests, regenerated bundles and types, TypeScript checks and the static build. To check generated data without rewriting it, run `uv run bio-os build --check`.

The [build report](../generated/build-report.json) identifies source inputs. Packaging rejects missing files, stale model inputs and a preview that embeds a different world. The release ZIP records individual file hashes in `RELEASE_MANIFEST.json`.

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

- **Playback.** Run `git lfs pull` before building. Keep the runtime, prepared inputs, offline HTML and only the MP4 previews that a player loads. The [ignore rules](../.gitignore) name those previews. [Git LFS](../.gitattributes) stores them and the binary anatomy meshes.
- **Exports.** Render [screening copies](../collections/what-is-life/README.md#edit-the-film) on demand. Remove them after delivery or verification, along with intermediate encodes. Keep the source revision, render settings, checks and any evidence needed for unresolved findings.
- **Review.** Work in `.artifacts/`. Prefer WebP for stills and JPEG for photographs. Keep a short sequence when timing matters. Publish authorized [PR comparisons](https://docs.github.com/en/pull-requests/reference/pull-request-artifacts) at the tested commit with matched time and viewport. Verify they open. Preserve required evidence independently and keep private material local.

## Atlas browser check

After the [automated gates](#automated-gates), serve the preview in one terminal and run the browser check in another. Use a full checkout with Chrome and the Journey test dependencies installed.

```sh
python3 preview.py --port 4391
```

```sh
node scripts/verify_atlas.mjs 4391
```

The [browser test](../scripts/verify_atlas.mjs) uses disposable Chrome contexts, a loopback server and fictional inputs. Add `--capture` to keep working screenshots under `.artifacts/open-atlas/`. It checks the report round trip, all illustrated steps and landmarks, access to evidence at narrow width, comparisons, codon replay, shared flow settings, rotation, GLP-1 cases, both film modes and restoration. The discovery check covers entry sites, the age comparison, the drug warning, links between marked and unvisited questions, the GLP-1 notebook index, public collection links and an unmatched question through preview and download. The detour from β-globin assembly opens the pocket view and can reopen the film at the original playhead. Missing optional films are reported separately. It also exercises malformed files, revision reconciliation, unavailable storage and recovery after missing data.

For visual review, rotate the body and inspect how the leader lines follow their targets. Compare the two echo windows and check the open border. Turn hemoglobin, enter the contact and check that the ruler refers to that projection. Inspect the five scale changes along the β-globin route. Compare animations with motion paused.

Use `python3.12 scripts/prepare_atlas.py --check` in a full checkout with the pinned med-assets sibling to check geometry provenance. These checks cover technical behavior. Scientific interpretation, visual teaching quality, screen-reader usability and physical touch still merit human review.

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

## Historical checks

The [original record](https://github.com/qianyizhang/bio-os/blob/9d56f4385e3a3e7ee117e7cf6dd736c7f947a530/docs/verification.md#L45-L118) preserves the starter extraction, browser limitations, retired explainers, November recovery test and December signal-scene review. Those results apply only to the recorded builds. Repeat the relevant checks above for current claims.
