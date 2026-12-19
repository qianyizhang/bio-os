"""Authoritative data contracts. TypeScript declarations derive from this file.

These records deliberately separate identity, composition, functional roles,
location, evidence, selected mechanisms, scenarios, and runs. An absent record
means that this repository has not represented something; it never means that
the biological thing is absent. Personal discovery state lives in the browser,
not in these scientific records.
"""

from __future__ import annotations

from datetime import date
from enum import Enum
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl, model_validator

Identifier = Annotated[str, Field(pattern=r"^[a-z][a-z0-9_]*$", min_length=1)]
Text = Annotated[str, Field(min_length=1)]
PositiveNumber = Annotated[float, Field(gt=0, allow_inf_nan=False)]


class Record(BaseModel):
    model_config = ConfigDict(extra="forbid", frozen=True)


class Scale(str, Enum):
    BODY = "body"
    ORGAN = "organ"
    CELL = "cell"
    MOLECULE = "molecule"


class Lens(str, Enum):
    PLACE = "place"
    MECHANISM = "mechanism"
    TIME = "time"


class ClaimStatus(str, Enum):
    SUPPORTED = "supported"
    CONTESTED = "contested"
    HYPOTHESIS = "hypothesis"
    OPEN_QUESTION = "open_question"


class MechanismMode(str, Enum):
    QUALITATIVE = "qualitative"
    TOY_NUMERIC = "toy_numeric"
    UNKNOWN = "unknown"


class LinkKind(str, Enum):
    CAUSAL = "causal"
    TRANSPORT = "transport"
    STRUCTURAL = "structural"
    HYPOTHESIS = "hypothesis"


class GapKind(str, Enum):
    UNMODELED = "unmodeled"
    SCIENTIFIC_UNKNOWN = "scientific_unknown"


class Context(Record):
    species: Text
    system: Text
    conditions: list[Text]


class Evidence(Record):
    source_id: Identifier
    locator: Text
    note: Text


class Source(Record):
    id: Identifier
    title: Text
    url: HttpUrl
    kind: Text
    citation: Text
    retrieved: date


class Claim(Record):
    id: Identifier
    statement: Text
    status: ClaimStatus
    evidence: list[Evidence]
    context: Context


class Size(Record):
    """An optional physical size range, independent from organizational scale."""

    min: PositiveNumber
    max: PositiveNumber
    unit: Literal["nm", "um", "µm", "mm", "cm", "m"]
    claim_id: Identifier

    @model_validator(mode="after")
    def ordered_range(self) -> Size:
        if self.min > self.max:
            raise ValueError("size.min must be less than or equal to size.max")
        return self


class Entity(Record):
    """A concept/type in this seed world, not an individual physical molecule."""

    id: Identifier
    label: Text
    kind: Text
    scale: Scale
    description: Text
    composition: list[Text]
    roles: list[Text]
    aliases: list[Text]
    place_ids: list[Identifier]
    claim_ids: list[Identifier]
    external_ids: dict[str, str]
    size: Size | None = None


class Place(Record):
    """A compartment or anatomical location; parenthood means containment."""

    id: Identifier
    label: Text
    parent_id: Identifier | None
    entity_id: Identifier
    description: Text


class Observation(Record):
    id: Identifier
    label: Text
    description: Text
    source_ids: list[Identifier]
    entity_ids: list[Identifier]
    context: Context
    interpretation_claim_ids: list[Identifier]


class QuestionTarget(Record):
    lens: Lens
    scale: Scale
    entity_id: Identifier
    scenario_id: Identifier


class Question(Record):
    id: Identifier
    text: Text
    answer: Text
    kind: Literal["explore", "compare", "extend"]
    target: QuestionTarget
    claim_ids: list[Identifier]
    gap_ids: list[Identifier]


class Gap(Record):
    id: Identifier
    title: Text
    description: Text
    kind: GapKind
    entity_ids: list[Identifier]
    claim_ids: list[Identifier]
    next_step: Text


class LessonStep(Record):
    title: Text
    body: Text
    entity_ids: list[Identifier]
    claim_ids: list[Identifier]
    question_id: Identifier


