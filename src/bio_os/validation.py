"""Cross-record and model-boundary validation, after Pydantic field validation.

These checks prevent broken references, unsupported certainty, malformed
trajectories and contradictory software contracts. They cannot establish that
a biological statement is true or that evidence transfers between contexts.
Those remain explicit review duties in AGENTS.md.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable

from bio_os.schema import (
    ClaimStatus,
    GapKind,
    LinkKind,
    MechanismMode,
    WorldBundle,
)


@dataclass(frozen=True)
class ValidationIssue:
    code: str
    path: str
    message: str

    def __str__(self) -> str:
        return f"{self.path}: {self.message} [{self.code}]"


class WorldValidationError(ValueError):
    def __init__(self, issues: list[ValidationIssue]):
        self.issues = issues
        super().__init__("World validation failed:\n" + "\n".join(f"- {issue}" for issue in issues))


CHECKS = [
    "Unique identities within each record collection",
    "Every typed reference resolves",
    "Anatomical containment is acyclic",
    "Supported claims have source evidence and a locator",
    "Causal diagram links use supported claims and declared participants",
    "Unknown mechanisms cannot carry executable causal or transport links",
    "Scenario steps refer only to the scenario's selected mechanisms",
    "Numerical samples have finite values, explicit units and bounded normalized fractions",
    "Scientific unknowns carry a qualified open or contested claim",
    "Personal exploration state is excluded from the world schema",
]


def validate_world(bundle: WorldBundle) -> None:
    issues: list[ValidationIssue] = []

    def problem(code: str, path: str, message: str) -> None:
        issues.append(ValidationIssue(code=code, path=path, message=message))

    indexes: dict[str, dict] = {}
    for field in (
        "entities", "places", "sources", "claims", "observations", "questions",
        "gaps", "lessons", "mechanisms", "links", "scenarios",
    ):
        indexes[field] = {}
        for position, item in enumerate(getattr(bundle, field)):
            if item.id in indexes[field]:
                problem("duplicate_id", f"{field}[{position}].id", f"Duplicate id {item.id!r}")
            indexes[field][item.id] = item

    def ref(value: str, collection: str, path: str) -> None:
        if value not in indexes[collection]:
            problem("unresolved_reference", path, f"Unknown {collection} id {value!r}")

    def refs(values: Iterable[str], collection: str, path: str) -> None:
        seen: set[str] = set()
        for position, value in enumerate(values):
            ref(value, collection, f"{path}[{position}]")
            if value in seen:
                problem("duplicate_reference", path, f"Reference {value!r} occurs more than once")
            seen.add(value)

    def has_supported_claim(values: Iterable[str]) -> bool:
        return any(
            claim_id in indexes["claims"]
            and indexes["claims"][claim_id].status == ClaimStatus.SUPPORTED
            for claim_id in values
        )

    ref(bundle.world.entry_entity_id, "entities", "world.entry_entity_id")
    ref(bundle.world.default_scenario_id, "scenarios", "world.default_scenario_id")
    if not bundle.entities:
        problem("empty_world", "entities", "A world requires at least one entity")
    if not bundle.scenarios:
        problem("empty_world", "scenarios", "A world requires at least one scenario")

    for entity in bundle.entities:
        base = f"entities.{entity.id}"
        refs(entity.place_ids, "places", f"{base}.place_ids")
        refs(entity.claim_ids, "claims", f"{base}.claim_ids")
        if entity.size:
            ref(entity.size.claim_id, "claims", f"{base}.size.claim_id")

    for place in bundle.places:
        base = f"places.{place.id}"
        ref(place.entity_id, "entities", f"{base}.entity_id")
        if place.parent_id is not None:
            ref(place.parent_id, "places", f"{base}.parent_id")
        trail: set[str] = set()
        cursor = place.id
        while cursor in indexes["places"]:
            if cursor in trail:
                problem("containment_cycle", f"{base}.parent_id", f"Containment cycle reaches {cursor!r}")
                break
            trail.add(cursor)
            parent = indexes["places"][cursor].parent_id
            if parent is None:
                break
            cursor = parent

    for claim in bundle.claims:
        if claim.status in {ClaimStatus.SUPPORTED, ClaimStatus.CONTESTED} and not claim.evidence:
            problem("missing_evidence", f"claims.{claim.id}.evidence", "Supported or contested claims require evidence")
        for position, evidence in enumerate(claim.evidence):
            ref(evidence.source_id, "sources", f"claims.{claim.id}.evidence[{position}].source_id")

    for observation in bundle.observations:
        base = f"observations.{observation.id}"
        refs(observation.source_ids, "sources", f"{base}.source_ids")
        refs(observation.entity_ids, "entities", f"{base}.entity_ids")
        refs(observation.interpretation_claim_ids, "claims", f"{base}.interpretation_claim_ids")
        if not observation.source_ids:
            problem("missing_evidence", f"{base}.source_ids", "An observation requires a source")

    for mechanism in bundle.mechanisms:
        base = f"mechanisms.{mechanism.id}"
        refs(mechanism.input_ids, "entities", f"{base}.input_ids")
        refs(mechanism.output_ids, "entities", f"{base}.output_ids")
        refs(mechanism.place_ids, "places", f"{base}.place_ids")
        refs(mechanism.claim_ids, "claims", f"{base}.claim_ids")
        if not mechanism.boundaries:
            problem("missing_boundary", f"{base}.boundaries", "Every mechanism must state what it does not represent")
        if mechanism.mode != MechanismMode.UNKNOWN:
            if not mechanism.input_ids:
                problem("missing_participant", base, "Materialized mechanisms require represented inputs")
            if not has_supported_claim(mechanism.claim_ids):
                problem("unsupported_mechanism", f"{base}.claim_ids", "A materialized mechanism requires a supported claim")

    for link in bundle.links:
        base = f"links.{link.id}"
        ref(link.from_id, "entities", f"{base}.from_id")
        ref(link.to_id, "entities", f"{base}.to_id")
        ref(link.mechanism_id, "mechanisms", f"{base}.mechanism_id")
        refs(link.claim_ids, "claims", f"{base}.claim_ids")
        mechanism = indexes["mechanisms"].get(link.mechanism_id)
        if mechanism:
            participants = set(mechanism.input_ids + mechanism.output_ids)
            for field, value in (("from_id", link.from_id), ("to_id", link.to_id)):
                if value not in participants:
                    problem("undeclared_participant", f"{base}.{field}", f"{value!r} is not a participant in {mechanism.id!r}")
            if not set(link.claim_ids).issubset(mechanism.claim_ids):
                problem("undeclared_provenance", f"{base}.claim_ids", "Link claims must be declared by its mechanism")
        if link.kind in {LinkKind.CAUSAL, LinkKind.TRANSPORT}:
            if not has_supported_claim(link.claim_ids):
                problem("unsupported_causal_link", f"{base}.claim_ids", "A causal or transport link requires a supported claim")
            if mechanism and mechanism.mode == MechanismMode.UNKNOWN:
                problem("unknown_causal_link", base, "An unknown mechanism cannot carry a causal or transport link")

    if bundle.signal_cases:
        inputs = {(c.exposure, c.receptor, c.glucose) for c in bundle.signal_cases}
        if len(inputs) != 8 or len(bundle.signal_cases) != 8 or len({c.id for c in bundle.signal_cases}) != 8:
            problem("signal_cases", "signal_cases", "Each combination of three assumptions needs one unique case")

    for scenario in bundle.scenarios:
        base = f"scenarios.{scenario.id}"
        ref(scenario.agent_id, "entities", f"{base}.agent_id")
        refs(scenario.claim_ids, "claims", f"{base}.claim_ids")
        refs(scenario.mechanism_ids, "mechanisms", f"{base}.mechanism_ids")
        step_ids: set[str] = set()
        for position, step in enumerate(scenario.steps):
            step_base = f"{base}.steps[{position}]"
            if step.id in step_ids:
                problem("duplicate_id", f"{step_base}.id", f"Duplicate step id {step.id!r} within the scenario")
            step_ids.add(step.id)
            refs(step.entity_ids, "entities", f"{step_base}.entity_ids")
            refs(step.mechanism_ids, "mechanisms", f"{step_base}.mechanism_ids")
            refs(step.claim_ids, "claims", f"{step_base}.claim_ids")
            if not set(step.mechanism_ids).issubset(scenario.mechanism_ids):
                problem("inactive_mechanism", f"{step_base}.mechanism_ids", "A step refers to a mechanism not selected by this scenario")
        for case in bundle.signal_cases:
            if len(case.descriptions) != 3 or not set(case.descriptions).issubset(step_ids):
                problem("signal_steps", base, "Signal case descriptions must match three scenario steps")
        tail = scenario.persistence
        if tail:
            tail_base = f"{base}.persistence"
            refs(tail.claim_ids, "claims", f"{tail_base}.claim_ids")
            if not has_supported_claim(tail.claim_ids):
                problem("missing_parameter_evidence", f"{tail_base}.claim_ids", "A numerical illustration requires evidence for its parameter")
            if not tail.assumptions or not tail.boundaries:
                problem("missing_boundary", tail_base, "A numerical illustration must state assumptions and limits")
            if tail.points[0].day != 0 or tail.points[0].fraction != 1:
                problem("invalid_normalization", f"{tail_base}.points[0]", "The tail must begin at post-entry day 0, fraction 1")
            if any(a.fraction < b.fraction for a, b in zip(tail.points, tail.points[1:])):
                problem("nonmonotonic_elimination", f"{tail_base}.points", "A one-pool elimination tail cannot increase")

    for gap in bundle.gaps:
        base = f"gaps.{gap.id}"
        refs(gap.entity_ids, "entities", f"{base}.entity_ids")
        refs(gap.claim_ids, "claims", f"{base}.claim_ids")
        if gap.kind == GapKind.SCIENTIFIC_UNKNOWN:
            qualified = any(
                claim_id in indexes["claims"]
                and indexes["claims"][claim_id].status in {ClaimStatus.OPEN_QUESTION, ClaimStatus.CONTESTED}
                and bool(indexes["claims"][claim_id].evidence)
                for claim_id in gap.claim_ids
            )
            if not qualified:
                problem("unqualified_unknown", f"{base}.claim_ids", "Scientific unknowns require a cited open or contested claim with scope")

    for question in bundle.questions:
        base = f"questions.{question.id}"
        ref(question.target.entity_id, "entities", f"{base}.target.entity_id")
        ref(question.target.scenario_id, "scenarios", f"{base}.target.scenario_id")
        refs(question.claim_ids, "claims", f"{base}.claim_ids")
        refs(question.gap_ids, "gaps", f"{base}.gap_ids")
    for lesson in bundle.lessons:
        if not lesson.steps:
            problem("empty_lesson", f"lessons.{lesson.id}.steps", "An entry path requires at least one step")
        for position, step in enumerate(lesson.steps):
            base = f"lessons.{lesson.id}.steps[{position}]"
            refs(step.entity_ids, "entities", f"{base}.entity_ids")
            refs(step.claim_ids, "claims", f"{base}.claim_ids")
            ref(step.question_id, "questions", f"{base}.question_id")

    if issues:
        raise WorldValidationError(issues)

