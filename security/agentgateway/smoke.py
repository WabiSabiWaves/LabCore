"""Run against an already started local Compose sandbox; exits nonzero on failure."""
import json
import subprocess
import time
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

URL = "http://127.0.0.1:3300/mcp"

def rpc(method, params=None, request_id=1):
    message = {"jsonrpc": "2.0", "method": method, "params": params or {}}
    if request_id is not None:
        message["id"] = request_id
    req = Request(URL, data=json.dumps(message).encode(), headers={
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "MCP-Protocol-Version": "2025-03-26",
    }, method="POST")
    try:
        with urlopen(req, timeout=10) as response:
            if "Mcp-Session-Id" in response.headers:
                raise RuntimeError("Unexpected stateful session")
            if "text/event-stream" in response.headers.get("Content-Type", ""):
                for line in response:
                    if line.startswith(b"data:"):
                        return response.status, json.loads(line[5:])
                raise RuntimeError("No MCP event")
            data = response.read()
            return response.status, json.loads(data) if data else {}
    except HTTPError as exc:
        return exc.code, {"http_error": exc.read(65536).decode(errors="replace")}

def require(condition, message):
    if not condition:
        raise RuntimeError(message)

def main():
    for attempt in range(20):
        try:
            status, result = rpc("initialize", {
                "protocolVersion": "2025-03-26", "capabilities": {},
                "clientInfo": {"name": "labcore-smoke", "version": "0.1"},
            })
            if status == 200 and "result" in result:
                break
        except (URLError, TimeoutError):
            pass
        time.sleep(1)
    else:
        raise RuntimeError("Gateway did not initialize")
    require(rpc("notifications/initialized", request_id=None)[0] in (200, 202, 204),
            "Initialization notification failed")
    status, listed = rpc("tools/list", request_id=2)
    require(status == 200 and "result" in listed, "Tool discovery failed")
    names = {tool["name"] for tool in listed["result"]["tools"]}
    require("labcore_status" in names, "Allowed tool missing")
    status, allowed = rpc("tools/call", {"name": "labcore_status", "arguments": {}}, 3)
    require(status == 200 and "SIMULATED_STATUS_OK" in json.dumps(allowed),
            "Allowed tool did not reach simulator")
    status, denied = rpc("tools/call", {"name": "flash_firmware", "arguments": {}}, 4)
    require(status == 403 or (status == 200 and
            ("error" in denied or denied.get("result", {}).get("isError") is True)),
            "Forbidden tool did not produce a denial")
    require("SENTINEL_REACHED" not in json.dumps(denied), "Forbidden tool executed")
    status, unknown = rpc("tools/call", {"name": "unknown_tool", "arguments": {}}, 5)
    require(status == 403 or (status == 200 and
            ("error" in unknown or unknown.get("result", {}).get("isError") is True)),
            "Unknown tool was not rejected")
    logs = subprocess.run(["docker", "compose", "logs", "--no-color", "fixture"],
                          check=True, capture_output=True, text=True).stdout
    require("FIXTURE_CALL labcore_status" in logs, "Allowed call not recorded at backend")
    require("FIXTURE_CALL flash_firmware" not in logs, "Forbidden call reached backend")
    print("PASS: allowed tool reached fixture; denied and unknown tools rejected.")

if __name__ == "__main__":
    main()
