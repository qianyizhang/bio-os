# Architecture

Bio OS keeps scientific evidence, authored explanations, executable examples, and a learner's exploration separate. The browser joins the validated seed and atlas only when their recorded revisions agree.

## The two authoring stages

**Knowledge authoring** records entities, observations, claims, context, and provenance. **World authoring** chooses a question and writes the concrete mechanisms, scenarios, abstractions, and boundaries needed to explore it. The second stage contains scientific and teaching decisions; it is not a lossless conversion from papers to code.

A deterministic build follows those decisions. It validates the records and references, executes the supported materialization code, derives browser types, and emits the bundle. It does not infer kinetics from a `binds` relationship.

```mermaid
flowchart TD
    Q[Question and current context] --> A[Author a scoped patch]
    K[Knowledge and evidence] --> A
    A --> M[Explicit mechanisms and scenarios]
    K --> V[Validate and materialize]
    M --> V
    V --> B[GLP-1 bundle]
    B --> T[Atlas with seed references]
    V --> T
    T --> U[Free exploration]
    B --> E[Detailed GLP-1 explorer]
    E --> Q
    U --> Q
```

The maintained model source is the material between knowledge records and the compiled bundle. You can read which mechanisms were selected, which participants they connect, and which assumptions permit those connections before running the UI. Start with `worlds/glp1/model.py` and its `create_world` function.

## Ownership of information

| Layer | Maintained source | Owns | Does not decide |
| --- | --- | --- | --- |
| Knowledge | `knowledge/<world>/` | Identity, claims, evidence, observations, context, open questions | A universal causal simulation |
| Materialized world | `worlds/<world>/` | Selected mechanisms, explicit links, scenario steps, model parameters and bounds | Whether every recorded claim applies in every context |
| Atlas | `knowledge/atlas/`, `worlds/atlas/` | Questions, shared subjects, illustrated steps, optional film moments and bounded teaching examples | A learner's understanding or a new causal pathway |
| Core | `src/bio_os/` | Pydantic contracts, semantic checks, deterministic build, JSON Schema and TypeScript generation | Scientific correctness of a citation |
| Browser | `web/src/` | Selection, navigation, visual explanation, evidence inspection, question handoff | New biological facts or independent model equations |
| Generated release | `generated/`, generated web data, `web/dist/` | A reproducible result of the source | A second editable source of truth |

Python owns the canonical schema. TypeScript declarations are derived from it. This avoids two hand-maintained schemas drifting apart. The small type generator handles the constructs used by this repo; it is not intended as a universal JSON Schema compiler.

## How the atlas joins the world

The [atlas contract](../src/bio_os/atlas.py) extends the seed by reference. The [compiler](../src/bio_os/compiler.py) checks the combined entity, place, claim, observation, source and gap namespaces. It also checks destinations, participation, link evidence, reused steps, film offsets and reachability from a landmark. Adding an investigation to the atlas YAML changes its own revision. A change to the seed also changes the bound atlas revision. Common compiler and schema changes can revise both.

A landmark offers several investigations. An investigation contains the question, a visual action, steps, evidence, limits, a recall prompt and authored connections. A connection needs an identified participant on both sides and a claim from one of them. That requirement makes an explanation inspectable. A causal mechanism still needs independent scientific support.

The browser resolves a view from a focus, lens, camera and example settings. A step determines the relevant place and scale. Only an explicit regional mapping can light a Place pin. The fallback used to navigate between surfaces cannot locate a process. A route can instead show a schematic entry site. A study with an unresolved mechanism keeps its evidence in view without selecting an organ. Time uses the compiled day curve, a qualitative contrast, an ordered sequence or a short cue according to the available context. The scale control lists steps at the requested level, first in the current question and then among directly connected questions. Each browser history entry keeps the view and a short return path. The path can start anywhere. The notebook stores explicit marks, recall timing and personal entries separately. No notebook data changes the scientific bundles.

Personal connections start with explicit marks and follow authored links to unvisited questions. Badges refer to questions at a landmark. They make no claim about familiarity with an entire organ. The atlas reads the GLP-1 notebook on request through its existing import validator. Opening an entry by ID focuses the original record, including any historical context. Neither notebook imports the other’s entries or includes them in its export.

