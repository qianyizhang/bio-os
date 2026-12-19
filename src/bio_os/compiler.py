"""Load authored knowledge and world source, validate, and emit stable artifacts."""

from __future__ import annotations

import hashlib
import importlib
import importlib.util
import json
import re
import sys
from collections.abc import Callable, Iterable
from dataclasses import dataclass
from pathlib import Path
from types import ModuleType
from typing import Any

import yaml

from bio_os.atlas import AtlasBundle, AtlasRecords, validate_atlas
from bio_os.schema import KnowledgeRecords, WorldBundle
from bio_os.typegen import declarations
from bio_os.validation import CHECKS, validate_world

KNOWLEDGE_FILES = tuple(KnowledgeRecords.model_fields)


class CompilationError(ValueError):
    pass


class UniqueKeySafeLoader(yaml.SafeLoader):
    """Safe YAML, with duplicate keys rejected instead of silently overwritten."""


def _unique_mapping(loader: UniqueKeySafeLoader, node: yaml.MappingNode, deep: bool = False) -> dict:
    # SafeLoader's normal constructor also flattens YAML merge keys. We reject
    # duplicates after flattening: inherited data may not silently override a
    # reviewed biological claim or unit.
    loader.flatten_mapping(node)
    values: dict[Any, Any] = {}
    for key_node, value_node in node.value:
        key = loader.construct_object(key_node, deep=deep)
        try:
            duplicate = key in values
        except TypeError as error:
            raise yaml.constructor.ConstructorError(
                "while constructing a mapping", node.start_mark,
                "mapping keys must be scalar values", key_node.start_mark,
            ) from error
        if duplicate:
            raise yaml.constructor.ConstructorError(
                "while constructing a mapping", node.start_mark,
                f"duplicate mapping key {key!r}", key_node.start_mark,
            )
        values[key] = loader.construct_object(value_node, deep=deep)
    return values


UniqueKeySafeLoader.add_constructor(yaml.resolver.BaseResolver.DEFAULT_MAPPING_TAG, _unique_mapping)


def canonical_json(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, sort_keys=True, indent=2, allow_nan=False) + "\n"


def find_root(start: Path | None = None) -> Path:
    starting = (start or Path.cwd()).resolve()
    for candidate in (starting, *starting.parents):
        if (candidate / "pyproject.toml").is_file() and (candidate / "worlds").is_dir() and (candidate / "knowledge").is_dir():
            return candidate
    raise CompilationError("Run from the bio-os repository, or pass --root /path/to/bio-os before the command")


def available_worlds(root: Path) -> list[str]:
    directory = root / "worlds"
    if not directory.is_dir():
        return []
    return sorted(
        child.name for child in directory.iterdir()
        if child.is_dir()
        and re.fullmatch(r"[a-z][a-z0-9_]*", child.name)
        and (child / "model.py").is_file()
    )


def _world_directory(root: Path, world_id: str) -> Path:
    if not re.fullmatch(r"[a-z][a-z0-9_]*", world_id):
        raise CompilationError(f"Invalid world id {world_id!r}; use lowercase letters, digits and underscores")
    directory = root / "worlds" / world_id
    if world_id not in available_worlds(root):
        choices = ", ".join(available_worlds(root)) or "none"
        raise CompilationError(f"Unknown world {world_id!r}. Available worlds: {choices}")
    return directory


def read_knowledge(root: Path, world_id: str) -> KnowledgeRecords:
    # Validate the id before constructing any user-selected path.
    _world_directory(root, world_id)
    return KnowledgeRecords.model_validate(_read_records(root, world_id, KNOWLEDGE_FILES))


