"""Validate registry schema and promotion invariants; never installs or enables tools.
Usage: python -m pip install jsonschema; python registry/validate_registry.py
"""
import json
from pathlib import Path
from jsonschema import Draft202012Validator, FormatChecker

root = Path(__file__).resolve().parent
registry = json.loads((root / "upstream-integrations.json").read_text())
schema = json.loads((root / "upstream-integrations.schema.json").read_text())
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema, format_checker=FormatChecker())
errors = [f"{'/'.join(map(str, err.absolute_path))}: {err.message}"
          for err in validator.iter_errors(registry)]
if not errors:
    seen = set()
    for entry in registry["entries"]:
        identifier = entry["id"]
        if identifier in seen:
            errors.append(f"{identifier}: duplicate ID")
        seen.add(identifier)
        if entry["status"] in {"sandbox_validated", "approved"}:
            checks = {
                "source reviewed": entry["source"]["verification"] == "reviewed",
                "license verified": entry["license"]["verified"] and bool(entry["license"]["reported"]),
                "immutable revision recorded": bool(entry["version"]["commit"]),
                "dependencies assessed": entry["dependencies"] is not None,
                "runtime tests passed": entry["evidence"]["runtime"] == "passed",
                "runtime evidence recorded": entry["evidence"]["level"] in {"runtime_test", "deployment_review"},
            }
            errors += [f"{identifier}: promotion requires {check}"
                       for check, passed in checks.items() if not passed]
        if entry["status"] == "approved" and entry["evidence"]["level"] != "deployment_review":
            errors.append(f"{identifier}: approval requires deployment review")
if errors:
    raise SystemExit("\n".join(errors))
print(f"PASS: {len(registry['entries'])} registry entries; schema and promotion invariants")
