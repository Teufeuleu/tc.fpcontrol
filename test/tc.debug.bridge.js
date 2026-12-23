/*
Debug bridge for tc.fpcontrol, to be run in [node.script tc.debug.bridge.js @autostart 1].
Exposes a small HTTP server on 127.0.0.1 so the patch can be driven from a terminal:

  curl -s localhost:7474/eval --data-binary 'ctlr.target && ctlr.target.world()'
      -> runs JS inside the controller (v8 dbg_eval), returns the JSON result
  curl -s localhost:7474/ctl  --data-binary 'move 0 0 -1'
      -> sends a message to the controller
  curl -s localhost:7474/tp   --data-binary 'script send torus position 1 0 0'
      -> sends a message to [thispatcher]
  curl -s localhost:7474/log  (add ?clear=1 to empty it)
      -> everything else that came back into the node.script inlet

Outlet messages are prefixed with "ctl" or "tp", to be dispatched with [route ctl tp].
*/
const maxAPI = require("max-api");
const http = require("http");

const PORT = 7474;
let next_id = 1;
const pending = new Map();
let log = [];

maxAPI.addHandler("dbg_result", (id, json) => {
    const resolve = pending.get(id);
    if (resolve) {
        pending.delete(id);
        resolve(json);
    }
});

maxAPI.addHandler(maxAPI.MESSAGE_TYPES.ALL, (handled, ...args) => {
    if (args[0] === "dbg_result") return;
    log.push({ t: Date.now(), msg: args });
    if (log.length > 500) log = log.slice(-500);
});

// "move 0 0 -1" -> ["move", 0, 0, -1]
function to_atoms(text) {
    return text.trim().split(/\s+/).filter(Boolean).map((a) => (a !== "" && !isNaN(Number(a)) ? Number(a) : a));
}

function read_body(req) {
    return new Promise((resolve) => {
        let body = "";
        req.on("data", (c) => (body += c));
        req.on("end", () => resolve(body));
    });
}

const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const reply = (code, obj) => {
        res.writeHead(code, { "Content-Type": "application/json" });
        res.end(typeof obj === "string" ? obj : JSON.stringify(obj));
    };
    try {
        const body = await read_body(req);
        switch (url.pathname) {
            case "/eval": {
                const id = next_id++;
                const timeout = Number(url.searchParams.get("timeout") || 3000);
                const result = await new Promise((resolve) => {
                    pending.set(id, resolve);
                    setTimeout(() => {
                        if (pending.delete(id)) resolve(JSON.stringify({ error: "timeout (is the v8 object connected and loaded?)" }));
                    }, timeout);
                    maxAPI.outlet("ctl", "dbg_eval", id, body);
                });
                return reply(200, result);
            }
            case "/ctl":
                await maxAPI.outlet("ctl", ...to_atoms(body));
                return reply(200, { ok: true });
            case "/tp":
                await maxAPI.outlet("tp", ...to_atoms(body));
                return reply(200, { ok: true });
            case "/log": {
                const out = log;
                if (url.searchParams.get("clear")) log = [];
                return reply(200, out);
            }
            default:
                return reply(404, { error: "unknown endpoint" });
        }
    } catch (e) {
        reply(500, { error: String(e) });
    }
});

server.listen(PORT, "127.0.0.1", () => maxAPI.post(`tc.debug.bridge listening on 127.0.0.1:${PORT}`));