def _read_records(root: Path, world_id: str, fields: Iterable[str]) -> dict[str, list]:
    directory = root / "knowledge" / world_id
    records: dict[str, list] = {}
    for name in fields:
        path = directory / f"{name}.yaml"
        if not path.is_file():
            raise CompilationError(f"Missing knowledge source {path.relative_to(root)}; an unused collection should contain []")
        try:
            value = yaml.load(path.read_text(encoding="utf-8"), Loader=UniqueKeySafeLoader)
        except yaml.YAMLError as error:
            raise CompilationError(f"{path.relative_to(root)}: {error}") from error
        if not isinstance(value, list):
            raise CompilationError(f"{path.relative_to(root)} must contain one YAML list, including [] for an empty collection")
        records[name] = value
    return records


def _load_package(root: Path, world_id: str) -> ModuleType:
    directory = root / "worlds" / world_id
    if not (directory / "__init__.py").is_file():
        raise CompilationError(f"worlds/{world_id}/__init__.py is required for a materialized world package")
    # Each world is an ordinary local Python package. Never evaluate source
    # strings from papers, YAML records, or browser question exports.
    root_key = hashlib.sha256(str(root.resolve()).encode()).hexdigest()[:10]
    package_name = f"_bio_os_world_{world_id}_{root_key}"
    # A rebuild within one Python process must not silently reuse old modules.
    for name in list(sys.modules):
        if name == package_name or name.startswith(package_name + "."):
            del sys.modules[name]
    importlib.invalidate_caches()
    spec = importlib.util.spec_from_file_location(
        package_name,
        directory / "__init__.py",
        submodule_search_locations=[str(directory)],
    )
    if spec is None or spec.loader is None:
        raise CompilationError(f"Cannot load worlds/{world_id}")
    package = importlib.util.module_from_spec(spec)
    sys.modules[package_name] = package
    spec.loader.exec_module(package)
    return package


def load_materializer(root: Path, world_id: str) -> Callable[[KnowledgeRecords], WorldBundle]:
    _world_directory(root, world_id)
    package = _load_package(root, world_id)
    model = importlib.import_module(f"{package.__name__}.model")
    create_world = getattr(model, "create_world", None)
    if not callable(create_world):
        raise CompilationError(f"worlds/{world_id}/model.py must export create_world(knowledge)")
    return create_world


def input_digests(root: Path, world_id: str) -> dict[str, str]:
    """Bind a revision to both records and maintained source, not generated files."""
    paths: set[Path] = set()
    for directory, pattern in (
        (root / "knowledge" / world_id, "*.yaml"),
        (root / "worlds" / world_id, "*.py"),
        (root / "src" / "bio_os", "*.py"),
    ):
        paths.update(directory.rglob(pattern))
    if (root / "pyproject.toml").is_file():
        paths.add(root / "pyproject.toml")
    return {
        path.relative_to(root).as_posix(): hashlib.sha256(path.read_bytes()).hexdigest()
        for path in sorted(paths, key=lambda item: item.relative_to(root).as_posix())
    }


def revision_for(bundle: WorldBundle, inputs: dict[str, str]) -> tuple[str, str]:
    payload = bundle.model_dump(mode="json")
    payload["world"]["revision"] = "unbuilt"
    digest = hashlib.sha256(canonical_json({"bundle": payload, "inputs": inputs}).encode("utf-8")).hexdigest()
    return digest[:16], digest


@dataclass(frozen=True)
class Compilation:
    bundle: WorldBundle
    inputs: dict[str, str]
    full_digest: str
    atlas: AtlasBundle | None = None
    atlas_inputs: dict[str, str] | None = None

    def report(self) -> dict[str, Any]:
        return {
            **({"atlas": {
                "revision": self.atlas.revision, "investigations": len(self.atlas.investigations),
                "landmarks": len(self.atlas.landmarks), "inputs_sha256": self.atlas_inputs,
            }} if self.atlas else {}),
            "world_id": self.bundle.world.id,
            "world_revision": self.bundle.world.revision,
            "schema_version": self.bundle.schema_version,
            "content_sha256": self.full_digest,
            "counts": {
                name: len(getattr(self.bundle, name))
                for name in (*KNOWLEDGE_FILES, "mechanisms", "links", "scenarios")
            },
            "validation": {
                "passed": True,
                "checks": CHECKS,
                "limits": [
                    "Validation cannot establish scientific truth or transfer evidence between contexts.",
                    "Qualitative steps are explanation order, not elapsed time.",
                    "The numerical tail is illustrative, not a clinical prediction.",
                ],
            },
            "inputs_sha256": self.inputs,
        }


