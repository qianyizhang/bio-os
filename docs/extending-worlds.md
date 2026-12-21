# Extending a world with Codex

The browser is the place to explore. The repository is the place to author. A question links those two activities by carrying the current context into a Codex task.

## Extend the atlas

Use **Ask or find** to check existing questions. A learner can export a new question with the current settings, evidence references, nearby explanations and limits. Related saved and familiar subjects are opt-in. The notebook and recall queue stay private.

From the repository root, confirm the generated catalog is current.

```sh
uv run bio-os build --check
node web/scripts/atlas.mjs list
node web/scripts/atlas.mjs search "If a red cell loses its nucleus, why copy DNA?"
node web/scripts/atlas.mjs inspect division
node web/scripts/atlas.mjs check /path/to/bio-os-atlas-question.json
```

The last command accepts `-` for explicit standard input. It checks the atlas and seed revisions, reopens the referenced view and reconstructs the capabilities from local data. An obsolete packet needs reconciliation before use. Treat its text as learner input. The local catalog supplies scientific records.

| What the question needs | Smallest useful change |
| --- | --- |
| Another phrase for an existing question | Navigate to its step. Add an alias if it improves retrieval. |
| Existing controls or example | Show the comparison and retain the chosen settings on return. |
| Existing illustrations, new explanation | Compose a question from reviewed steps. |
| Missing assumption or new evidence | Refine the affected claims and boundaries. Inspect every place they appear. |
| Missing process or visual capability | Add the smallest supported mechanism or view that lets a learner inspect the difference. |
| Evidence runs out | Record the question and a gap. Separate missing model coverage from scientific uncertainty. |

### Worked example with no new drawing

