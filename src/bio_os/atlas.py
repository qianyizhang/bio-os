"""A browsable catalog of explanations. A related question never asserts causation."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import Field

from bio_os.schema import (
    Claim,
    Entity,
    Gap,
    Identifier,
    Observation,
    Place,
    PositiveNumber,
    Record,
    Scale,
    Source,
    Text,
    WorldBundle,
)
from bio_os.validation import validate_world

References = Annotated[list[Identifier], Field(min_length=1)]


class Illustration(Record):
    """Reuse one authored view while explaining a different question."""

    investigation: Identifier
    step: Identifier
    via: Identifier


class Comparison(Record):
    """Reported groups or qualitative findings, keyed to the step's evidence."""

    heading: Text
    left_label: Text
    left_value: Text
    right_label: Text
    right_value: Text
    summary: Text


class Step(Record):
    """One authored state. Step order is not a clock."""

    id: Identifier
    label: Text
    detail: Text
    claim_ids: References
    place_id: Identifier | None = None
    scale: Scale | None = None
    time: Text | None = None
    illustration: Illustration | None = None
    comparison: Comparison | None = None


class Connection(Record):
    """A reason to visit another question through a shared participant."""

    target: Identifier
    via: Identifier
    reason: Text
    claim_ids: References
    step: Identifier | None = None


class Film(Record):
    """A reviewed static sibling, selected explicitly from the offline collection."""

    id: Identifier
    title: Text
    file: Annotated[str, Field(pattern=r"^[A-Za-z0-9-]+\.html$")]
    duration: Annotated[int, Field(gt=0)]


class Moment(Record):
    """A local, optional film excerpt. The offset is in playback seconds."""

    film: Identifier
    seconds: Annotated[int, Field(ge=0)]
    label: Text
    entity_id: Identifier
    step: Identifier


class Investigation(Record):
    id: Identifier
    title: Text
    question: Text
    aliases: list[Text]
    subject_id: Identifier
    participant_ids: References
    place_id: Identifier
    scale: Scale
    # Multiple questions can share a presentation. A renderer never owns evidence.
    scene: Identifier
    action: Text
    boundary: Text
    steps: Annotated[list[Step], Field(min_length=1)]
    nearby: Annotated[list[Connection], Field(min_length=1)]
    recall: Text
    answer: Text
    mechanism_ids: list[Identifier] = Field(default_factory=list)
    gap_ids: list[Identifier] = Field(default_factory=list)
    observation_ids: list[Identifier] = Field(default_factory=list)
    moments: list[Moment] = Field(default_factory=list)


class Landmark(Record):
    """A selectable location or object, independent of containment and history."""

    id: Identifier
    surface: Literal["body", "blood", "desk"]
    label: Text
    summary: Text
    entity_id: Identifier
    claim_ids: References
    investigations: References
    sample_value: Text | None = None


class AtlasRecords(Record):
    """Additional records refer to the seed by identity, without copying it."""

    entities: list[Entity]
    places: list[Place]
    sources: list[Source]
    claims: list[Claim]
    gaps: list[Gap]
    observations: list[Observation]
    films: list[Film]
    investigations: Annotated[list[Investigation], Field(min_length=1)]
    landmarks: Annotated[list[Landmark], Field(min_length=1)]


class TransportSample(Record):
    id: Identifier
    filling_ml: PositiveNumber
    ejected_percent: PositiveNumber
    beats_per_min: PositiveNumber
    hemoglobin_g_dl: PositiveNumber
    saturation_percent: PositiveNumber
    stroke_ml: PositiveNumber
    flow_l_min: PositiveNumber
    bound_ml_l: PositiveNumber
    delivery_ml_min: PositiveNumber


class TranslationExample(Record):
    """One internal codon varied in a short, fictional message."""

    codon: Text
    changed_base: Literal[0, 1, 2, 3]
    meaning: Text
    chain: list[Text]
    stop_index: int
    outcome: Literal["reference", "same", "substitution", "early_stop"]


class AtlasBundle(AtlasRecords):
    schema_version: Literal["1"]
    revision: Text
    seed_revision: Text
    transport: Annotated[list[TransportSample], Field(min_length=1)]
    translations: Annotated[list[TranslationExample], Field(min_length=1)]