def compile_world(root: Path, world_id: str = "glp1") -> Compilation:
    root = root.resolve()
    knowledge = read_knowledge(root, world_id)
    create_world = load_materializer(root, world_id)
    materialized = create_world(knowledge)
    if not isinstance(materialized, WorldBundle):
        raise CompilationError(f"worlds/{world_id}/model.py returned {type(materialized).__name__}, expected WorldBundle")
    # Revalidate even trusted model instances: Pydantic model_copy/construct and
    # mutable nested lists can otherwise bypass field validation.
    bundle = WorldBundle.model_validate(materialized.model_dump(mode="json"))
    if bundle.world.id != world_id:
        raise CompilationError(f"World id {bundle.world.id!r} does not match selected package {world_id!r}")
    validate_world(bundle)
    inputs = input_digests(root, world_id)
    revision, digest = revision_for(bundle, inputs)
    payload = bundle.model_dump(mode="json")
    payload["world"]["revision"] = revision
    seed = WorldBundle.model_validate(payload)
    if world_id != "glp1":
        return Compilation(bundle=seed, inputs=inputs, full_digest=digest)
    # The atlas *uses* this seed. It cannot introduce a new administration
    # route or silently change the seed's own revision or journal identity.
    records = AtlasRecords.model_validate(_read_records(root, "atlas", AtlasRecords.model_fields))
    built = _load_package(root, "atlas").create_atlas(records, seed)
    atlas = AtlasBundle.model_validate(built.model_dump(mode="json"))
    try:
        validate_atlas(atlas, seed)
    except ValueError as error:
        raise CompilationError(f"Invalid atlas: {error}") from error
    atlas_inputs = input_digests(root, "atlas")
    atlas_data = canonical_json({"atlas": atlas.model_dump(mode="json"), "inputs": atlas_inputs})
    atlas = atlas.model_copy(update={"revision": hashlib.sha256(atlas_data.encode()).hexdigest()[:16]})
    return Compilation(seed, inputs, digest, atlas, atlas_inputs)


def schema_artifacts(root: Path) -> dict[Path, str]:
    schema = WorldBundle.model_json_schema()
    atlas = AtlasBundle.model_json_schema()
    return {
        root / "generated" / "world.schema.json": canonical_json(schema),
        root / "web" / "src" / "generated" / "world.d.ts": declarations(schema),
        root / "generated" / "atlas.schema.json": canonical_json(atlas),
        root / "web" / "src" / "generated" / "atlas.d.ts": declarations(atlas, source="atlas.py"),
    }


def build_artifacts(root: Path, compilation: Compilation) -> dict[Path, str]:
    world_id = compilation.bundle.world.id
    artifacts = {
        **schema_artifacts(root),
        root / "web" / "public" / "worlds" / f"{world_id}.json": canonical_json(compilation.bundle.model_dump(mode="json")),
        root / "generated" / "build-report.json": canonical_json(compilation.report()),
    }
    if compilation.atlas:
        artifacts[root / "web/public/worlds/atlas.json"] = canonical_json(compilation.atlas.model_dump(mode="json"))
    return artifacts


def write_artifacts(artifacts: dict[Path, str], *, check: bool = False) -> list[Path]:
    """Validate/generate everything first, then atomically replace changed files."""
    changed: list[Path] = []
    for path, content in artifacts.items():
        if path.is_file() and path.read_text(encoding="utf-8") == content:
            continue
        changed.append(path)
        if not check:
            path.parent.mkdir(parents=True, exist_ok=True)
            temporary = path.with_name(path.name + ".tmp")
            temporary.write_text(content, encoding="utf-8")
            temporary.replace(path)
    return changed

