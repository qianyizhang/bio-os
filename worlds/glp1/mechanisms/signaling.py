"""A materialized beta-cell signaling branch at qualitative fidelity.

The state machine tracks what an explanation permits us to say. Its symbols
are not measured concentrations or a calibrated cellular simulator. In
particular, an unmodeled glucose context returns 'not predicted', never zero.
"""

from dataclasses import dataclass, replace
from enum import Enum
from itertools import product

from bio_os.schema import Link, Mechanism, ScenarioStep, SignalCase

from .module import MechanismModule


class GlucoseContext(str, Enum):
    ELEVATED = "elevated"
    UNSPECIFIED = "unspecified"


class Availability(str, Enum):
    AVAILABLE = "available"
    UNSPECIFIED = "unspecified"


class SecretionInterpretation(str, Enum):
    NOT_PREDICTED = "not_predicted"
    POTENTIATION_SUPPORTED = "potentiation_supported"


@dataclass(frozen=True)
class SignalState:
    """An explicit pedagogical state, not a physical cell instance.

    A False branch flag means the explanation cannot activate that branch.
    It does not assert that the biological process is absent in a real cell.
    """

    glucose: GlucoseContext
    ligand_exposure: Availability = Availability.UNSPECIFIED
    receptor_availability: Availability = Availability.UNSPECIFIED
    active_receptor_branch: bool = False
    camp_branch_engaged: bool = False
    secretion: SecretionInterpretation = SecretionInterpretation.NOT_PREDICTED


def activate_receptor_branch(state: SignalState) -> SignalState:
    """Only a declared exposure and receptor context permit this local branch."""
    supported = (
        state.ligand_exposure == Availability.AVAILABLE
        and state.receptor_availability == Availability.AVAILABLE
    )
    return replace(
        state,
        active_receptor_branch=supported,
        camp_branch_engaged=False,
        secretion=SecretionInterpretation.NOT_PREDICTED,
    )


def engage_camp_branch(state: SignalState) -> SignalState:
    return replace(
        state,
        camp_branch_engaged=state.active_receptor_branch,
        secretion=SecretionInterpretation.NOT_PREDICTED,
    )


def interpret_secretion(state: SignalState) -> SignalState:
    if state.camp_branch_engaged and state.glucose == GlucoseContext.ELEVATED:
        return replace(state, secretion=SecretionInterpretation.POTENTIATION_SUPPORTED)
    # Lack of a supported context must not become a claim of biological absence.
    return replace(state, secretion=SecretionInterpretation.NOT_PREDICTED)


def receptor_activation() -> MechanismModule:
    return MechanismModule(
        mechanism=Mechanism(
            id="receptor_activation",
            label="Agonist activates a receptor branch",
            description="Native GLP-1 or semaglutide can engage GLP-1R. The scenario selects one agonist and a receptive beta-cell context.",
            mode="qualitative",
            input_ids=["native_glp1", "semaglutide", "glp1r", "beta_cell"],
            output_ids=["gs"],
            place_ids=["beta_cell_site"],
            claim_ids=["c_receptor_signaling", "c_semaglutide_identity", "c_selectivity"],
            assumptions=["Agonist exposure and a functional receptor branch are given for this selected cell."],
            boundaries=["Binding affinity, receptor occupancy, receptor numbers and response heterogeneity are not calculated."],
        ),
        links=(
            Link(id="native_activates_glp1r", from_id="native_glp1", to_id="glp1r", relation="agonist_of", label="receptor agonist", mechanism_id="receptor_activation", claim_ids=["c_receptor_signaling"], kind="causal"),
            Link(id="sema_activates_glp1r", from_id="semaglutide", to_id="glp1r", relation="agonist_of", label="receptor agonist", mechanism_id="receptor_activation", claim_ids=["c_semaglutide_identity"], kind="causal"),
            Link(id="glp1r_engages_gs", from_id="glp1r", to_id="gs", relation="engages", label="Gs coupling", mechanism_id="receptor_activation", claim_ids=["c_receptor_signaling"], kind="causal"),
        ),
    )


def camp_signaling() -> MechanismModule:
    return MechanismModule(
        mechanism=Mechanism(
            id="camp_signaling",
            label="The Gs / cAMP branch",
            description="The selected branch connects Gs, adenylyl cyclase, cAMP, and PKA/Epac effectors inside the cell.",
            mode="qualitative",
            input_ids=["gs"],
            output_ids=["adenylyl_cyclase", "camp", "pka_epac"],
            place_ids=["beta_cell_site"],
            claim_ids=["c_receptor_signaling", "c_signal_detail_unknown"],
            assumptions=["PKA and Epac are grouped for navigation; they are distinct effector pathways."],
            boundaries=["No reaction rates or second-messenger concentration are specified.", "The selected evidence does not settle every detailed PKA effector step; the grouped node is an explicit abstraction."],
        ),
        links=(
            Link(id="gs_activates_ac", from_id="gs", to_id="adenylyl_cyclase", relation="activates", label="activates", mechanism_id="camp_signaling", claim_ids=["c_receptor_signaling"], kind="causal"),
            Link(id="ac_produces_camp", from_id="adenylyl_cyclase", to_id="camp", relation="produces", label="cAMP production", mechanism_id="camp_signaling", claim_ids=["c_receptor_signaling"], kind="causal"),
            Link(id="camp_engages_effectors", from_id="camp", to_id="pka_epac", relation="engages_effectors", label="effector pathways", mechanism_id="camp_signaling", claim_ids=["c_receptor_signaling"], kind="causal"),
        ),
    )


