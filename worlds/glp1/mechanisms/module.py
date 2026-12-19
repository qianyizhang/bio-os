"""An authoring unit: a mechanism description and its explicit diagram edges."""

from dataclasses import dataclass

from bio_os.schema import Link, Mechanism


@dataclass(frozen=True)
class MechanismModule:
    mechanism: Mechanism
    links: tuple[Link, ...] = ()

