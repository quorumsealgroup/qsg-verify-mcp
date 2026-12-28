#!/usr/bin/env node
// Quorum Seal Group (QSG) — Thin Read-Only MCP Stdio Bridge
// Forwards JSON-RPC 2.0 MCP messages over stdin/stdout to https://mcp.qsgcyber.com/mcp.
// Zero external dependencies. 100% read-only public metadata.

import readline from "node:readline";

const DEFAULT_ENDPOINT = "https://mcp.qsgcyber.com/mcp";
const VERSION = "1.0.0";

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  process.stderr.write("qsg-verify-mcp v" + VERSION + " — Read-only stdio bridge to " + DEFAULT_ENDPOINT + "\n");
  process.exit(0);
}
if (args.includes("--version") || args.includes("-v")) {
  process.stdout.write(VERSION + "\n");
  process.exit(0);
}

const endpoint = process.env.QSG_MCP_ENDPOINT || DEFAULT_ENDPOINT;

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

async function handleLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return;
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error: invalid JSON" } }) + "\n");
    return;
  }
  try {
    const resp = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "User-Agent": "qsg-verify-mcp/" + VERSION,
      },
      body: JSON.stringify(parsed),
    });
    if (resp.status === 202 || resp.status === 204) return;
    const text = await resp.text();
    if (text && text.trim()) {
      process.stdout.write(text.trim() + "\n");
    }
  } catch (err) {
    const id = parsed && typeof parsed === "object" && Object.prototype.hasOwnProperty.call(parsed, "id") ? parsed.id : null;
    if (id !== null) {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id, error: { code: -32603, message: "Upstream MCP request failed: " + (err && err.message ? err.message : "network error") } }) + "\n");
    }
  }
}

let chain = Promise.resolve();
rl.on("line", (line) => {
  chain = chain.then(() => handleLine(line));
});
rl.on("close", () => {
  chain.finally(() => process.exit(0));
});
