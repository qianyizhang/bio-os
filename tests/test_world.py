"""Regression gates for epistemic boundaries, composition and reproducibility.

Run with `uv run python -m unittest discover -s tests -v`.
These tests protect claims the software must not silently strengthen. They are
not a substitute for reviewing the underlying science or an efficacy test.
"""

from __future__ import annotations

import contextlib
import copy
import importlib
import io
import json
import math
import shutil
import tempfile
import unittest
from dataclasses import replace
from pathlib import Path

from pydantic import ValidationError

from bio_os.__main__ import main
from bio_os.compiler import (
    CompilationError,
    UniqueKeySafeLoader,
    available_worlds,
    build_artifacts,
    compile_world,
    input_digests,
    load_materializer,
    read_knowledge,
    write_artifacts,
)
from bio_os.numerics import EliminationTail
from bio_os.schema import WorldBundle
from bio_os.typegen import UnsupportedSchema, declarations
from bio_os.validation import WorldValidationError, validate_world

import yaml

ROOT = Path(__file__).resolve().parents[1]


def cloned_repository(destination: Path) -> Path:
    """Minimal source-only clone; tests never modify the actual knowledge base."""
    for directory in ("knowledge", "worlds", "src"):
        shutil.copytree(
            ROOT / directory,
            destination / directory,
            ignore=shutil.ignore_patterns("__pycache__", "*.pyc"),
        )
    shutil.copy2(ROOT / "pyproject.toml", destination / "pyproject.toml")
    return destination


class SemanticBoundaryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.compilation = compile_world(ROOT)
        cls.raw = cls.compilation.bundle.model_dump(mode="json")

    def assert_issue(self, raw: dict, code: str) -> None:
        bundle = WorldBundle.model_validate(raw)
        with self.assertRaises(WorldValidationError) as result:
            validate_world(bundle)
        self.assertIn(code, {issue.code for issue in result.exception.issues})

    def test_seed_world_has_resolved_claim_level_provenance(self) -> None:
        validate_world(self.compilation.bundle)
        self.assertGreater(len(self.compilation.bundle.links), 0)
        self.assertTrue(all(link.claim_ids for link in self.compilation.bundle.links))

    def test_partial_or_mislinked_experiment_is_rejected(self) -> None:
        raw = copy.deepcopy(self.raw)
        raw["signal_cases"].pop()
        self.assert_issue(raw, "signal_cases")
        raw = copy.deepcopy(self.raw)
        descriptions = raw["signal_cases"][0]["descriptions"]
        descriptions["unknown_event"] = descriptions.pop("camp_event")
        self.assert_issue(raw, "signal_steps")

    def test_dangling_source_reference_is_rejected(self) -> None:
        raw = copy.deepcopy(self.raw)
        raw["claims"][0]["evidence"][0]["source_id"] = "source_that_does_not_exist"
        self.assert_issue(raw, "unresolved_reference")

    def test_supported_status_requires_evidence(self) -> None:
        raw = copy.deepcopy(self.raw)
        raw["claims"][0]["evidence"] = []
        self.assert_issue(raw, "missing_evidence")

    def test_context_cannot_be_omitted_from_a_claim(self) -> None:
        raw = copy.deepcopy(self.raw)
        del raw["claims"][0]["context"]["species"]
        with self.assertRaises(ValidationError):
            WorldBundle.model_validate(raw)

    def test_hypothesis_cannot_silently_become_a_causal_arrow(self) -> None:
        raw = copy.deepcopy(self.raw)
        claim = next(item for item in raw["claims"] if item["id"] == "c_receptor_signaling")
        claim["status"] = "hypothesis"
        self.assert_issue(raw, "unsupported_causal_link")

    def test_unknown_module_cannot_acquire_executable_causal_wiring(self) -> None:
        raw = copy.deepcopy(self.raw)
        raw["links"].append({
            "id": "invented_brain_effect",
            "from_id": "brain",
            "to_id": "human",
            "relation": "causes",
            "label": "An unjustified route from an outcome observation",
            "mechanism_id": "indirect_effects",
            "claim_ids": ["c_appetite_observation"],
            "kind": "causal",
        })
        self.assert_issue(raw, "unknown_causal_link")

    def test_unknown_science_needs_a_cited_scoped_question(self) -> None:
        raw = copy.deepcopy(self.raw)
        gap = next(item for item in raw["gaps"] if item["kind"] == "scientific_unknown")
        gap["claim_ids"] = ["c_receptor_signaling"]
        self.assert_issue(raw, "unqualified_unknown")
        raw = copy.deepcopy(self.raw)
        gap = next(item for item in raw["gaps"] if item["kind"] == "scientific_unknown")
        for claim in raw["claims"]:
            if claim["id"] in gap["claim_ids"]:
                claim["evidence"] = []
        self.assert_issue(raw, "unqualified_unknown")

    def test_anatomical_containment_cycle_is_rejected(self) -> None:
        raw = copy.deepcopy(self.raw)
        body = next(item for item in raw["places"] if item["id"] == "body")
        body["parent_id"] = "beta_cell_site"
        self.assert_issue(raw, "containment_cycle")

    def test_duplicate_identity_is_rejected(self) -> None:
        raw = copy.deepcopy(self.raw)
        raw["entities"].append(copy.deepcopy(raw["entities"][0]))
        self.assert_issue(raw, "duplicate_id")

    def test_scenario_cannot_run_an_unselected_mechanism(self) -> None:
        raw = copy.deepcopy(self.raw)
        raw["scenarios"][0]["steps"][0]["mechanism_ids"] = ["oral_absorption"]
        self.assert_issue(raw, "inactive_mechanism")

    def test_elapsed_days_cannot_be_inserted_into_qualitative_steps(self) -> None:
        raw = copy.deepcopy(self.raw)
        raw["scenarios"][0]["steps"][0]["elapsed_days"] = 10
        with self.assertRaises(ValidationError):
            WorldBundle.model_validate(raw)

    def test_personal_exploration_cannot_be_mixed_into_scientific_state(self) -> None:
        raw = copy.deepcopy(self.raw)
        raw["entities"][0]["discovered"] = True
        with self.assertRaises(ValidationError):
            WorldBundle.model_validate(raw)

    def test_units_are_not_interchangeable_between_amount_and_effect(self) -> None:
        raw = copy.deepcopy(self.raw)
        scenario = next(item for item in raw["scenarios"] if item["id"] == "injection")
        scenario["persistence"]["unit"] = "percent_clinical_effect"
        with self.assertRaises(ValidationError):
            WorldBundle.model_validate(raw)


class MechanismBehaviorTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        materializer = load_materializer(ROOT, "glp1")
        package = materializer.__module__.rsplit(".", 1)[0]
        cls.signal = importlib.import_module(package + ".mechanisms.signaling")

    def test_compiled_signal_cases_match_the_mechanism(self):
        cases = self.signal.signal_cases()
        self.assertEqual(len({case.id for case in cases}), 8)
        self.assertEqual(len({(c.exposure, c.receptor, c.glucose) for c in cases}), 8)
        for case in cases:
            state = self.run_path(
                glucose=self.signal.GlucoseContext(case.glucose),
                ligand_exposure=self.signal.Availability(case.exposure),
                receptor_availability=self.signal.Availability(case.receptor),
            )
            self.assertEqual(case.receptor_supported, state.active_receptor_branch)
            self.assertEqual(case.camp_supported, state.camp_branch_engaged)
            self.assertEqual(case.secretion, state.secretion.value)

    def run_path(self, **overrides):
        module = self.signal
        context = {
            "glucose": module.GlucoseContext.ELEVATED,
            "ligand_exposure": module.Availability.AVAILABLE,
            "receptor_availability": module.Availability.AVAILABLE,
            **overrides,
        }
        state = module.SignalState(**context)
        state = module.activate_receptor_branch(state)
        state = module.engage_camp_branch(state)
        return module.interpret_secretion(state)

    def test_known_context_supports_potentiation_without_a_numeric_output(self) -> None:
        state = self.run_path()
        self.assertEqual(state.secretion, self.signal.SecretionInterpretation.POTENTIATION_SUPPORTED)
        self.assertFalse(hasattr(state, "insulin_amount"))

    def test_unspecified_context_remains_not_predicted(self) -> None:
        module = self.signal
        for override in (
            {"glucose": module.GlucoseContext.UNSPECIFIED},
            {"ligand_exposure": module.Availability.UNSPECIFIED},
            {"receptor_availability": module.Availability.UNSPECIFIED},
        ):
            with self.subTest(override=override):
                state = self.run_path(**override)
                self.assertEqual(state.secretion, module.SecretionInterpretation.NOT_PREDICTED)

    def test_upstream_context_change_invalidates_old_downstream_output(self) -> None:
        module = self.signal
        state = self.run_path()
        state = replace(state, ligand_exposure=module.Availability.UNSPECIFIED)
        state = module.activate_receptor_branch(state)
        self.assertFalse(state.camp_branch_engaged)
        self.assertEqual(state.secretion, module.SecretionInterpretation.NOT_PREDICTED)

    def test_camp_branch_cannot_start_without_receptor_context(self) -> None:
        module = self.signal
        state = module.SignalState(glucose=module.GlucoseContext.ELEVATED)
        state = module.engage_camp_branch(state)
        state = module.interpret_secretion(state)
        self.assertFalse(state.camp_branch_engaged)
        self.assertEqual(state.secretion, module.SecretionInterpretation.NOT_PREDICTED)

    def test_unknown_agonist_does_not_automatically_fit_existing_pathway(self) -> None:
        with self.assertRaises(ValueError):
            self.signal.signaling_steps("some_new_drug")


class PersistenceAndCompositionTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.bundle = compile_world(ROOT).bundle
        cls.scenarios = {scenario.id: scenario for scenario in cls.bundle.scenarios}

    def test_formulations_share_active_moiety_and_downstream_modules(self) -> None:
        native, injection, oral = (self.scenarios[key] for key in ("native", "injection", "oral"))
        self.assertEqual(injection.agent_id, oral.agent_id)
        self.assertNotEqual(native.agent_id, injection.agent_id)
        for mechanism in ("receptor_activation", "camp_signaling", "insulin_amplification"):
            self.assertIn(mechanism, injection.mechanism_ids)
            self.assertIn(mechanism, oral.mechanism_ids)
        self.assertIn("oral_absorption", oral.mechanism_ids)
        self.assertNotIn("oral_absorption", injection.mechanism_ids)
        self.assertNotEqual(oral.steps[0].entity_ids, injection.steps[0].entity_ids)

    def test_shared_normalized_tail_does_not_create_a_native_tail(self) -> None:
        self.assertIsNone(self.scenarios["native"].persistence)
        self.assertEqual(self.scenarios["oral"].persistence, self.scenarios["injection"].persistence)
        tail = self.scenarios["injection"].persistence
        self.assertIsNotNone(tail)
        self.assertEqual(tail.unit, "fraction")
        points = {point.day: point.fraction for point in tail.points}
        for day, fraction in ((0, 1), (7, 0.5), (14, 0.25), (28, 0.0625)):
            with self.subTest(day=day):
                self.assertAlmostEqual(points[day], fraction)
        self.assertIn(10.0, points)
        self.assertTrue(all(0 < point.fraction <= 1 for point in tail.points))
        self.assertEqual((min(points), max(points)), (0, 28))

    def test_unsupported_numeric_time_and_invalid_parameters_are_rejected(self) -> None:
        tail = EliminationTail(half_life_days=7, horizon_days=28)
        for day in (-1, 28.1, math.inf, math.nan):
            with self.subTest(day=day), self.assertRaises(ValueError):
                tail.remaining_fraction(day)
        for value in (0, -1, math.inf, math.nan):
            with self.subTest(half_life=value), self.assertRaises(ValueError):
                EliminationTail(half_life_days=value, horizon_days=28)
        with self.assertRaises(ValueError):
            tail.sample(step_days=5)


