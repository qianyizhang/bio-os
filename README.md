# Bio OS

**An explorable biology world that grows with your questions.**

Start with a small, source-backed GLP-1 world. Follow a molecule across places, inspect a cellular mechanism, compare formulations, and move between scales. Ask a question the current world cannot answer, hand its context to Codex, and extend the same world in source code.

This is a working starter repository, not a model of the entire human body. Its purpose is to make biological explanations inspectable, connected, and revisable.

## Offline films in the repository

Open any of the three HTML files under `journeys/` directly to follow gene expression, a red blood cell or cell division. Keep them together for cross-film navigation. See `journeys/source/README.md` for setup and visual review. The explorer ZIP below ships separately.

## Open it immediately

The release ZIP includes the built web app. You need only Python 3.11 or later to explore it:

```sh
cd bio-os
python3 preview.py
```

Open **http://127.0.0.1:4321**. On Windows, use `py preview.py` if your Python command is `py`. Stop the server with Ctrl+C. The app runs locally; evidence links open their original websites. Opening `web/dist/index.html` directly with `file://` is not supported.

The included build is a snapshot. After editing source, rebuild it using the development commands below.

## What to try

1. Start with **Follow a signal**. Drag a 3D organ or use arrow keys. Select **Pancreas** → **Inside the cell**. Set glucose to **Unspecified**. The relay stays supported while insulin release becomes a question mark. Try the same change for the receptor.
2. Open **Nearby questions & other stories** for a relay detour, the half-life story or an entry-route comparison. These are optional. **Return** restores the earlier case, day, stage and view.
3. In **Read a half-life**, native GLP-1 has no numerical curve. Deliberately choose semaglutide to start a separate post-entry teaching example. Move the day; the curve marker and optional gauge read the same compiled sample. At day seven, 50% remains.
4. In **Compare entry routes**, injection and oral + SNAC change the entry site while keeping the semaglutide identity and post-entry day. Their normalized tails overlap because absorption is omitted; this does not mean equal exposure.
5. Open **World explorer** from any question to inspect its current lens, scale and selection. Evidence, scenario controls, seed questions, the field guide and notebook remain available. Returning restores the question's saved context.

The existing `/explainers/` address now opens the shared signal relay encounter; `/explainers/#persistence` opens the shared time encounter. Reload resumes the current tab's route and detour returns. The notebook is stored separately and retains notes made during a detour.

Personal exploration is stored in your browser and can be exported. Exploring a node changes your learning history; it does not change the evidence or make an unresolved mechanism known.

## Develop with Codex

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

With the journey dependencies and Google Chrome installed, add `--journeys` to check the films and the development rehearsal too.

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

## What this first world can and cannot do

The seed supports entity/role distinctions, a scoped beta-cell signaling explanation, formulation/entry comparisons, evidence inspection, and a normalized semaglutide persistence illustration. It is deliberately small enough to read.

The seven-day half-life example models only a single systemic elimination tail. Its day-zero value is normalized after systemic entry. It does not calculate absorption, dosing schedules, individual concentrations, appetite, body weight, glucose outcomes, or clinical responses. The native-peptide scenario has no invented numerical time curve.

The [3D teaching surfaces](web/public/licenses/organs.txt) are independently fitted. The route and cell drawings are schematic and not to scale. Four organizational viewing levels are implemented initially; an atom-to-organism quantitative scale atlas remains an extension. The brain/appetite branch is marked as unmodeled. A separate source-scoped unresolved question demonstrates scientific uncertainty.

The current browser opens one seeded world. The core abstractions and documented extension workflow support expanding it and authoring another world; a polished multi-world launcher is not included yet.

## Design and extension guides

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

The packager includes source, lockfiles, generated data, and the built preview. It excludes environments, dependencies, caches, personal exports, credentials, and version-control internals. It produces `releases/bio-os-starter.zip` plus a checksum.

## License and sources

Original code and authored documentation are released under [MIT](LICENSE). The [3D surface credits and licenses](web/public/licenses/organs.txt) and [instrument license](web/public/licenses/anatomy.txt) travel with the preview. Referenced publications, databases, labels, and their names remain under their respective terms. The repository stores original summaries and source metadata; it does not bundle copies of papers or prescribing-information PDFs. Source URLs and section locators are available in the app and in `knowledge/glp1/sources.yaml` and `claims.yaml`.
