"""Small mathematical primitives, with explicit domains and no biological defaults."""

from __future__ import annotations

import math
from dataclasses import dataclass

from bio_os.schema import PersistencePoint


@dataclass(frozen=True)
class EliminationTail:
    """A first-order normalized tail after entry into one well-mixed pool.

    f(t) = exp(-ln(2) t / half_life_days). No dose, absorption, receptor
    occupancy, repeated administration, or clinical effect is represented.
    The selected horizon is a model boundary, not a statement that the
    substance disappears there.
    """

    half_life_days: float
    horizon_days: float

    def __post_init__(self) -> None:
        for field, value in (
            ("half_life_days", self.half_life_days),
            ("horizon_days", self.horizon_days),
        ):
            if not math.isfinite(value) or value <= 0:
                raise ValueError(f"{field} must be finite and positive")

    def remaining_fraction(self, day: float) -> float:
        if not math.isfinite(day) or not 0 <= day <= self.horizon_days:
            raise ValueError(f"day must be inside this model's domain [0, {self.horizon_days}]")
        return math.exp(-math.log(2) * day / self.half_life_days)

    def sample(self, step_days: float) -> list[PersistencePoint]:
        if not math.isfinite(step_days) or step_days <= 0:
            raise ValueError("step_days must be finite and positive")
        count = self.horizon_days / step_days
        if not math.isclose(count, round(count), rel_tol=0, abs_tol=1e-10):
            raise ValueError("step_days must divide horizon_days exactly")
        if count > 100_000:
            raise ValueError("This explanatory sampler is limited to 100,001 points")
        return [
            PersistencePoint(day=index * step_days, fraction=self.remaining_fraction(index * step_days))
            for index in range(round(count) + 1)
        ]
