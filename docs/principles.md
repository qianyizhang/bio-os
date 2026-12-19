# Governing principles

The world should become easier to reason about as it grows. More nodes are not the success metric. A correction, a clearer boundary, or a useful comparison can improve it more than another chapter.

## 1. Begin with a question and a context

An extension should make a concrete question easier to investigate. Name the entity, species or system, intervention, observable, and relevant timescale. If the question is still broad, expose the alternatives before choosing one silently.

“What happens ten days later?” needs a molecule, an initial event, and a quantity. “Why this organ?” needs a cell population, exposure assumptions, and a definition of effect. These missing pieces belong in the model or its boundaries.

## 2. Preserve identities across views

Use one stable identifier for the same concept. Put composition, role, location, and aliases on separate fields. A receptor is not its gene; a mature peptide is not its precursor; a drug's active moiety is not a finished formulation.

Also distinguish a type, an instance, a pool, and an observation. A drawing of one molecule may illustrate a molecular type. It does not mean the model is tracking one physical molecule.

## 3. Make every causal choice inspectable

The model source must show why one state or participant affects another. Mechanisms state inputs, outputs, location, evidence, assumptions, and exclusions. A broad convenience method such as `organ.fix_glucose()` hides the explanation the learner came to inspect.

Use a small class when it clarifies local state or invariants; use a function when that is clearer. Do not make biological classification dictate a deep software inheritance tree.

## 4. Treat evidence as scoped support

A source supports a claim in a particular context. It does not certify every statement nearby. Preserve the difference between a measurement, an interpretation, a proposed mechanism, and an illustrative model.

Species, cell type, assay, intervention, formulation, population, and observation window can change what transfers. When combining sources, state the bridge as an assumption or separately supported claim. Do not make an attractive picture hide a context mismatch.

## 5. Keep three kinds of fog distinct

| Fog | What it means | What clears it |
| --- | --- | --- |
| Unexplored by this learner | The material exists, but this learner has not visited it | Navigation or explanation |
| Unmodeled in this repo | The current world lacks a representation or required evidence | An authored and reviewed extension |
| Scientifically unresolved in a stated source/context | An identified question remains unsettled in that evidence | New evidence, competing hypotheses, or a narrower question |

The last category must be dated and scoped. “This source does not resolve it” is weaker than “nobody knows.” Do not promote an omitted model into a scientific mystery, and do not make discovery progress look like increasing scientific certainty.

## 6. Use an open-world assumption

Unrepresented is not absent. Not measured is not not detected. Not detected under one assay is not proved absent everywhere. Unknown is not zero.

An organ outside the selected diagram can still matter. A dashed boundary says the current account ends there. It does not establish a biological wall.

## 7. Match interaction to fidelity

Every interactive control makes a promise. A timeline promises a definition of time; a quantity slider promises a model that supports that quantity; a numerical plot promises a named variable and units.

If the evidence supports only a qualitative relationship, make the interaction qualitative. If the model is a teaching example, keep that identity visible beside the output. A model should refuse or expose unsupported questions rather than fill the display with fabricated precision.

## 8. Extend by refinement and composition

Preserve a useful overview when expanding one of its abstractions. A detailed mechanism can refine a parent box while the parent remains a valid entry point. New scenarios should reuse compatible mechanisms, and context-specific alternatives should remain distinguishable.

One cohesive world does not require one universal model. It requires shared identities, explicit contexts, traceable relations, and clear interfaces between compatible accounts.

## 9. Make the learning path optional

Offer short explanations, inviting questions, and visible places to investigate. Do not force a long course before the learner can explore. Orient the learner when changing scale or scenario, and retain a route back to the broader picture.

An agent answer should usually have an environment action: focus a mechanism, compare scenarios, open evidence, save an unanswered question, or patch the source. It need not create new records when existing material already answers the question.

## 10. Keep the computing metaphor subordinate to biology

“OS” is a way to organize and inspect interacting mechanisms. It is not a claim that organisms have a central scheduler, fixed software interfaces, or cleanly separable layers. Biological explanations can cross organizational levels and can require overlapping models.

Prefer the terminology that clarifies the selected phenomenon. The repo's value is inspectable composition, not renaming every biological object after a computer component.

## Review a proposed extension

Ask four questions before accepting it:

1. What can a learner now explain, inspect, or compare that was previously difficult?
2. Which evidence and assumptions support that capability?
3. Which existing meanings and views did the change preserve or deliberately revise?
4. Where does the explanation still stop?

The corresponding code and data should make the answers visible.
