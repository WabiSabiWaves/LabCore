# LabCore Security v0.1 — AgentGateway integration sandbox

Status: **draft / runtime validation pending**. This is an additive integration spike, not a production security boundary or a connection to physical devices.

## Start locally

Prerequisites: Docker with Compose, Python 3.10+, internet access to pull the two images. From the repository root:

```sh
cd security/agentgateway
docker compose config
docker compose up -d
python3 smoke.py
docker compose down
```

The MCP endpoint is http://127.0.0.1:3300/mcp (streamable HTTP). The fixture has no published port, runs as an unprivileged user, and has no real devices, host filesystem, credentials or command execution tools. The Compose network is internal; only the gateway has a loopback host port. Do not publish this endpoint or attach real backends.

The upstream gateway is pinned by version to v1.8.1 (not by digest); the Python image uses a mutable 3.12-slim tag. Verify image provenance and pin digests before any release.

## Policy

- The sole allowed MCP tool is labcore_status.
- The fixture also declares a harmless flash_firmware sentinel, so a test can prove whether the gateway stops the call before the backend.
- Other tools are not allowed. The smoke test checks the permitted call, denied sentinel, unknown call and backend logs.
- No wildcard allowances, real credentials, remote MCP targets or physical hardware are configured.
- No caller authentication is configured: local users/processes can reach the simulated status tool. Loopback is not identity verification.
- This fixture is intentionally minimal, not a general-purpose MCP server. The smoke test must pass with the pinned gateway before the profile can be considered validated.

## LabCore integration contract

AgentGateway is a replaceable proxy, not the owner of LabCore permissions. Future adapters must enforce device-level policy independently of the proxy. Do not trust agent-supplied identity or approval headers. Production integration requires verified identities, scoped credentials, explicit allowlists, protected audit records, isolation from direct backend access and replay-resistant human authorization tied to exact operation, target and parameters.

Candidate adapter stages: HardwareBridge simulated read-only status first; MotionCore and DebugLab read-only diagnostics next; real hardware only after adapter-level validation. Firmware writes, shell execution, device resets, filesystem changes and credential access remain outside this sandbox. An approved operation must never bypass independent hardware safeguards.

## Acceptance gates

1. Compose config loads and the pinned gateway starts.
2. Status call succeeds, forbidden and unknown calls fail, fixture logs prove no forbidden call arrived.
3. Confirm no non-loopback host listener or direct published backend port.
4. Add authenticated identities, negative identity and approval tests before connecting any real adapter.
5. Review logging/secret redaction and dependency provenance.

No runtime tests have been executed in the authoring environment; these gates are pending.

Upstream references:
- https://agentgateway.dev/docs/standalone/latest/documentation/setup/install/docker/
- https://agentgateway.dev/docs/standalone/latest/documentation/configuration/security/authorization/mcp-authz/
- https://agentgateway.dev/docs/standalone/latest/integrations/mcp/servers/http/
- https://github.com/agentgateway/agentgateway
