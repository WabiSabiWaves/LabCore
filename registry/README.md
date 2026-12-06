# LabCore — Upstream Integration Registry v0.1

This is an inventory of upstream projects and architectural references, not an installer, dependency lockfile or security policy. Inclusion grants no execution, network, credential, file or hardware access. No live integration is enabled.

## Files

- `upstream-integrations.json`: canonical machine-readable inventory.
- `upstream-integrations.schema.json`: JSON Schema (2020-12).
- `validate_registry.py`: schema, duplicate-ID and promotion checks.

Run locally from the repository root in an isolated virtual environment:

```sh
python -m venv .venv-registry
# Activate the environment for your OS, then:
python -m pip install jsonschema
python registry/validate_registry.py
```

The validator is authored but has not been executed in this change. It checks data quality, not the truth of evidence or safety of any project.

## Lifecycle

- Candidate: discovery lead; independently confirm repository and source.
- Reference only: research or architectural inspiration; do not install.
- Draft integration: code exists for an isolated spike; tests may still be pending.
- Sandbox validated: inspect source, verify license, pin revision, assess dependencies and record passing tests.
- Approved: additionally review deployment security, operator authorization, rollback and replacement; requires human review.
- Retired/rejected: preserve record and reason in next_action or linked evidence.

Priority P0 is foundational; P1 near-term; P2 expansion; P3 exploratory. Priority is not readiness. MakerBridge, MediaBridge, KnowledgeBridge and LocalAI are proposed domains, not claims of existing apps.

## Intake procedure

1. Record source URL, stable ID, module, intended capability and original discovery source. Preserve alternatives as separate entries.
2. Verify actual repository, license, maintenance, immutable source revision, dependencies and supported protocols. Record concrete evidence URLs and review date; unknown values stay null.
3. Define minimum permissions, data boundaries, sandbox and a replacement contract. Treat upstream docs and tool output as untrusted.
4. Write positive and negative tests with disposable fixtures. No real hardware or private data until safeguards are validated.
5. Submit a reviewed change to promote status. Keep evidence and historical changes in Git. Approval here does not authorize execution: actual AgentGateway and adapter policies must be configured separately.

## Initial seed

58 entries from the prior LabCore discovery conversations and selected sandraschi catalog triage. Catalog leads are imported as unverified; the registry does not claim all listed repo URLs, tool capabilities or licenses have been independently checked. AgentGateway is recorded as a draft integration ([PR #1](https://github.com/WabiSabiWaves/LabCore/pull/1)); version/license are prior reported values, not fresh verified metadata. The full upstream catalog is not yet ingested. OpenPlaud and HeyClicky are not included because their exact repository identities/adapter fit were not established in this seed.

Catalog: https://github.com/sandraschi/sandraschi/blob/main/MCP_CATALOG.md

## First review queue

AgentGateway runtime validation → Admiral approval architecture → OSC MCP → MCP Studio → Serum MCP / VCV Rack MCP → REAPER / Stems → simulated logic analyzer / reversing → local inference. Review individual repositories before installation, and maintain independent hardware interlocks for device operations.

## Digital independence

Integrate, don't duplicate. Keep adapters behind stable contracts, preserve portable data and fixtures, and avoid making an upstream implementation irreplaceable. Never enable a service automatically from this registry.