class CompilerTests(unittest.TestCase):
    def test_safe_yaml_rejects_duplicate_keys_and_object_construction(self) -> None:
        for text in (
            "- id: signal\n  label: first\n  label: second\n",
            "!!python/object/apply:builtins.str [unexpected]",
        ):
            with self.subTest(text=text), self.assertRaises(yaml.YAMLError):
                yaml.load(text, Loader=UniqueKeySafeLoader)

    def test_rebuild_is_identical_across_directories_and_tracks_source_changes(self) -> None:
        original = compile_world(ROOT)
        with tempfile.TemporaryDirectory() as directory:
            clone = cloned_repository(Path(directory))
            copied = compile_world(clone)
            self.assertEqual(original.full_digest, copied.full_digest)
            self.assertEqual(original.bundle.model_dump(), copied.bundle.model_dump())
            path = clone / "worlds/glp1/mechanisms/signaling.py"
            path.write_text(path.read_text() + "\n# A maintained-source revision.\n", encoding="utf-8")
            changed = compile_world(clone)
            self.assertNotEqual(copied.full_digest, changed.full_digest)
            # Source provenance can change while the visible qualitative result stays the same.
            before = copied.bundle.model_dump()
            after = changed.bundle.model_dump()
            before["world"]["revision"] = after["world"]["revision"]
            self.assertEqual(before, after)

    def test_check_build_detects_stale_artifacts_without_writing(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            clone = cloned_repository(Path(directory))
            compilation = compile_world(clone)
            artifacts = build_artifacts(clone, compilation)
            self.assertCountEqual(write_artifacts(artifacts, check=True), artifacts)
            self.assertIn(clone / "web/public/worlds/atlas.json", artifacts)
            self.assertFalse((clone / "generated").exists())
            write_artifacts(artifacts)
            self.assertEqual(write_artifacts(artifacts, check=True), [])
            target = clone / "web/public/worlds/glp1.json"
            target.write_text("stale", encoding="utf-8")
            self.assertEqual(write_artifacts(artifacts, check=True), [target])
            self.assertEqual(target.read_text(), "stale")

    def test_invalid_source_cannot_overwrite_last_valid_bundle(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            clone = cloned_repository(Path(directory))
            target = clone / "web/public/worlds/glp1.json"
            target.parent.mkdir(parents=True)
            target.write_text("last valid bundle", encoding="utf-8")
            (clone / "knowledge/glp1/entities.yaml").write_text("- id: duplicate\n  id: silently_replaced\n", encoding="utf-8")
            output = io.StringIO()
            with contextlib.redirect_stderr(output):
                result = main(["--root", str(clone), "build"])
            self.assertEqual(result, 1)
            self.assertIn("duplicate mapping key", output.getvalue())
            self.assertEqual(target.read_text(), "last valid bundle")

    def test_world_selection_rejects_paths_and_unknown_packages(self) -> None:
        self.assertIn("glp1", available_worlds(ROOT))
        for value in ("../glp1", "/tmp", "not_a_present_world"):
            with self.subTest(value=value), self.assertRaises(CompilationError):
                read_knowledge(ROOT, value)

    def test_type_generation_fails_loudly_for_an_unsupported_contract(self) -> None:
        with self.assertRaises(UnsupportedSchema):
            declarations({"title": "Oops", "type": "object", "additionalProperties": True})
        generated = declarations(WorldBundle.model_json_schema())
        self.assertIn("export interface WorldBundle", generated)
        self.assertIn('export type Scale = "body" | "organ" | "cell" | "molecule";', generated)
        self.assertNotIn(": any", generated)


if __name__ == "__main__":
    unittest.main()
