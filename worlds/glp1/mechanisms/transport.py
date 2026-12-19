"""Route-specific entry and the shared exposure boundary.

No absorption constant, organ concentration, dose equivalence, or transit time
is invented. The route descriptions are mechanisms at a qualitative fidelity.
"""

from bio_os.schema import Link, Mechanism, ScenarioStep

from .module import MechanismModule


def native_release() -> MechanismModule:
    return MechanismModule(
        mechanism=Mechanism(
            id="native_release",
            label="Nutrient-associated native release",
            description="The selected endocrine route begins with intestinal L-cell release of active native GLP-1.",
            mode="qualitative",
            input_ids=["gut"],
            output_ids=["native_glp1", "blood"],
            place_ids=["gut_site", "blood_site"],
            claim_ids=["c_native_release", "c_glp1_identity"],
            assumptions=["A nutrient-associated release event is the scenario's starting condition."],
            boundaries=["L cells are grouped within the intestinal site; release rates, precursor processing and neural routes are not modeled."],
        ),
        links=(
            Link(id="gut_releases_native", from_id="gut", to_id="native_glp1", relation="releases", label="L-cell release", mechanism_id="native_release", claim_ids=["c_native_release"], kind="causal"),
            Link(id="native_enters_blood", from_id="native_glp1", to_id="blood", relation="enters_compartment", label="endocrine route", mechanism_id="native_release", claim_ids=["c_native_release"], kind="transport"),
        ),
    )


def native_inactivation() -> MechanismModule:
    return MechanismModule(
        mechanism=Mechanism(
            id="native_inactivation",
            label="Active native peptide is inactivated",
            description="DPP-4 cleaves the active native form. This branch records inactivation without representing cleavage products or amounts, and can occur while other active peptide is being transported or signaling.",
            mode="qualitative",
            input_ids=["dpp4", "native_glp1"],
            output_ids=[],
            place_ids=["blood_site"],
            claim_ids=["c_native_inactivation"],
            assumptions=["The link acts on the active peptide category; it does not instantiate a measured pool."],
            boundaries=["Cleavage products and amounts are not represented. An empty output list does not mean products do not exist.", "No native GLP-1 half-life is fitted. In-vitro cleavage evidence is not reused as an in-vivo clearance rate."],
        ),
        links=(
            Link(id="dpp4_inactivates_native", from_id="dpp4", to_id="native_glp1", relation="inactivates_native_form", label="cleaves active peptide", mechanism_id="native_inactivation", claim_ids=["c_native_inactivation"], kind="causal"),
        ),
    )


def injection_absorption() -> MechanismModule:
    return MechanismModule(
        mechanism=Mechanism(
            id="injection_absorption",
            label="Subcutaneous absorption",
            description="A subcutaneous formulation supplies semaglutide to systemic circulation through an absorption phase.",
            mode="qualitative",
            input_ids=["subcutaneous_space", "semaglutide"],
            output_ids=["blood"],
            place_ids=["subcutaneous_site", "blood_site"],
            claim_ids=["c_sc_absorption", "c_semaglutide_identity"],
            assumptions=["A formulation has already been administered; no dose is specified."],
            boundaries=["Entry is not instantaneous. The seed does not calculate the absorption profile or a dose-to-concentration conversion."],
        ),
        links=(
            Link(id="subcutaneous_supplies_sema", from_id="subcutaneous_space", to_id="semaglutide", relation="route_context", label="subcutaneous route", mechanism_id="injection_absorption", claim_ids=["c_sc_absorption"], kind="transport"),
            Link(id="injected_sema_enters_blood", from_id="semaglutide", to_id="blood", relation="absorbed_into", label="systemic absorption", mechanism_id="injection_absorption", claim_ids=["c_sc_absorption"], kind="transport"),
        ),
    )


def oral_absorption() -> MechanismModule:
    return MechanismModule(
        mechanism=Mechanism(
            id="oral_absorption",
            label="Formulation-enabled gastric absorption",
            description="In the selected semaglutide plus SNAC formulation, local gastric conditions support absorption of the active moiety.",
            mode="qualitative",
            input_ids=["oral_semaglutide_snac", "stomach", "semaglutide"],
            output_ids=["blood"],
            place_ids=["stomach_site", "blood_site"],
            claim_ids=["c_oral_absorption", "c_semaglutide_identity"],
            assumptions=["The oral route refers specifically to semaglutide coformulated with SNAC."],
            boundaries=["The formulation is not a single molecule. This is not a route shared by all peptides or a dose-conversion rule."],
        ),
        links=(
            Link(id="oral_formulation_at_stomach", from_id="oral_semaglutide_snac", to_id="stomach", relation="formulation_at_site", label="local gastric formulation", mechanism_id="oral_absorption", claim_ids=["c_oral_absorption"], kind="transport"),
            Link(id="stomach_absorbs_sema", from_id="stomach", to_id="semaglutide", relation="absorption_site_for", label="SNAC-enabled uptake", mechanism_id="oral_absorption", claim_ids=["c_oral_absorption"], kind="transport"),
            Link(id="oral_sema_enters_blood", from_id="semaglutide", to_id="blood", relation="absorbed_into", label="systemic absorption", mechanism_id="oral_absorption", claim_ids=["c_oral_absorption"], kind="transport"),
        ),
    )


