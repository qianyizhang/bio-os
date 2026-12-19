"""Concrete teaching examples used across the atlas views."""

from bio_os.atlas import AtlasBundle, AtlasRecords
from bio_os.schema import WorldBundle

from .examples import oxygen_samples, translation_examples


def create_atlas(records: AtlasRecords, seed: WorldBundle) -> AtlasBundle:
    return AtlasBundle(
        schema_version="1",
        revision="unbuilt",
        seed_revision=seed.world.revision,
        **records.model_dump(),
        transport=oxygen_samples(),
        translations=translation_examples(),
    )