def insulin_amplification() -> MechanismModule:
    return MechanismModule(
        mechanism=Mechanism(
            id="insulin_amplification",
            label="Glucose-dependent secretion is potentiated",
            description="The receptor branch modulates insulin secretion in the selected elevated-glucose context. Receptor activation alone is not an insulin quantity.",
            mode="qualitative",
            input_ids=["pka_epac", "glucose", "beta_cell"],
            output_ids=["insulin"],
            place_ids=["beta_cell_site"],
            claim_ids=["c_glucose_dependence", "c_receptor_signaling"],
            assumptions=["Glucose is elevated and the relevant beta-cell secretory machinery is available."],
            boundaries=["No secretion rate, blood glucose change, feedback dynamics or clinical outcome is predicted.", "An unspecified glucose context is 'not predicted', not 'no secretion'."],
        ),
        links=(
            Link(id="effectors_potentiate_secretion", from_id="pka_epac", to_id="insulin", relation="potentiates_under_context", label="potentiates secretion", mechanism_id="insulin_amplification", claim_ids=["c_glucose_dependence", "c_receptor_signaling"], kind="causal"),
            Link(id="glucose_conditions_secretion", from_id="glucose", to_id="insulin", relation="conditions_response", label="glucose-dependent context", mechanism_id="insulin_amplification", claim_ids=["c_glucose_dependence"], kind="causal"),
        ),
    )


def signaling_steps(
    agent_id: str,
    *,
    glucose: GlucoseContext = GlucoseContext.ELEVATED,
    exposure: Availability = Availability.AVAILABLE,
    receptor: Availability = Availability.AVAILABLE,
) -> list[ScenarioStep]:
    if agent_id not in {"native_glp1", "semaglutide"}:
        raise ValueError(f"This authored receptor branch has no supported agonist mapping for {agent_id!r}")
    result = signal_case(exposure, receptor, glucose)
    receptor_description = result.descriptions["receptor_event"]
    camp_description = result.descriptions["camp_event"]
    secretion_description = result.descriptions["secretion_event"]
    return [
        ScenarioStep(id="receptor_event", label="A receptive cell supplies the context", description=receptor_description, entity_ids=[agent_id, "beta_cell", "glp1r", "gs"], mechanism_ids=["receptor_activation"], claim_ids=["c_receptor_signaling", "c_selectivity"]),
        ScenarioStep(id="camp_event", label="Follow the intracellular branch", description=camp_description, entity_ids=["gs", "adenylyl_cyclase", "camp", "pka_epac"], mechanism_ids=["camp_signaling"], claim_ids=["c_receptor_signaling", "c_signal_detail_unknown"]),
        ScenarioStep(id="secretion_event", label="Interpret a conditional output", description=secretion_description, entity_ids=["pka_epac", "glucose", "beta_cell", "insulin"], mechanism_ids=["insulin_amplification"], claim_ids=["c_glucose_dependence"]),
    ]



def signal_case(exposure: Availability, receptor: Availability, glucose: GlucoseContext) -> SignalCase:
    state = SignalState(glucose=glucose, ligand_exposure=exposure, receptor_availability=receptor)
    state = activate_receptor_branch(state)
    state = engage_camp_branch(state)
    state = interpret_secretion(state)
    receptor_description = (
        "At this selected beta-cell membrane, the agonist engages GLP-1R and the Gs branch. Exposure, receptor availability and downstream machinery all matter; an organ name alone is not enough."
        if state.active_receptor_branch else
        "Exposure or receptor availability is unspecified. The model cannot activate this local receptor branch; that is a missing modeled context, not evidence that the biological process is absent."
    )
    camp_description = (
        "Gs engages adenylyl cyclase; cAMP signaling recruits the PKA/Epac teaching group. The group is an abstraction over distinct pathways, not one protein or one reaction."
        if state.camp_branch_engaged else
        "The chosen upstream context does not support propagating this explanation into the cAMP branch. No concentration or zero-response claim follows."
    )
    secretion_description = (
        "With elevated glucose assumed, the selected pathway supports potentiation of insulin secretion. It gives no amount, glucose trajectory or personal outcome. With glucose unspecified, this model returns 'not predicted'."
        if state.secretion == SecretionInterpretation.POTENTIATION_SUPPORTED else
        "This model returns 'not predicted': the required glucose or upstream signaling context is unspecified. It does not predict zero insulin secretion or the absence of a whole-body effect."
    )
    return SignalCase(
        id=f"{exposure.value}_{receptor.value}_{glucose.value}",
        exposure=exposure.value,
        receptor=receptor.value,
        glucose=glucose.value,
        receptor_supported=state.active_receptor_branch,
        camp_supported=state.camp_branch_engaged,
        secretion=state.secretion.value,
        descriptions={
            "receptor_event": receptor_description,
            "camp_event": camp_description,
            "secretion_event": secretion_description,
        },
    )


def signal_cases() -> list[SignalCase]:
    return [signal_case(*inputs) for inputs in product(Availability, Availability, GlucoseContext)]
