# Current limits and next iterations

Bio OS supports selected educational questions and deliberately bounded examples. The atlas links these explanations to a small GLP-1 world and optional offline films.

## What is implemented

- An atlas with independent Body, Bloodstream and Desk entrances, personal recall, visual comparisons and direct question links.
- Human-editable evidence and concept records with stable identifiers and explicit context.
- Concrete Python composition of the GLP-1 example, three entry scenarios, qualitative explanation steps, and one bounded numerical teaching example.
- Deterministic world materialization and shared schema generation.
- Linked place, mechanism, and time views with a separate four-level organizational scale control.
- Entity, claim, and source inspection; optional starter lessons and embedded questions.
- Personal discovery and question handoff for a local Codex construction loop.

An agent can extend the catalog through a source patch. The seed is the only independently materialized world. The atlas is a companion with its own revision and references into that world.

## Scientific scope

The beta-cell branch is a qualitative, selected explanation. It does not represent every receptor pathway, cell population, secretion process, transport compartment, or feedback loop. The grouped PKA/Epac node is explicitly a teaching abstraction. The additional organ markers are not a complete or exclusive map of sites of action.

The evidence set is curated for the seed questions, not a systematic review. It includes primary studies, authoritative database records, and current original prescribing information. An unresolved claim is scoped to its source and date. New evidence may narrow, revise, or resolve it.

The initial mature GLP-1 representation does not model every peptide form or precursor-processing step. The drug comparison separates native GLP-1, semaglutide, and the oral formulation, but does not model dose equivalence or administration schedules. Source records and locators are in `knowledge/glp1/`; current evidence statements are in `claims.yaml`.

## Numerical scope

The atlas oxygen example uses independent choices of filled ventricular volume, ejection fraction, heart rate, hemoglobin concentration and arterial oxygen saturation. It assumes forward flow, uses 1.34 mL of bound oxygen per gram of fully saturated hemoglobin and omits dissolved oxygen, compensation and extraction. Its displayed volumes are invented. The paired echo drawings supply no measurements. Inspect [the examples](../worlds/atlas/examples.py) and [delivery evidence](../knowledge/atlas/claims.yaml) for the assumptions and sources.

The fictional message varies a single internal codon under the standard code. An unchanged chain here says nothing about expression or folding. Glycation tags, replacement cells and liver flow paths illustrate a comparison. Their numbers and animation speed do not measure a biological rate.

The persistence illustration uses

\[
f(t) = 2^{-t/7}
\]

with time in days and a dimensionless remaining fraction. Its initial systemic pool is normalized to one. The seven-day parameter is an illustrative use of the approximate semaglutide elimination summary in `c_half_life`, supported by the [injection label, section 12.3](https://www.novo-pi.com/ozempic.pdf) and the [oral label, section 12.3](https://www.novo-pi.com/rybelsus.pdf).

It omits absorption, dose, distribution into distinct tissues, receptor occupancy, repeated administration, variability, and downstream effects. The plotted horizon is a boundary chosen for teaching, not a disappearance time. The current materialized points cover days zero through twenty-eight at quarter-day intervals.

Both drug scenarios reuse that normalized post-entry tail. Their plotted equality does not show identical real concentration profiles. The native-peptide scenario has no numerical persistence curve. Mechanism-step order is an explanatory sequence, not elapsed physical time.

The model cannot answer a person's glucose, appetite, weight, or treatment-response question. Those require different evidence and models; they cannot be derived by relabeling the fraction axis.

## Scale and geometry

Body, organ, cell and molecule describe organizational levels. The locator combines separately fitted teaching surfaces. The [GLP-1 organ views](../web/public/licenses/organs.txt) also use independent fits. Avoid comparing their apparent sizes.

The β-globin route switches rulers between selected illustrations. Cell diameters are examples. The DNA reference measures axial spacing. The pore and ribosome have separate reference dimensions. The hemoglobin display rotates a projection of the 2DN1 assembly. The fixed Fe–O–O plane preserves the displayed contact length. Other projected distances can be foreshortened. Shape, the animation and a single bound structure cannot predict affinity, free energy or kinetics. See [geometry credits](../web/public/licenses/atlas.txt).

## Agent and persistence scope

The browser does not contain a live model service. Embedded answers are authored content. Free questions produce a context-rich handoff; Codex then edits the repository and rebuilds it. Automatic background research, unattended patch acceptance, and live repository mutation are not implemented.

Learner records belong to this browser and origin. Use a notebook export to move them. Familiarity is self-reported. Recall uses simple timed reminders inside the notebook. No assessment of mastery, reminders outside the browser, cross-device sync or shared editing is provided. An older notebook can be reopened explicitly when all its saved references still resolve. The browser uses current explanations after reconciliation.

## Useful next iterations

Choose an iteration because it answers a real question, not because the platform might eventually need it.

| Iteration | Capability gained | Necessary discipline |
| --- | --- | --- |
| Refine one grouped mechanism | Inspect a deeper cellular explanation | Preserve parent overview and source each new relation |
| Extend the β-globin rulers to another process | Build quantitative physical scale intuition | Record dimensions, units, context, and uncertainty |
| Add an observation-led vault world | Test sparse evidence and open scientific questions | Generalize scenario context without inventing a function |
| Add a scoped transport model | Explain one exposure difference | Name compartments, states, units, parameters, and validation data |
| Integrate a live agent service | Shorten the question-to-patch loop | Preserve explicit diffs, provenance, deterministic rebuilds, and honest service state |
| Add shared exploration sessions | Learn together and revisit earlier models | Separate personal state from scientific revisions and migrate contexts |

The next extension should improve explanatory capability while keeping the whole repository readable.