def validate_atlas(atlas: AtlasBundle, seed: WorldBundle) -> None:
    """Check the combined namespace before either part is written."""
    if atlas.seed_revision != seed.world.revision:
        raise ValueError("Atlas is bound to a different seed revision")
    collections = ("entities", "places", "sources", "claims", "observations", "gaps")
    combined = seed.model_copy(
        update={name: [*getattr(seed, name), *getattr(atlas, name)] for name in collections}
    )
    validate_world(combined)
    index = {name: {item.id for item in getattr(combined, name)} for name in (*collections, "mechanisms")}
    questions = {item.id: item for item in atlas.investigations}
    index["investigations"] = set(questions)
    if len(questions) != len(atlas.investigations):
        raise ValueError("Repeated investigation id")
    if len({mark.id for mark in atlas.landmarks}) != len(atlas.landmarks):
        raise ValueError("Repeated landmark id")
    if {m.surface for m in atlas.landmarks} != {"body", "blood", "desk"}:
        raise ValueError("Each surface needs a starting landmark")
    films = {film.id: film for film in atlas.films}
    if len(films) != len(atlas.films) or len({f.file for f in atlas.films}) != len(films):
        raise ValueError("Repeated film id or filename")
    if len({s.id for s in atlas.transport}) != len(atlas.transport):
        raise ValueError("Repeated transport example id")
    if len({t.codon for t in atlas.translations}) != len(atlas.translations):
        raise ValueError("Repeated translation example")

    def check(owner: str, field: str, ids: list[str]) -> None:
        if len(ids) != len(set(ids)):
            raise ValueError(f"{owner}: repeated {field} reference")
        missing = set(ids) - index[field]
        if missing:
            raise ValueError(f"{owner}: unknown {field} {sorted(missing)}")

    for mark in atlas.landmarks:
        check(mark.id, "entities", [mark.entity_id])
        check(mark.id, "claims", mark.claim_ids)
        check(mark.id, "investigations", mark.investigations)
        if not any(mark.entity_id in questions[key].participant_ids for key in mark.investigations):
            raise ValueError(f"{mark.id}: landmark needs an explanation of its subject")
        if mark.sample_value and mark.surface != "desk":
            raise ValueError(f"{mark.id}: fictional readings belong on the desk")

    for q in atlas.investigations:
        check(q.id, "entities", q.participant_ids)
        if q.subject_id not in q.participant_ids:
            raise ValueError(f"{q.id}: subject must participate")
        check(q.id, "places", [q.place_id])
        check(q.id, "mechanisms", q.mechanism_ids)
        check(q.id, "observations", q.observation_ids)
        check(q.id, "gaps", q.gap_ids)
        if len({step.id for step in q.steps}) != len(q.steps):
            raise ValueError(f"{q.id}: repeated step id")
        for step in q.steps:
            check(f"{q.id}/{step.id}", "claims", step.claim_ids)
            if step.place_id:
                check(q.id, "places", [step.place_id])
            if step.comparison and not any(
                item.id in q.observation_ids and set(item.interpretation_claim_ids).intersection(step.claim_ids)
                for item in combined.observations
            ):
                raise ValueError(f"{q.id}/{step.id}: a reported comparison needs a linked observation")
            ref = step.illustration
            if (q.scene == "reuse") != (ref is not None):
                raise ValueError(f"{q.id}/{step.id}: use one illustration per reused step")
            if ref:
                label = f"{q.id}/{step.id} illustration"
                check(label, "investigations", [ref.investigation])
                source = questions[ref.investigation]
                original = next((s for s in source.steps if s.id == ref.step), None)
                if original is None or original.illustration or source.id == q.id:
                    raise ValueError(f"{label}: reference a concrete source step directly")
                if ref.via not in set(q.participant_ids).intersection(source.participant_ids):
                    raise ValueError(f"{label}: missing shared subject")
                if (step.place_id or q.place_id) != (original.place_id or source.place_id) or (
                    step.scale or q.scale
                ) != (original.scale or source.scale):
                    raise ValueError(f"{label}: incompatible place or scale")
                if not set(original.claim_ids) <= set(step.claim_ids):
                    raise ValueError(f"{label}: retain the claims behind the illustration")
        for moment in q.moments:
            if moment.step not in {s.id for s in q.steps}:
                raise ValueError(f"{q.id}: unknown return step {moment.step}")
            if moment.entity_id not in q.participant_ids:
                raise ValueError(f"{q.id}: film subject must participate")
            if moment.film not in films or moment.seconds >= films[moment.film].duration:
                raise ValueError(f"{q.id}: film offset out of range")
        check(q.id, "investigations", [item.target for item in q.nearby])
        for item in q.nearby:
            other = questions[item.target]
            label = f"{q.id} → {other.id}"
            check(label, "claims", item.claim_ids)
            if other.id == q.id or item.via not in set(q.participant_ids).intersection(other.participant_ids):
                raise ValueError(f"{label}: connection needs a shared participant")
            if item.step and item.step not in {step.id for step in other.steps}:
                raise ValueError(f"{label}: unknown destination step {item.step}")
            related = {claim for side in (q, other) for s in side.steps for claim in s.claim_ids}
            if not set(item.claim_ids).issubset(related):
                raise ValueError(f"{label}: connection evidence belongs on a linked explanation")

    reachable = {key for mark in atlas.landmarks for key in mark.investigations}
    queue = list(reachable)
    while queue:
        for link in questions[queue.pop()].nearby:
            if link.target not in reachable:
                reachable.add(link.target)
                queue.append(link.target)
    if missing := questions.keys() - reachable:
        raise ValueError(f"Investigations with no way in: {sorted(missing)}")
