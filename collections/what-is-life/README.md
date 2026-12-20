# What Is Life? · 生命是什么？

[Open the collection](site/index.html) · [Read](site/essay.html) · [Direction](design.md) · [Chapter plan](plan.md) · [Film Studio](../../journeys/studio.html)

Start with [The river that remembers](site/j04.html). Follow a liver cell through replacement and division. Try [comparing two protein cohorts](site/j04.html#chapter=turnover&offset=32&compare=1), then choose **Essay** and return to the same moment. The full film, controls, evidence notes and reader are static. Opening a publication link is optional and requires a connection.

## Copy or serve

Copy the whole `site/` directory. Open its `index.html` directly in a WebGL 2 browser, or serve that directory at any path. Keep the filenames together. The separate reader is the only page with a link to the original article. The tracked edition contains Bio OS reading questions in Chinese. It does not redistribute the article.

For the owner's local reading copy, open `personal/what-is-life/site/index.html` from the repository root. The same build uses an ignored, verified paragraph transcription at `personal/what-is-life/essay.json`. The original paste included no figure files. The transcription excludes the discussion, interface strings and detached figure captions. Keep this edition private. Its files are unnecessary for building and testing the shareable collection.

## Author and check

Use the existing [studio toolchain](../../journeys/source/README.md). From the repository root with its locked dependencies installed, run

```sh
npm --prefix journeys/source run life
npm --prefix journeys/source run test:life
```

For the local copy on the owner's Mac, add `-- --local` to each command. For a single film use `npm --prefix journeys/source run test:life -- 04`. The ordinary film build and `uv run python scripts/check.py --journeys` include the shareable edition. Browser checks use a disposable Chrome profile.

- The [plan](plan.md) supplies stable chapter names, order and links. The [passage index](source/passages.mjs) ties the two reading editions together. Retiming a chapter keeps its address. An unknown chapter offers a way back to the collection.
- Each film directory owns its story, scoped sources and scenes. [Register](source/releases.mjs) a completed film only after its chapter keys match the plan. The [player](source/player.js) uses the shared stage, glossary, captions, detour history and evidence controls. The series can be published independently of the original films.
- Use [Film Studio](../../journeys/source/studio/bench/README.md) to check assets and named events in context. To replace a poster, choose an actual event in [posters.mjs](posters.mjs), then run `node collections/what-is-life/posters.mjs 04` after building. This captures clean frames in Chrome. Leave temporary captures in `.artifacts/`.
- Only the [build](build.mjs) writes the pages. Keep prepared inputs credited beside the source. Check the scientific interpretation separately from whether every link opens.

## Scientific limits

These are directed illustrations. A structure is a reference pose. Motion and pacing are authored unless explicitly identified as measurements. A comparison can change what evidence is visible without changing any biological process. Each chapter identifies its case, limits and specific references under **Sources**. The article is a starting point for questions. Personal text, captions and the order of events in a film cannot supply experimental evidence.