def circulation() -> MechanismModule:
    return MechanismModule(
        mechanism=Mechanism(
            id="circulation",
            label="Shared systemic exposure context",
            description="Reaching circulation is a different step from acting on a responsive cell. The chosen branch places available agonist at a pancreatic beta-cell surface.",
            mode="qualitative",
            input_ids=["blood", "native_glp1", "semaglutide"],
            output_ids=["beta_cell"],
            place_ids=["blood_site", "pancreas_site", "beta_cell_site"],
            claim_ids=["c_native_release", "c_sc_absorption", "c_oral_absorption", "c_selectivity"],
            assumptions=["An active agonist is available at the selected beta-cell receptor context."],
            boundaries=["Exposure at every organ, tissue penetration, free concentration and receptor occupancy are not calculated.", "A highlighted cell is a selected example, not a list of all sites of action."],
        ),
        links=(
            Link(id="blood_exposure_at_beta_cell", from_id="blood", to_id="beta_cell", relation="provides_exposure_context", label="selected cell exposure", mechanism_id="circulation", claim_ids=["c_native_release", "c_selectivity"], kind="transport"),
        ),
    )


def entry_steps(route: str) -> list[ScenarioStep]:
    """Choose a concrete, inspectable route before joining the common pathway."""

    if route == "endogenous":
        return [
            ScenarioStep(id="native_release_event", label="A native signal is released", description="Nutrient-associated intestinal L-cell release supplies an active native GLP-1 form. Peptide is its composition; hormone is its signaling role.", entity_ids=["gut", "native_glp1"], mechanism_ids=["native_release"], claim_ids=["c_native_release", "c_glp1_identity"]),
            ScenarioStep(id="native_exposure_event", label="Transport and inactivation overlap", description="This teaching path follows peptide into circulation. DPP-4 can also inactivate active peptide during exposure; inactivation does not wait until signaling has finished. No elapsed time or active concentration is calculated.", entity_ids=["native_glp1", "blood", "dpp4", "beta_cell"], mechanism_ids=["circulation", "native_inactivation"], claim_ids=["c_native_release", "c_native_inactivation"]),
        ]
    if route == "subcutaneous":
        return [
            ScenarioStep(id="injection_entry_event", label="Begin in subcutaneous tissue", description="The formulation supplies semaglutide from a subcutaneous site. This is the modified active moiety, not native GLP-1.", entity_ids=["subcutaneous_space", "semaglutide"], mechanism_ids=["injection_absorption"], claim_ids=["c_sc_absorption", "c_semaglutide_identity"]),
            ScenarioStep(id="injection_exposure_event", label="Absorption supplies circulation", description="Absorption takes time and produces systemic exposure. Here it is a qualitative boundary: no dose, peak concentration or exact entry time is predicted.", entity_ids=["semaglutide", "blood", "beta_cell"], mechanism_ids=["injection_absorption", "circulation"], claim_ids=["c_sc_absorption"]),
        ]
    if route == "oral":
        return [
            ScenarioStep(id="oral_formulation_event", label="The formulation changes entry", description="Semaglutide is coformulated with the absorption enhancer SNAC. The formulation and stomach site matter before the shared receptor pathway can be reached.", entity_ids=["oral_semaglutide_snac", "stomach", "semaglutide"], mechanism_ids=["oral_absorption"], claim_ids=["c_oral_absorption"]),
            ScenarioStep(id="oral_exposure_event", label="Gastric uptake supplies circulation", description="Absorption is predominantly gastric for this formulation. The active moiety that reaches circulation is still semaglutide; this does not imply an absorbed amount equal to an injection.", entity_ids=["stomach", "semaglutide", "blood", "beta_cell"], mechanism_ids=["oral_absorption", "circulation"], claim_ids=["c_oral_absorption", "c_semaglutide_identity"]),
        ]
    raise ValueError(f"Unsupported GLP-1 entry route: {route!r}")

