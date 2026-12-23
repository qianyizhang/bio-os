# What Is Life? · 生命是什么？

[Watch online](https://qianyizhang.github.io/bio-os/) · [Open locally](site/index.html) · [Read](site/essay.html) · [72-second preview](site/preview.mp4) · [Design](design.md) · [Chapter plan](plan.md) · [Film Studio](../../journeys/studio.html)

**Next edition** · [Watch, Read and Explore](design.md) are the agreed direction. Review the [plan](plan.md) and [storyboard](storyboard.md) before changing the player or films. The instructions below describe the first edition in this checkout.

## Current edition

How does life keep going when its parts keep changing? Read Wang Xiaodong’s original Chinese essay or explore three series of silent, interactive films. The navigation and films are available in English and Simplified Chinese. The essay stays in Chinese. The [prologue](site/prologue.html) and [epilogue](site/epilogue.html) frame twelve journeys. The films run **1 hour 46 minutes** together.

Choose **中文** or **EN** in the header. The first visit follows the browser language. An explicit `?lang=en` or `?lang=zh` before a chapter fragment overrides the saved choice. Switching reloads the film paused at the same moment, including the active comparison or inspected term. Camera and layer settings return to their defaults. The preview has both languages on screen. Source titles retain their original wording.

| Try this | What to look for |
| --- | --- |
| Play **Preview** on the home page. Pick a Chinese or English line in the transcript. | **Explore this moment** opens the full 3D scene at the matching point, even after a seek. |
| Open [The river that remembers](site/j04.html). Pause when the cell opens. | Drag to orbit, select a label, then choose **Back to film**. [Compare two cohorts of proteins](site/j04.html#chapter=turnover&offset=32&compare=1). |
| Start at [a passage on gene regulation](site/essay.html#03.regulation). Enter a chapter, move ahead a few seconds and choose **Essay**. | **Return to film** or **返回影片** returns to the same point. **Sources** shows all the passages related to the chapter and the evidence for the scientific case. |
| Compare the two individual traces in [Life asks itself](site/epilogue.html#chapter=answer&compare=1). | Their mean stays level in both cases. The comparison is an illustration. The evidence panel describes the measurements in cultured cells. |

Space plays or pauses. G opens the glossary. D opens the layers. M switches to a steady camera. C cycles through the cinema views. Escape steps back. The last cue offers a link to the next film. Nothing advances to another film on its own.

## Essay and attribution

Copy the entire `site/` directory. Open `index.html` directly in a WebGL 2 browser, or serve that directory at any path. The films, preview, reading, controls, credits and evidence notes work offline. The optional links to research and to the original publication need a connection. Only `essay.html` links directly to the publication.

[王晓东《生命是什么？在人工智能时代重读薛定谔》](https://mp.weixin.qq.com/s/oV3MRA6YNXeu7VwQQWe_ew) appeared in 《知识分子》 on 20 December 2026 according to the [supplied Markdown](source/article.md). The text belongs to its respective rights holders and falls outside the project’s MIT license. No redistribution permission is recorded here. Bio OS will remove the essay on request from the author or a rights holder.

The Markdown supplies the body for both output folders. The reader credits the two illustrations omitted from the download. Bio OS supplies the introduction heading, English navigation, links, films and notes. The [passage index](source/passages.mjs) preserves existing paragraph and chapter destinations. If the source changes, check paragraph boundaries, headings and credits against the new document before updating the digest in [the build](build.mjs).

## Build and check

Install the [film toolchain](../../journeys/source/README.md) once. From the repository root run

```sh
npm --prefix journeys/source run life
npm --prefix journeys/source run test:life
```

- Add `-- --local` to either command to use the same reader in the legacy folder `personal/what-is-life/site/`. Use `npm --prefix journeys/source run test:life -- 04` to check one journey or use `Prologue` or `Epilogue` as its name.
- Use `npm --prefix journeys/source run life -- --zip` for `releases/what-is-life.zip`. Add `--local` after `--zip` for `personal/what-is-life/what-is-life-private.zip`. Packaging uses Python 3’s standard library, the [explicit viewing file list](source/releases.mjs) and stable ZIP timestamps. A SHA-256 file is written beside each archive.
- Extract a ZIP and pass the absolute folder containing its index to `npm --prefix journeys/source run test:life -- --site=/path/to/what-is-life`. Use `--pages` to check the reading, preview and navigation without playing the full film suite.
- The standard film build and `uv run python scripts/check.py --journeys` include the standard collection. [Verification](../../docs/verification.md#standalone-collections) describes the checks and their limits.

## Publish to GitHub Pages

Review redistribution rights before publishing. The source, generated reader and both ZIP builds now contain the full article. Pushing changes under `site/` to `main` triggers deployment. The [Pages workflow](../../.github/workflows/life-pages.yml) publishes only the [viewing files](source/releases.mjs) from that folder. It checks the Git LFS preview against the cut list before deployment. The legacy output folder stays local.

Check the [deployment run](https://github.com/qianyizhang/bio-os/actions/workflows/life-pages.yml) and play the preview on the [live site](https://qianyizhang.github.io/bio-os/). To roll back, restore the last working viewing files and matching release inputs on `main` and push the correction.

## Edit both languages

Use the same chapter key and cue offset in both languages. English film text lives in each `story.ts`. Its sibling `zh.json` supplies Chinese captions, labels, glossary entries, comparisons and evidence notes. The [locale check](source/check-locale.mjs) matches keys, highlighted phrases by color and comparison lengths. Read both versions for meaning, including study conditions, numbers and uncertainty.

- [Catalogue](source/catalogue.zh.json) translates the [plan](plan.md). [Series names](source/titles.mjs) are shared across the home page and film headers.
- [Guide](source/guide.en.json) supplies English section headings and retains the Bio OS prompts for editorial reference. The prompts are separate from the essay.
- [Scene lettering](source/scene.zh.json) covers action captions and text painted on objects. [Control labels](source/controls.zh.json) cover shared player controls. Keep the English wording in sync when editing these lookups.

## Change a scene

1. Look up the subject and its related paragraph in the [first-edition register](plan.md#first-edition-register). Keep the chapter key when adjusting its timing. A plus in the plan appears as **Extension** or **延伸** in the collection. The [passage index](source/passages.mjs) owns the reader’s address, Chinese question and English topic.
2. Follow the [register](source/releases.mjs) to the film’s `story.ts` for the question, scope, cues and references. Its `scenes.js` connects scenes to the [directed player](../../journeys/source/shared/directed.js). Edit the source and rebuild. The generated pages are outputs.
3. Check a shared change in [Film Studio](../../journeys/source/studio/bench/README.md) and in the affected films. Inspect the motion, the return from an evidence detour and the narrow view. Review [structural inputs](structures/README.md), [DNA](crystal/README.md), [KaiC](clock/README.md) and [geography](art/planet/README.md) with their credits and limits.
4. To update a still, select a clean camera moment in [posters.mjs](posters.mjs) and run `node collections/what-is-life/posters.mjs 04` after building. Omit the selection to update all posters. A new poster is needed before packaging.
5. When one of the [preview shots](source/preview.mjs) changes, run `node collections/what-is-life/render-preview.mjs --stills` to review the composition. Omit `--stills` to render all frames with Chrome, FFmpeg and FFprobe. The 1080p master and working frames stay in `.artifacts/life/preview/`. The smaller 720p copy ships in the collection. Rebuild the pages after changing the cut list.

## Scope

The films extend questions in the essay with separately sourced examples. All narrative, including the closing AI dialogue, is authored. A structural reference gives a pose. Motion, scale transitions and timing are illustrative unless a measurement is identified. Each chapter explains its case and limits under **Sources**. A visual match cannot establish a biological mechanism.