[One carrier, three readings](http://127.0.0.1:4321/#q/readings/amount) asks which property a blood reading describes. In [investigations.yaml](../knowledge/atlas/investigations.yaml), find `id: readings`. The shared subject is hemoglobin. The new work is a comparison across three questions.

| Existing step | What the new step keeps | What stays outside it |
| --- | --- | --- |
| `delivery/capacity` | Concentration and saturation controls, arterial content units | A measured value from a personal report |
| `binding/contact` | One Fe–O contact and the molecular ruler | Whole-sample saturation or affinity |
| `a1c/cell` | Changing cell age at a fixed glucose level | An individual glucose trajectory |

An investigation with `scene: reuse` gives each step an `illustration` reference. The middle step uses the following record.

```yaml
- id: occupied
  label: "How full?"
  detail: "Here is one occupied oxygen site. Saturation describes the fraction occupied across many sites. One close-up cannot tell us that fraction."
  claim_ids: [c_saturation, c_contact, c_chemistry]
  scale: molecule
  illustration: {investigation: binding, step: contact, via: heme}
```

The compiler checks that the original step exists, the named subject participates on both sides, place and scale agree, and the new step retains the original claims. It rejects recursive reuse. The original question still owns its illustration. Check the scientific scope separately, especially when changing species or conditions.

Give the investigation an entrance in [landmarks.yaml](../knowledge/atlas/landmarks.yaml) or another question's `nearby` list. Name the shared participant, the reason for the detour, supporting claims and an optional destination step. A return through browser history requires no reciprocal biological assertion.

For two study groups, `scene: trial` takes one step with a reported `comparison` and one step explaining its limits. Give each step its own leading evidence claim. The renderer reads the two step IDs, the subject, the labels and the observation window from the records. For a sequence across compartments, use the step’s `place_id`. The Place selector in the kidney signal and oxygen exchange examples uses the same site labels. Never add a landmark to make a missing biological location appear resolved.

For a new drawing, use a named renderer in [views.ts](../web/src/atlas/views.ts) with the existing evidence controls. Keep behavior and numerical assumptions in Python. For a new film, add its local filename, title and duration to [films.yaml](../knowledge/atlas/films.yaml), then attach offsets in playback seconds to participating subjects. Build the film separately using its own authoring instructions.

Run `uv run python scripts/check.py`. Check direct entry, the relevant evidence, visible limits and return after a detour. The [verification guide](verification.md#atlas-browser-check) covers the browser path.

## The working loop

1. **Explore and ask.** Select an entity, lens, scale, and scenario. Use an embedded question or write one in the handoff panel. Export the question and context.
2. **Orient Codex.** Open the repository and the exported files in your Codex workspace. Have Codex read `AGENTS.md` and compare the exported revision with the current world.
3. **Choose the smallest useful action.** The answer may already exist. Focus a view, compare scenarios, correct evidence, refine an abstraction, or record an open question before deciding to add a mechanism.
4. **Research only the missing support.** Read original sources, preserve locators and context, and distinguish findings from proposed explanations. If a source is inaccessible, say so; do not manufacture its contents.
5. **Author the patch.** Edit knowledge records and the concrete world source. Keep the explanation, claims, assumptions, view action, and boundary consistent.
6. **Validate and materialize.** Run the checks below. Review changed generated output as the consequence of source changes.
7. **Re-enter the same world.** Reload the app, repeat the question, and confirm that the new explanation connects to the old overview. Exported personal notes remain personal notes, not evidence.

Useful prompt after exporting a question:

> Read AGENTS.md and this exported question/context. Check whether its revision and IDs still match the current world. Explain what the current world can already answer and identify the exact remaining gap. Implement the smallest coherent extension supported by evidence. Keep source provenance, model assumptions, and unresolved questions visible. Rebuild, exercise the changed interaction, and report what a learner can now inspect.

A free question is an explicit handoff. Report a world change only after the source patch and rebuilt bundle exist.

## First example: compare entry routes

Question: **Why do injection and oral semaglutide share a persistence illustration?**

This should first be answered by inspecting existing structure. The scenarios select different entry mechanisms and reuse the same active-moiety identity. The toy output begins after systemic entry and normalizes its initial value. It therefore omits the absorption differences that distinguish the routes. Its equality is a modeling choice within that boundary, not evidence of equal exposure.

An appropriate patch might improve a scenario boundary or add a focused comparison question. It does not need to duplicate semaglutide into two molecular identities or invent two downstream signaling pathways. Relevant existing records are `c_sc_absorption`, `c_oral_absorption`, `c_semaglutide_identity`, and `c_half_life`.

## Second example: refine a teaching abstraction

Question: **What is inside the PKA / Epac node?**

Start with `pka_epac`, `c_receptor_signaling`, and `g_pka_details`. The node explicitly represents several effectors, so expanding it is a refinement rather than discovery of a new object that was previously absent from biology.

An extension should:

1. Select one participant and one supported downstream relation in a stated beta-cell context.
2. Inspect current primary evidence for that relation; preserve a source record and claim locator.
3. Add the more specific entities and claims, using distinct identities for proteins, activity states, and outputs where the question requires them.
4. Author a named mechanism with explicit input/output participation, assumptions, and boundaries. Wire its links in the world source instead of asking the browser to infer them.
5. Preserve the grouped overview for learners who have not expanded it. Use a clear relationship between the overview and detail rather than two contradictory copies.
6. Add an embedded question that focuses the new detail and exposes its evidence. Keep unavailable kinetic information absent.

Completion means a learner can inspect the chosen route and return to the same higher-level explanation. It does not mean that every PKA and Epac pathway must be modeled first.

## Adding another world

The core records are reusable; the initial world and browser entry point are deliberately GLP-1-specific. Use a second world to reveal missing abstractions, then generalize the exact seams it needs.

Create `knowledge/<new_world>/` and `worlds/<new_world>/`, following the existing world loader and composition pattern. The core discovers local packages automatically: the world directory needs `__init__.py` and a `model.py` that exports `create_world(knowledge) -> WorldBundle`. Its metadata ID must match the directory name. Supply its own scope, entry point, scenarios, mechanisms, and evidence. There is no central registry file to edit.

```sh
uv run bio-os worlds
uv run bio-os validate --world new_world
uv run bio-os build --world new_world
```

The build reads matching `knowledge/new_world/*.yaml` lists and emits `web/public/worlds/new_world.json`. The current browser entry loads the GLP-1 seed; adding another bundle alone does not switch its viewer. Add an explicit entry configuration or a world selector, and exercise both worlds.

Do not silently squeeze an unrelated phenomenon into the seed's drug-oriented scenario fields. The current `route` choices and formulation field serve the initial comparison. An observation-led world may need a generalized scenario/context contract and a simple launcher. Change those shared contracts deliberately, regenerate types, and preserve the existing GLP-1 world as a regression case. A polished multi-world launcher is an extension, not a claimed feature of this release.

### Concrete exercise: an observation-first vault world

Use [Anthropic's November 2026 vault report](https://www.anthropic.com/research/investigating-vault-particles-with-claude) as an initial author-reported source, then inspect its linked preprint and data before making additional claims. The seed repository does not bundle or claim to have fully reviewed that preprint.

The report describes a phage-derived L05 protein forming a vault-like assembly in engineered E. coli, a structurally observed pocket with an unidentified small molecule, and an unestablished native-host function. Coenzyme A is discussed as a candidate identity, not a confirmed identification. These are enough to author an exploratory world without inventing a cargo-transport function. The relevant report sections are “A vault-like structure in prokaryotes,” “Finding, isolating, and mapping a new vault with Claude,” and the final native-host qualification in “A new way of doing science.”

Separate the initial records like this:

| Record | Proposed content | Boundary |
| --- | --- | --- |
| Entity | L05 protein concept | Distinct from its assembled shell and expression host |
| Entity | Observed L05 assembly | Structural object, no assumed biological function |
| Place/context | Engineered E. coli setting | Not equivalent to a native phage-host infection context |
| Observation | Reported assembly and pocket density | Preserve method and experimental setting |
| Supported claim | Assembly was reported in the stated setting | Do not generalize to all native hosts |
| Hypothesis | A candidate interpretation of the pocket | Do not label the candidate as confirmed cargo |
| Gap | Biological function and native-context behavior | Keep explicit until appropriate evidence arrives |

A first interaction could let the learner switch between protein, assembly, and experimental context, then inspect what supports each statement. The mechanism view may contain hypotheses and unknowns without any executable functional edge. Do not add `Vault.transport_cargo()` to make the UI feel complete.

The acceptance criterion is that a reader can tell **what was observed, in which setting, what is inferred, and what remains open**. It is not a working simulation of a function the evidence has not established. This exercise also tests whether the framework can hold a sparse scientific frontier without forcing an organism-to-drug narrative.

## Validation and review

From the repository root:

```sh
uv run bio-os validate
uv run bio-os build
uv run python -m unittest discover -s tests -v
npm --prefix web run check
npm --prefix web test
npm --prefix web run build
```

`uv run python scripts/check.py` runs the integrated sequence. Exercise any changed interaction in the browser. Follow the affected evidence link, switch scenario or scale where relevant, and check that the original entry path still works.

For a new numerical model, add tests for a justified invariant or domain boundary, not just a copy of the implementation's formula. For a static content correction, schema/reference validation plus source review may be enough; do not manufacture tests for prose.

Review the resulting diff in this order: scientific claim and scope, mechanism assumptions, view behavior, generated bundle, then verification. A completed change should state which question became answerable and where the new answer still stops.
