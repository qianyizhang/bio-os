# Current limits and next iterations

This release is a usable learning scaffold with one small world. It is designed to make extension reviewable, not to claim a complete biology ontology or physiological simulator.

## What is implemented

- Human-editable evidence and concept records with stable identifiers and explicit context.
- Concrete Python composition of the GLP-1 example, three entry scenarios, qualitative explanation steps, and one bounded numerical teaching example.
- Deterministic world materialization and shared schema generation.
- Linked place, mechanism, and time views with a separate four-level organizational scale control.
- Entity, claim, and source inspection; optional starter lessons and embedded questions.
- Personal discovery and question handoff for a local Codex construction loop.

The current browser is an entry point for this seeded world. The reusable contracts and documented extension pattern are the beginning of a framework; they are not a finished multi-world authoring studio.

## Scientific scope

The beta-cell branch is a qualitative, selected explanation. It does not represent every receptor pathway, cell population, secretion process, transport compartment, or feedback loop. The grouped PKA/Epac node is explicitly a teaching abstraction. The additional organ markers are not a complete or exclusive map of sites of action.

The evidence set is curated for the seed questions, not a systematic review. It includes primary studies, authoritative database records, and current original prescribing information. An unresolved claim is scoped to its source and date. New evidence may narrow, revise, or resolve it.

The initial mature GLP-1 representation does not model every peptide form or precursor-processing step. The drug comparison separates native GLP-1, semaglutide, and the oral formulation, but does not model dose equivalence or administration schedules. Source records and locators are in `knowledge/glp1/`; current evidence statements are in `claims.yaml`.

## Numerical scope

The persistence illustration uses

\[
f(t) = 2^{-t/7}
\]

with time in days and a dimensionless remaining fraction. Its initial systemic pool is normalized to one. The seven-day parameter is an illustrative use of the approximate semaglutide elimination summary in `c_half_life`, supported by the [injection label, section 12.3](https://www.novo-pi.com/ozempic.pdf) and the [oral label, section 12.3](https://www.novo-pi.com/rybelsus.pdf).

It omits absorption, dose, distribution into distinct tissues, receptor occupancy, repeated administration, variability, and downstream effects. The plotted horizon is a boundary chosen for teaching, not a disappearance time. The current materialized points cover days zero through twenty-eight at quarter-day intervals.

Both drug scenarios reuse that normalized post-entry tail. Their plotted equality does not show identical real concentration profiles. The native-peptide scenario has no numerical persistence curve. Mechanism-step order is an explanatory sequence, not elapsed physical time.

The model cannot answer a person's glucose, appetite, weight, or treatment-response question. Those require different evidence and models; they cannot be derived by relabeling the fraction axis.

## Scale and geometry

Body, organ, cell, and molecule are organizational viewing levels. The small intestine, stomach and pancreas use independently fitted [3D teaching surfaces](../web/public/licenses/organs.txt). Their sizes cannot be compared. Vessel, injection site and cell drawings are schematic. There is no atom-level scene, calibrated logarithmic zoom, spatial transport solver, or physical-size atlas yet.

The core has a small optional size-range contract with length units. A useful next step is to populate a narrow, well-sourced cross-scale example with clear measurement context. A full dimensional-analysis system or arbitrary units engine is not included.

## Agent and persistence scope

The browser does not contain a live model service. Embedded answers are authored content. Free questions produce a context-rich handoff; Codex then edits the repository and rebuilds it. Automatic background research, unattended patch acceptance, and live repository mutation are not implemented.

Learner progress is browser-local. Export it when it matters. It is neither a shared account nor scientific evidence. Multiple users, synchronization, review queues, collaborative branches, and retained run histories across model revisions require additional design.

## Useful next iterations

Choose an iteration because it answers a real question, not because the platform might eventually need it.

| Iteration | Capability gained | Necessary discipline |
| --- | --- | --- |
| Refine one grouped mechanism | Inspect a deeper cellular explanation | Preserve parent overview and source each new relation |
| Add a measured size comparison | Build quantitative physical scale intuition | Record dimensions, units, context, and uncertainty |
| Add an observation-led vault world | Test sparse evidence and open scientific questions | Generalize scenario context without inventing a function |
| Add a scoped transport model | Explain one exposure difference | Name compartments, states, units, parameters, and validation data |
| Integrate a live agent service | Shorten the question-to-patch loop | Preserve explicit diffs, provenance, deterministic rebuilds, and honest service state |
| Add shared exploration sessions | Learn together and revisit earlier models | Separate personal state from scientific revisions and migrate contexts |

The next extension should improve explanatory capability while keeping the whole repository readable.
