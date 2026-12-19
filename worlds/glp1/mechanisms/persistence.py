"""A named, bounded toy model used by both semaglutide route scenarios."""

from bio_os.numerics import EliminationTail
from bio_os.schema import Persistence


def semaglutide_persistence() -> Persistence:
    # Parameter provenance: c_half_life -> current product information §12.3.
    # The simplifying assumptions below are our modeling choices, not findings.
    tail = EliminationTail(half_life_days=7.0, horizon_days=28.0)
    return Persistence(
        model_id="one_pool_elimination_v1",
        label="A normalized post-entry elimination tail",
        kind="toy_numeric",
        description="A single hypothetical systemic pool begins at 1 and decays with a seven-day half-life. Day zero is after systemic entry, not the time of swallowing or injection.",
        quantity="Normalized amount remaining in one hypothetical systemic pool",
        unit="fraction",
        time_unit="day",
        half_life_days=tail.half_life_days,
        claim_ids=["c_half_life"],
        assumptions=["One well-mixed pool with first-order elimination.", "The approximate one-week half-life is represented as exactly seven days for illustration.", "Initial systemic amount is normalized to 1; no administered dose or bioavailability is specified."],
        boundaries=["Domain: post-entry day 0 through day 28.", "Absorption, repeated dosing, accumulation, interindividual variability and active receptor occupancy are excluded.", "A remaining fraction is not a fraction of clinical effect. No insulin, glucose, appetite or weight outcome is calculated.", "Shared tails do not imply equal absorbed amounts or interchangeable formulations."],
        points=tail.sample(step_days=0.25),
    )