class Lesson(Record):
    id: Identifier
    title: Text
    summary: Text
    steps: list[LessonStep]


class Mechanism(Record):
    """The public description of an explicitly authored mechanism module.

    Inputs and outputs name represented participating concepts. Outputs may be
    empty when products lie outside the stated boundary; this is not a claim
    that no biological products exist. State changes and their assumptions live
    in the materialized Python module.
    A mode of 'unknown' cannot carry executable causal or transport links.
    """

    id: Identifier
    label: Text
    description: Text
    mode: MechanismMode
    input_ids: list[Identifier]
    output_ids: list[Identifier]
    place_ids: list[Identifier]
    claim_ids: list[Identifier]
    assumptions: list[Text]
    boundaries: list[Text]


class Link(Record):
    """A selected diagram relationship, with provenance at the edge itself."""

    id: Identifier
    from_id: Identifier
    to_id: Identifier
    relation: Text
    label: Text
    mechanism_id: Identifier
    claim_ids: list[Identifier]
    kind: LinkKind


class ScenarioStep(Record):
    """An ordered explanation event. Its index is not elapsed biological time."""

    id: Identifier
    label: Text
    description: Text
    entity_ids: list[Identifier]
    mechanism_ids: list[Identifier]
    claim_ids: list[Identifier]


class PersistencePoint(Record):
    day: Annotated[float, Field(ge=0, allow_inf_nan=False)]
    fraction: Annotated[float, Field(ge=0, le=1, allow_inf_nan=False)]


class Persistence(Record):
    """A normalized, bounded, precomputed one-pool elimination illustration.

    This is not a measured concentration series. The named model must be
    evaluated in Python; the web app only selects its precomputed points.
    """

    model_id: Identifier
    label: Text
    kind: Literal["toy_numeric"]
    description: Text
    quantity: Text
    unit: Literal["fraction"]
    time_unit: Literal["day"]
    half_life_days: PositiveNumber
    claim_ids: list[Identifier]
    assumptions: list[Text]
    boundaries: list[Text]
    points: Annotated[list[PersistencePoint], Field(min_length=2)]

    @model_validator(mode="after")
    def ordered_points(self) -> Persistence:
        days = [point.day for point in self.points]
        if any(left >= right for left, right in zip(days, days[1:])):
            raise ValueError("persistence point days must increase strictly")
        return self


class Scenario(Record):
    id: Identifier
    label: Text
    summary: Text
    route: Literal["endogenous", "subcutaneous", "oral"]
    agent_id: Identifier
    formulation: Text
    claim_ids: list[Identifier]
    mechanism_ids: list[Identifier]
    assumptions: list[Text]
    steps: Annotated[list[ScenarioStep], Field(min_length=1)]
    persistence: Persistence | None


class WorldMetadata(Record):
    id: Identifier
    title: Text
    subtitle: Text
    description: Text
    revision: Text
    entry_entity_id: Identifier
    default_scenario_id: Identifier
    supports: Annotated[list[Text], Field(min_length=1)]
    excludes: Annotated[list[Text], Field(min_length=1)]


class KnowledgeRecords(Record):
    entities: list[Entity]
    places: list[Place]
    sources: list[Source]
    claims: list[Claim]
    observations: list[Observation]
    questions: list[Question]
    gaps: list[Gap]
    lessons: list[Lesson]


class SignalCase(Record):
    """A compiled qualitative beta-cell example, separate from the administration route."""

    id: Identifier
    exposure: Literal["available", "unspecified"]
    receptor: Literal["available", "unspecified"]
    glucose: Literal["elevated", "unspecified"]
    receptor_supported: bool
    camp_supported: bool
    secretion: Literal["potentiation_supported", "not_predicted"]
    descriptions: dict[str, Text]


class WorldBundle(KnowledgeRecords):
    schema_version: Literal["1"]
    world: WorldMetadata
    mechanisms: list[Mechanism]
    links: list[Link]
    scenarios: list[Scenario]
    signal_cases: list[SignalCase] = Field(default_factory=list)

