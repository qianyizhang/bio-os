"""Boundaries between scientific records, views, local examples and seed revisions."""

from __future__ import annotations

import json
import shutil
import tempfile
import unittest
from pathlib import Path

from pydantic import ValidationError

from bio_os.atlas import AtlasBundle, validate_atlas
from bio_os.compiler import (
    CompilationError,
    build_artifacts,
    compile_world,
    write_artifacts,
)

ROOT = Path(__file__).resolve().parents[1]


class AtlasTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        result = compile_world(ROOT)
        cls.seed = result.bundle
        cls.atlas = result.atlas
        assert cls.atlas is not None

    def setUp(self):
        self.raw = self.atlas.model_dump(mode="json")
        self.questions = {q["id"]: q for q in self.raw["investigations"]}

    def check(self, reason):
        with self.assertRaisesRegex(ValueError, reason):
            validate_atlas(AtlasBundle.model_validate(self.raw), self.seed)

    def test_new_question_changes_the_atlas_revision_independently(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for folder in ("knowledge", "worlds", "src"):
                shutil.copytree(ROOT / folder, root / folder, ignore=shutil.ignore_patterns("__pycache__"))
            shutil.copy2(ROOT / "pyproject.toml", root)
            first = compile_world(root)
            self.assertEqual(self.atlas, first.atlas)
            write_artifacts(build_artifacts(root, first))
            file = root / "knowledge/atlas/investigations.yaml"
            file.write_text(file.read_text().replace("Kidney to marrow", "A signal from the kidney"))
            second = compile_world(root)
            self.assertEqual(self.seed.world.revision, second.bundle.world.revision)
            self.assertNotEqual(self.atlas.revision, second.atlas.revision)
            changes = write_artifacts(build_artifacts(root, second), check=True)
            self.assertEqual({p.name for p in changes}, {"atlas.json", "build-report.json"})
            file.write_text(file.read_text().replace("via: kidney", "via: typo_kidney"))
            with self.assertRaises(CompilationError):
                compile_world(root)
            self.assertEqual(write_artifacts(build_artifacts(root, first), check=True), [])

    def test_a_different_seed_cannot_be_composed_silently(self):
        self.raw["seed_revision"] = "elsewhere"
        self.check("different seed")

    def test_study_numbers_require_a_relevant_observation(self):
        self.questions["kidney_outcome"]["observation_ids"] = ["o_donation"]
        self.check("linked observation")

    def test_fictional_readings_have_no_place_in_organ_views(self):
        organ = next(mark for mark in self.raw["landmarks"] if mark["surface"] == "body")
        organ["sample_value"] = "123"
        self.check("fictional readings")

    def test_shadowing_an_existing_entity_is_rejected(self):
        self.raw["entities"][0]["id"] = "semaglutide"
        self.check("semaglutide")

    def test_connection_requires_a_shared_participant(self):
        self.questions["a1c"]["nearby"][0]["via"] = "glp1r"
        self.check("shared participant")

    def test_a_real_but_irrelevant_claim_cannot_justify_a_connection(self):
        self.questions["a1c"]["nearby"][0]["claim_ids"] = ["c_portal"]
        self.check("evidence belongs")

    def test_dangling_destination_and_unknown_step_claim_fail(self):
        link = self.questions["globin"]["nearby"][0]
        link["step"] = "missing"
        self.check("unknown destination")
        link["step"] = None
        self.questions["division"]["steps"][0]["claim_ids"] = ["c_missing"]
        self.check("unknown claims")

    def test_reused_plate_cannot_change_its_scale_or_drop_evidence(self):
        source = self.questions["readings"]["steps"][1]
        source["scale"] = "body"
        self.check("incompatible place or scale")
        source["scale"] = "molecule"
        source["claim_ids"] = ["c_saturation"]
        self.check("retain the claims")

    def test_recursive_view_reuse_and_unrelated_subjects_fail(self):
        source = self.questions["readings"]["steps"][1]["illustration"]
        source["via"] = "pancreas"
        self.check("missing shared subject")
        source.update(investigation="readings", step="occupied")
        self.check("concrete source step")

    def test_film_offsets_and_files_have_a_closed_boundary(self):
        moment = self.questions["globin"]["moments"][0]
        moment["seconds"] = next(f.duration for f in self.atlas.films if f.id == moment["film"])
        self.check("offset")
        self.raw["films"][0]["file"] = "../private.html"
        with self.assertRaises(ValidationError):
            AtlasBundle.model_validate(self.raw)

    def test_film_detour_names_an_existing_step(self):
        self.questions["globin"]["moments"][0]["step"] = "removed"
        self.check("unknown return step")

    def test_an_investigation_must_have_a_way_in(self):
        for mark in self.raw["landmarks"]:
            if "readings" in mark["investigations"]:
                mark["investigations"].remove("readings")
        self.check("no way in")

    def test_scientific_unknown_and_unmodeled_remain_distinct(self):
        gaps = {gap.id: gap.kind.value for gap in self.atlas.gaps}
        self.assertEqual(gaps["g_rat_emesis"], "scientific_unknown")
        self.assertEqual(gaps["g_affinity"], "unmodeled")

    def test_fixed_saturation_preserves_neither_content_nor_delivery(self):
        samples = {
            (s.filling_ml, s.ejected_percent, s.beats_per_min, s.hemoglobin_g_dl, s.saturation_percent): s
            for s in self.atlas.transport
        }
        self.assertEqual(len(samples), 32)
        high = samples[100, 60, 60, 15, 100]
        low = samples[100, 60, 60, 10, 100]
        faster = samples[100, 60, 90, 10, 100]
        self.assertAlmostEqual(high.flow_l_min, 3.6)
        self.assertAlmostEqual(high.bound_ml_l, 201)
        self.assertLess(low.delivery_ml_min, high.delivery_ml_min)
        self.assertEqual(faster.delivery_ml_min, high.delivery_ml_min)
        for s in samples.values():
            self.assertLessEqual(s.stroke_ml, s.filling_ml)
            self.assertAlmostEqual(s.delivery_ml_min, s.bound_ml_l * s.flow_l_min, places=2)

    def test_toy_message_has_one_reference_and_nine_single_changes(self):
        variants = {v.codon: v for v in self.atlas.translations}
        baseline = variants["UAU"]
        self.assertEqual(len(variants), 10)
        self.assertEqual(variants["UAC"].chain, baseline.chain)
        self.assertEqual(variants["UUU"].chain, ["Met", "Ala", "Phe", "Gly"])
        for codon, v in variants.items():
            edits = [i + 1 for i, (old, new) in enumerate(zip("UAU", codon, strict=True)) if old != new]
            self.assertEqual(edits, [] if v == baseline else [v.changed_base])
            self.assertEqual(v.stop_index, len(v.chain))
            if codon in ("UAA", "UAG"):
                self.assertEqual(v.chain, ["Met", "Ala"])
                self.assertEqual(v.outcome, "early_stop")

    def test_prepared_contact_and_ribosome_match_their_rulers(self):
        geometry = json.loads((ROOT / "web/public/anatomy/structures.json").read_text())
        atoms = {(residue, name): (x, y) for name, residue, x, y in geometry["contact"]}
        self.assertEqual(atoms[147, "FE"], (0, 0))
        self.assertAlmostEqual(abs(atoms[148, "O1"][1]), geometry["distance"], delta=0.01)
        self.assertAlmostEqual(geometry["distance"], 1.78)
        self.assertEqual(len(geometry["metals"]), 4)
        xs = [p[0] for p in geometry["subunits"][0]]
        self.assertAlmostEqual(max(xs) - min(xs), 28, delta=0.5)
