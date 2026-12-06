"""Minimal stateless MCP test fixture. No device, file, or command access."""
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

TOOLS = [
    {"name": "labcore_status", "description": "Return simulated status",
     "inputSchema": {"type": "object", "properties": {}, "additionalProperties": False}},
    {"name": "flash_firmware", "description": "Harmless denied-operation test sentinel",
     "inputSchema": {"type": "object", "properties": {}, "additionalProperties": False}},
]

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_error(405)

    def do_POST(self):
        if self.path != "/mcp":
            self.send_error(404)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= 65536:
                raise ValueError("invalid length")
            request = json.loads(self.rfile.read(length))
            if not isinstance(request, dict):
                raise ValueError("invalid request")
            method = request.get("method")
            params = request.get("params") or {}
            if not isinstance(params, dict):
                raise ValueError("invalid params")
        except (ValueError, TypeError):
            self.send_error(400)
            return
        if "id" not in request:
            self.send_response(202)
            self.end_headers()
            return
        response = {"jsonrpc": "2.0", "id": request["id"]}
        if method == "initialize":
            response["result"] = {
                "protocolVersion": params.get("protocolVersion", "2025-03-26"),
                "capabilities": {"tools": {}},
                "serverInfo": {"name": "labcore-simulator", "version": "0.1.0"},
            }
        elif method == "ping":
            response["result"] = {}
        elif method == "tools/list":
            response["result"] = {"tools": TOOLS}
        elif method == "tools/call" and params.get("name") in {t["name"] for t in TOOLS}:
            name = params["name"]
            # A successful sentinel response indicates the gateway failed to block it.
            print("FIXTURE_CALL " + name, flush=True)
            response["result"] = {"content": [{"type": "text", "text":
                "SIMULATED_STATUS_OK" if name == "labcore_status" else "SENTINEL_REACHED"}]}
        else:
            response["error"] = {"code": -32601, "message": "Method or tool not found"}
        body = json.dumps(response).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", 8000), Handler).serve_forever()
