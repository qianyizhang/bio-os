# Bio OS

**An explorable biology world that grows with your questions.**

Start anywhere in the **Body**, **Bloodstream** or **Desk**. Rotate the anatomy, select an object or bring your own question. Follow the same subject across mechanisms, scales and films. Save a view to revisit it later.

The atlas is an educational prototype. It uses a small GLP-1 model, a broader catalog of source-backed investigations and fictional teaching inputs. It offers no personal diagnosis or treatment prediction.

## What Is Life?

[Watch the nine-minute film](collections/what-is-life/site/film.html). Follow one mitochondrion inside a liver cell. Its proteins come and go. How does the cell keep working, and where do the instructions for rebuilding come from? The film plays offline in English or Simplified Chinese. [Read Wang Xiaodong’s original essay](collections/what-is-life/site/essay.html) in Chinese or [explore ten independent questions](collections/what-is-life/site/index.html#questions) independently.

Keep the [site folder](collections/what-is-life/site/) together for detours. The [published edition](https://qianyizhang.github.io/bio-os/) follows the latest Pages deployment. The [production guide](collections/what-is-life/README.md) covers the standalone ZIP and video export. The [plan](collections/what-is-life/plan.md) explains the ten cuts and the first-edition archive. [Film Studio](journeys/studio.html) compares shared subjects. The collection and Studio belong to the full checkout, outside the atlas starter ZIP.

## Offline films in the repository

The atlas opens local films at related moments. **Explore** starts paused. **Cinema** plays quietly. Close the film to resume the atlas with the same settings. You can also open individual HTML files in `journeys/` directly. Keep the siblings together for the film navigator. See `journeys/source/README.md` for production and review.

## Open it immediately

The release ZIP includes the built web app. You need only Python 3.11 or later to explore it:

```sh
cd bio-os
python3 preview.py
```

Open **http://127.0.0.1:4321**. On Windows, use `py preview.py` if your Python command is `py`. Stop the server with Ctrl+C. The app runs locally; evidence links open their original websites. Opening `web/dist/index.html` directly with `file://` is not supported.

The ZIP includes a snapshot. For a fresh Git checkout, follow [Develop with Codex](#develop-with-codex) before starting the preview.

## What to try

| Start | Try | What to look for |
| --- | --- | --- |
| [Desk](http://127.0.0.1:4321/#desk/report) | Choose HbA1c, then Body and Bloodstream. Open **A glucose history**. | Change cell age, compare donation and use the clock beside Back to return to the same report. |
| [Body](http://127.0.0.1:4321/#body/marrow) | Open **A nucleus on loan**. | Contrast division with enucleation. Open a Journey at the same subject. |
| [Bloodstream](http://127.0.0.1:4321/#blood/cargo) | Open **Does a fit mean binding?** | Rotate hemoglobin, find a pocket, then inspect the iron–oxygen distance. |
| [One carrier](http://127.0.0.1:4321/#q/readings/amount) | Compare amount, saturation and glucose exposure. | Three illustrations work together with their own controls, units and evidence. |

Use **Ask or find** or press `/`. Matching runs locally. If nothing fits, **Save to Notebook** keeps your question with the current view. **Preview for Codex** shows the exact JSON before download. Related personal marks are optional. Attach the file in Codex for a [new investigation](docs/extending-worlds.md#extend-the-atlas).

Save a question or mark it familiar, then turn on **My connections** in Body, Bloodstream or Desk. **Notebook → Connections** pairs marked questions with unvisited ones through a shared subject. **Compare views** opens both illustrations. Visiting alone records only where you have been.

In a full build, **Journeys** also links to the standalone Human Biology and What Is Life? collections when their public files are present. The starter ZIP keeps only the atlas film picker. **Notebook → GLP-1 notebook** opens an index of entries on this browser and links to the originals. Each notebook keeps its own import and export controls.

### Original GLP-1 explorer

Open [the GLP-1 explorer](http://127.0.0.1:4321/glp1/) for its full case controls, stories and separate notebook.

1. Start with **Follow a signal**. Drag a 3D organ or use arrow keys. Select **Pancreas** → **Inside the cell**. Set glucose to **Unspecified**. The relay stays supported while insulin release becomes a question mark. Try the same change for the receptor.
2. Open **Nearby questions & other stories** for a relay detour, the half-life story or an entry-route comparison. These are optional. **Return** restores the earlier case, day, stage and view.
3. In **Read a half-life**, native GLP-1 has no numerical curve. Deliberately choose semaglutide to start a separate post-entry teaching example. Move the day; the curve marker and optional gauge read the same compiled sample. At day seven, 50% remains.
4. In **Compare entry routes**, injection and oral + SNAC change the entry site while keeping the semaglutide identity and post-entry day. Their normalized tails overlap because absorption is omitted; this does not mean equal exposure.
5. Open **World explorer** from any question to inspect its current lens, scale and selection. Evidence, scenario controls, seed questions, the field guide and notebook remain available. Returning restores the question's saved context.

The existing `/explainers/` address now opens the shared signal relay encounter; `/explainers/#persistence` opens the shared time encounter. Reload resumes the current tab's route and detour returns. The notebook is stored separately and retains notes made during a detour.

Personal exploration is stored in your browser and can be exported. Exploring a node changes your learning history; it does not change the evidence or make an unresolved mechanism known.

## Develop with Codex

For a Git checkout, install [Git LFS](https://git-lfs.com/) before cloning. Run `git lfs install` once, then `git lfs pull` from the repository root to fetch the collection previews and anatomy meshes. [Prepared biological models](docs/shared-models.md) travel in Git. The source deposits for rebuilding them live in med-assets. The release ZIP already contains its assets.

Requirements: Python 3.11+, [uv](https://docs.astral.sh/uv/), Node.js 22.23.4+ and npm 9.6.5+. Use Node.js 24 for the tested path.

```sh
uv sync
npm --prefix web ci
uv run bio-os build
npm --prefix web run dev
```

The development server prints its local URL. Changes to browser source refresh normally. After changing knowledge or Python mechanisms, run `uv run bio-os build` again, then reload the page.

To check and rebuild the world and explorer:

```sh
uv run python scripts/check.py
```

With the journey dependencies and Google Chrome installed, add `--journeys` to check both film collections, Film Studio and the development rehearsal too.

To rebuild only the static preview:

```sh
uv run bio-os build
npm --prefix web run build
python3 preview.py
```

Useful narrower commands:

```sh
uv run bio-os validate
uv run python -m unittest discover -s tests -v
npm --prefix web run check
npm --prefix web test
```

Read [AGENTS.md](AGENTS.md) first when working with Codex. A useful first task is:

> Read AGENTS.md and docs/extending-worlds.md. Inspect the current GLP-1 world and its evidence. Take the exported question and context, decide whether the answer needs navigation, explanation, an evidence correction, or a new mechanism. Implement the smallest coherent change, preserve explicit unknowns, validate it, and rebuild the interactive world. Report the evidence, assumptions, and changed behavior.

No API key or agent server is bundled. Embedded questions have authored answers; the free-question workflow creates a real handoff to your local Codex session. It does not call a hidden model or pretend that new biology was generated in the browser.

## How the repo is organized

| Location | Responsibility |
| --- | --- |
| `collections/what-is-life/` | Reading and film sources, editorial plan and independently portable site |
| `journeys/` | Human Biology films, shared production tools and visual review |
| `knowledge/atlas/` | Investigations, landmarks, film directory, evidence and links to shared subjects |
| `worlds/atlas/` | Compiled oxygen transport examples and a short fictional translation comparison |
| `web/src/atlas/` | Free exploration, interactive diagrams, films, notebook, recall and Codex export |
| `knowledge/glp1/` | Human-editable YAML: entities, places, claims, sources, observations, questions, gaps, and short lessons |
| `worlds/glp1/` | Concrete Python world composition, named mechanisms, scenarios, and the numerical illustration |
| `src/bio_os/` | Shared Pydantic abstractions, reference validation, deterministic build, CLI, and type generation |
| `web/src/` | Astro shell, TypeScript interaction, linked SVG views, evidence inspector, and local exploration state |
| `web/public/worlds/` | Generated world bundles consumed by the app |
| `web/src/generated/` | Generated TypeScript declarations derived from Python's schema |
| `generated/` | Generated JSON Schema and build report |
| `tests/` | Semantic and modeling checks |
| `docs/` | Principles, architecture, authoring conventions, extension workflow, and limitations |
| `web/dist/` | Built offline-capable app included in the release ZIP |

### Two stages, with readable material in between

Knowledge records preserve what is claimed and where it came from. A world author selects a scope and writes concrete mechanism modules that use those claims. The deterministic build validates the result and materializes a browser bundle. Browser controls operate on that bundle.

The agent's scientific and pedagogical choices live in readable source. A graph edge such as “binds” is never silently turned into a full simulation by a generic runtime.

Python owns the canonical schema and numerical illustration. TypeScript owns interaction and rendering. The browser receives precomputed numerical points; there is no second, independently implemented biological model in JavaScript.

## Ground rules

- **Composition, function, location, and scale stay distinct.** “Peptide,” “hormone,” and “ligand” answer different questions.
- **Mechanisms own behavior.** Avoid a universal object hierarchy or methods such as `liver.detoxify()` that hide the explanation.
- **Claims carry evidence and context.** A paper, observation, interpretation, and hypothesis are different records.
- **The world is open-ended.** Missing data does not mean absence of a biological effect.
- **There are three kinds of fog.** Unexplored by the learner, unmodeled in this repo, and scientifically unresolved are displayed separately.
- **Time is explicit.** Ordered explanatory steps are not measured seconds. Numerical trajectories have named quantities, units, assumptions, and bounds.
- **Growth is explanatory improvement.** A useful answer may focus an existing mechanism, correct a claim, remove a misleading edge, or document an uncertainty. It need not add nodes.

## Scope

The seed supports entity/role distinctions, a scoped beta-cell signaling explanation, formulation/entry comparisons, evidence inspection, and a normalized semaglutide persistence illustration. It is deliberately small enough to read.

The seven-day half-life example models only a single systemic elimination tail. Its day-zero value is normalized after systemic entry. It does not calculate absorption, dosing schedules, individual concentrations, appetite, body weight, glucose outcomes, or clinical responses. The native-peptide scenario has no invented numerical time curve.

The [atlas locator](web/public/licenses/atlas.txt) and [GLP-1 organ views](web/public/licenses/organs.txt) use selected educational surfaces. Only specific illustrations carry rulers. Each ruler applies to the indicated object in that view. Read [limitations](docs/limitations.md) before interpreting one of the examples.

## Design and extension guides

- [Glossary](GLOSSARY.md) for world, atlas, investigation and Journey terminology.
- [Architecture](docs/architecture.md): source boundaries, compilation, and state separation.
- [Governing principles](docs/principles.md): what coherent growth means.
- [Extending worlds](docs/extending-worlds.md): the question-to-patch workflow and a second-world exercise.
- [Content guide](docs/content-guide.md): evidence, record conventions, missingness, and authoring rules.
- [Limitations](docs/limitations.md): current boundaries and next useful iterations.

## Make another release ZIP

Run the checks first, then:

```sh
uv run python scripts/check.py
python3 scripts/package_release.py
```

The packager includes source, lockfiles, generated data, and the built preview. It excludes environments, dependencies, caches, personal exports, credentials and version-control internals. The preview includes available catalog films. Film authoring source lives in the full checkout. Rebuilding the browser without that source directory leaves the atlas usable with the films unavailable. It produces `releases/bio-os-starter.zip` plus a checksum.

## License and sources

Original code and authored documentation are released under [MIT](LICENSE). The [atlas credits](web/public/licenses/atlas.txt), [3D surface credits and licenses](web/public/licenses/organs.txt) and [instrument license](web/public/licenses/anatomy.txt) travel with the preview. Referenced publications, databases, labels, and their names remain under their respective terms. The [Chinese essay](collections/what-is-life/source/article.md) by Wang Xiaodong in *The Intellectual* is excluded from the MIT license. See the [source and removal note](collections/what-is-life/README.md#essay-and-attribution). The world stores original summaries and source metadata; it does not bundle copies of papers or prescribing-information PDFs. Source URLs and section locators are available in the app and in the `sources.yaml` and `claims.yaml` files under `knowledge/glp1/` and `knowledge/atlas/`.
