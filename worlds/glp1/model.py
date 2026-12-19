"""The materialized GLP-1 world: explicit wiring, scenarios and boundaries.

Read this file before editing a diagram. It composes authored mechanisms; the
compiler never infers a simulator from graph edges or papers. Mechanism event
order is an explanation order. The separate elimination tail has a day axis.
"""

from bio_os.schema import KnowledgeRecords, Mechanism, Scenario, WorldBundle, WorldMetadata

from .mechanisms.module import MechanismModule
from .mechanisms.persistence import semaglutide_persistence
from .mechanisms.signaling import camp_signaling, insulin_amplification, receptor_activation, signal_cases, signaling_steps
from .mechanisms.transport import circulation, entry_steps, injection_absorption, native_inactivation, native_release, oral_absorption


def unmaterialized_outcomes() -> MechanismModule:
    return MechanismModule(
        mechanism=Mechanism(
            id="indirect_effects",
            label="Other organism-level branches remain open",
            description="Glucagon, gastric emptying, neural signaling and measured appetite outcomes require separately qualified mechanisms. This slot records a frontier, without inventing causal wiring.",
            mode="unknown",
            input_ids=["insulin", "brain", "stomach"],
            output_ids=["human"],
            place_ids=["body", "brain_site", "stomach_site"],
            claim_ids=["c_downstream_outcomes", "c_appetite_observation"],
            assumptions=[],
            boundaries=["No executable links or predicted whole-body endpoints.", "Known outcome observations do not identify a unique anatomical causal route.", "The module is unmaterialized in this repo; that does not make all related science unknown."],
        ),
    )


def create_world(knowledge: KnowledgeRecords) -> WorldBundle:
    # Shared modules have one identity. Route changes replace only entry modules.
    modules = [
        native_release(),
        native_inactivation(),
        injection_absorption(),
        oral_absorption(),
        circulation(),
        receptor_activation(),
        camp_signaling(),
        insulin_amplification(),
        unmaterialized_outcomes(),
    ]
    common = ["circulation", "receptor_activation", "camp_signaling", "insulin_amplification"]
    common_assumptions = [
        "This is a selected human beta-cell explanation with elevated glucose by default. The cell experiment can leave exposure, receptor availability or glucose unspecified.",
        "Step indices order the explanation; they are not timestamps and do not exclude concurrent processes.",
        "Highlighted sites are selected examples, not an exclusive organ map.",
    ]
    scenarios = [
        Scenario(
            id="native",
            label="Native GLP-1",
            summary="Follow nutrient-associated release, exposure, and a selected beta-cell response.",
            route="endogenous",
            agent_id="native_glp1",
            formulation="Endogenous active native GLP-1; representative form GLP-1(7-36)amide",
            claim_ids=["c_glp1_identity", "c_native_release", "c_native_inactivation", "c_receptor_signaling", "c_glucose_dependence"],
            mechanism_ids=["native_release", "native_inactivation", *common],
            assumptions=common_assumptions,
            steps=[*entry_steps("endogenous"), *signaling_steps("native_glp1")],
            persistence=None,
        ),
        Scenario(
            id="injection",
            label="Semaglutide · injection",
            summary="Enter through subcutaneous absorption, then reuse the receptor branch.",
            route="subcutaneous",
            agent_id="semaglutide",
            formulation="Subcutaneous semaglutide formulation; no dose encoded",
            claim_ids=["c_semaglutide_identity", "c_sc_absorption", "c_receptor_signaling", "c_glucose_dependence", "c_half_life"],
            mechanism_ids=["injection_absorption", *common],
            assumptions=[*common_assumptions, "Absorption is qualitative. The numerical tail starts after systemic entry."],
            steps=[*entry_steps("subcutaneous"), *signaling_steps("semaglutide")],
            persistence=semaglutide_persistence(),
        ),
        Scenario(
            id="oral",
            label="Semaglutide · oral + SNAC",
            summary="Change the entry formulation and absorption site while keeping the active moiety.",
            route="oral",
            agent_id="semaglutide",
            formulation="Oral semaglutide coformulated with the absorption enhancer SNAC; no dose encoded",
            claim_ids=["c_semaglutide_identity", "c_oral_absorption", "c_receptor_signaling", "c_glucose_dependence", "c_half_life"],
            mechanism_ids=["oral_absorption", *common],
            assumptions=[*common_assumptions, "Formulation-specific gastric uptake is represented qualitatively.", "The shared elimination tail is normalized after entry; it is not an equivalence between oral and injected doses."],
            steps=[*entry_steps("oral"), *signaling_steps("semaglutide")],
            persistence=semaglutide_persistence(),
        ),
    ]
    return WorldBundle(
        schema_version="1",
        world=WorldMetadata(
            id="glp1",
            title="A signal, many scales",
            subtitle="The GLP-1 world",
            description="An expandable learning world connecting route, place, receptor signaling and time. Shared evidence and explicit boundaries let questions grow the same model.",
            revision="unbuilt",
            entry_entity_id="native_glp1",
            default_scenario_id="native",
            supports=["Identity versus composition and biological role", "Three route scenarios with a shared beta-cell pathway", "Claim-level sources and scoped gaps", "Qualitative mechanism walkthroughs", "One normalized, bounded semaglutide elimination illustration"],
            excludes=["A full human simulator", "Drug recommendations or dose conversion", "Patient-specific glucose, appetite or weight predictions", "Unrepresented organs interpreted as unaffected", "Automatically inferred mechanisms or kinetics"],
        ),
        **knowledge.model_dump(),
        mechanisms=[module.mechanism for module in modules],
        links=[link for module in modules for link in module.links],
        scenarios=scenarios,
        signal_cases=signal_cases(),
    )