The atlas compiles its own [teaching cases](../worlds/atlas/examples.py). Oxygen transport inputs select a row by stable ID. Every codon choice selects a precomputed chain and stop position. GLP-1 signal cases and elimination points come directly from the seed. Authored SVG diagrams can be composed into another investigation using [the reuse contract](extending-worlds.md#extend-the-atlas).

The [film endpoint](../web/src/pages/films/%5Bfile%5D.js) includes only named, available files. The [player adapter](../web/src/atlas/journey.ts) uses the original paused-entry fragment and waits for the controls before requesting Cinema. It reads the player clock only for related moments in paused exploration. Closing removes the frame. Playback seconds do not enter scientific timelines. The [public collections endpoint](../web/src/pages/editions/%5B...file%5D.js) emits only complete viewing sets. The starter packager omits that directory and supplies an empty collection list.

## Core abstractions

`Entity` identifies a concept in the selected world. Its `kind`, `composition`, `roles`, `scale`, and `place_ids` answer different questions. The seed uses representative types and explicit teaching groups; it does not allocate individual molecules or cells. For example, `pka_epac` is labeled as a group and `insulin` is labeled as a secretion observable. Neither silently pretends to be a single chemical species.

`Place` expresses anatomical or compartment containment. Its parent relation is not class inheritance. `Mechanism` names a selected explanatory process, participants, claims, assumptions, and boundaries. `Link` is a deliberate, evidenced diagram relationship associated with a mechanism. A node's presence alone never creates a causal arrow.

A mechanism may have no represented output when its products are outside the selected model. Native-peptide inactivation is an example: the world records the enzyme acting on an active form, while leaving cleavage-product identities unrepresented. An empty output list describes this boundary; it does not assert that the biological process has no products or effects. Input and output lists are explanatory participation, not a stoichiometric reaction equation.

`Source` points to a document or database record. `Observation` reports what was measured in context. `Claim` states an interpretation with its own evidence and scope. `Gap` identifies unfinished modeling or a source-scoped scientific question. `Question` and `Lesson` supply optional entrances to the world.

`Scenario` selects the actor, entry route, formulation, mechanism set, and explanation steps. `Persistence` represents a bounded numerical teaching example with named quantities and precomputed points. A future model needing independent compartment pools, measured trajectories, or stochastic runs should introduce those contracts explicitly; it should not overload entity descriptions or pretend a generic dictionary already solves them.

## Rich behavior without a class for every noun

Behavior belongs to small mechanism modules. The world composes them explicitly. Entity records remain reusable across views and compatible scenarios, while the model records the selected causal account.

The current seed has two levels of execution:

- **Qualitative mechanisms:** inspectable participant wiring, an explicit `SignalState` in `worlds/glp1/mechanisms/signaling.py`, and ordered explanation steps. Exposure, receptor availability, and glucose context determine what the explanation supports. An unspecified context yields “not predicted,” not zero secretion. These transitions do not solve biochemical rates.
- **A numerical teaching example:** `EliminationTail` in `src/bio_os/numerics.py` evaluates a normalized first-order tail; `worlds/glp1/mechanisms/persistence.py` supplies the explicitly scoped semaglutide example. The browser selects from emitted points and displays the model's domain and assumptions.

This is deliberately narrower than an executable physiological simulator. To add a new numerical model, supply its quantities, units, initial conditions, context, observations used for calibration or validation, and domain. Keep it separate from an existing model until an explicit bridge explains how their quantities connect.

## Five kinds of state

| State | Example | When it changes |
| --- | --- | --- |
| World definition and revision | The selected pathway and its evidence | Source changes and the bundle is rebuilt |
| Scenario | Native peptide, injected drug, oral formulation | Learner chooses a supported comparison |
| Materialized model output | A sequence of explanatory events or a sampled curve | The chosen model or its inputs change |
| View | Lens, organizational scale, selection, cursor position | Learner navigates |
| Personal exploration | Visited concepts, saved questions, journal | Learner investigates and takes notes |

A slider changes view state. It does not rewrite evidence. Reading a claim changes exploration state, not the claim's status. A formulation switch reuses a molecular identity; it does not mutate the molecule. A revised world has a new revision, so exported context can be checked for staleness.

Personal data stays in browser storage unless the learner exports it. The exported question includes enough world context to orient a local Codex session. No model service, repository-write API, or hidden agent call runs in the browser.

## Time, place, mechanism, and scale

The original GLP-1 explorer at `/glp1/` opens on a connected set of optional questions. Three routes reuse six encounters: body route, cell pathway, whole-body return, signal relay, persistence and entry-route comparison. A small route map locates the current question; one experiment is primary, and nearby stories stay behind a disclosure. The shared entry shell also serves the legacy explainer URLs.

The curriculum owns encounter/route/relationship definitions; the session module owns transitions and return snapshots; the effects module presents compiled scenario steps and numerical samples. The browser controller handles storage and DOM events. See [the frontend ownership and extension guide](../web/README.md#connected-learning-encounters).

The explorer opens the current question's case, selected participant/mechanism, lens, scale and cursors. Return restores the earlier snapshot, including authored-question identity and disclosures; notes made during exploration remain. Authored answers and their dismissal survive reload, while a deliberate case change clears the earlier answer. Tab navigation is saved separately from the portable journal and rejects stale world revisions instead of silently reusing a return. A case switch matches ordinal steps by ID. Native-to-semaglutide switches explicitly start a separate post-entry day zero; oral/injection comparisons preserve that day. Neither transition equates ordinal events with elapsed time.

Time, Place, and Mechanism are linked lenses. They are not mutually exclusive dimensions of biology. A process happens somewhere, takes time, and involves participants. Selecting it should preserve identity across lenses.

Scale is a separate description level. Going from pancreas to its beta-cell context changes scale; moving from pancreas to stomach changes place. The initial four levels are organizational views, not a calibrated physical zoom. The optional `size` contract can hold sourced length ranges, but this seed intentionally leaves them unset rather than inventing geometry.

Mechanism steps are ordinal. Their order is not an assertion about elapsed seconds, and real processes may overlap. The numerical time view uses elapsed days for a different, explicitly named quantity. Never join these clocks merely because both have a slider.

## Interactive signal and anatomy

The free atlas uses a rotating WebGL 2 locator and a flat schematic fallback with the same selectable landmarks. [Preparation](../scripts/prepare_atlas.py) selects pinned geometry for the body and molecular plates, including the 2DN1 deposit in med-assets and the [prepared film inputs](shared-models.md). The brain and skin share their BodyParts3D frame. The locator rounds coarse organ surfaces for display and draws the skeleton behind the organs. The selected structure remains visible even when another would obscure it. These layers do not establish physical depth or tissue boundaries. The full source checkout and its sibling med-assets repository are needed only to refresh those assets. Run `python3.12 scripts/prepare_atlas.py --check` to verify them against the source. Keep the [credits](../web/public/licenses/atlas.txt) with derivatives.

The GLP-1 bundle contains eight qualitative signal cases. Python evaluates the existing receptor, cAMP and secretion transitions. The cell view and Explorer read the same case. An optional `signal_case` in view state carries the choice into return frames, journal entries and question exports. Omitted choices use the original available exposure, available receptor and elevated glucose assumptions.

The [surface extractor](../scripts/extract_anatomy.py) checks three pinned med-assets exports and keeps only their static teaching exteriors. Run it from the repository root with the sibling source collection available only when refreshing the meshes. The ordinary build consumes the included local files. The [credits](../web/public/licenses/organs.txt) document independent source frames and changes. Rotation is temporary display state. No selection assigns a physical coordinate to a beta cell.

## What validation establishes

Validation catches malformed records, missing or ambiguous references, impossible structural combinations covered by its checks, invalid numerical domains, and disconnected provenance. Tests exercise meaningful model and build invariants. Neither passing a schema nor drawing a smooth curve establishes scientific validity. Source review and model review remain part of authoring.

See [governing principles](principles.md), [content conventions](content-guide.md), and [the extension workflow](extending-worlds.md).
