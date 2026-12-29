#!/usr/bin/env node
// Quorum Seal Group (QSG) — Thin Read-Only MCP Stdio Bridge
// Forwards JSON-RPC 2.0 MCP messages over stdin/stdout to https://mcp.qsgcyber.com/mcp.
// Zero external dependencies. 100% read-only public metadata.

import readline from "node:readline";

const DEFAULT_ENDPOINT = "https://mcp.qsgcyber.com/mcp";
const VERSION = "2.2.2";

// Shared input policy for verification, release attestation, receipts, and the browser UI.
const EMPTY_SHA256 = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
const EMPTY_SHA512 = "cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e";

const PLACEHOLDER_HASH_MESSAGE =
  "This is a placeholder hash or the hash of an empty file, not a usable artifact fingerprint. It was not accepted as a match, and no receipt can be issued for it. Enter the hash of the actual non-empty file.";

const REKOR_REVIEW_THRESHOLD = 20;

const DENIED_HASHES = Object.freeze([
  ...Array.from("0123456789abcdef", (c) => c.repeat(64)),
  ...Array.from("0123456789abcdef", (c) => c.repeat(128)),
  EMPTY_SHA256,
  EMPTY_SHA512,
  "0123456789abcdef".repeat(4),
  "0123456789abcdef".repeat(8),
  "fedcba9876543210".repeat(4),
  "fedcba9876543210".repeat(8),
]);

const denied = new Set(DENIED_HASHES);

function isPlaceholderHash(value) {
  if (typeof value !== "string") return false;
  return denied.has(value.trim().toLowerCase());
}

function hasPlaceholderHash(input) {
  return Boolean(input && typeof input === "object" && (isPlaceholderHash(input.sha256) || isPlaceholderHash(input.sha512)));
}

function rekorReviewMessage(count) {
  return "Sigstore Rekor contains " + count + " entries for this hash, an unusually large number. Repeated public log entries do not establish who published the artifact. Stop and review before relying on this result.";
}

const MCP_VERIFY_BOUNDARY = "QSG's installed products never call any network. The hosted Weigh Station is an online service. No customer data is on-chain: only QSG release milestones and salted, one-way daily fingerprints of opt-in station receipts. An anchor proves when something existed, not that it is secure.";
function mcpPlaceholderResult(sha256) {
  return {
    ok: true,
    sha256,
    checked_at_utc: new Date().toISOString(),
    status: "placeholder_hash",
    matched: false,
    summary: PLACEHOLDER_HASH_MESSAGE,
    results: [],
    receipt_request_url: null,
    boundary: MCP_VERIFY_BOUNDARY,
  };
}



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
    const argsForTool = parsed?.params?.arguments;
    const toolName = parsed?.method === "tools/call" ? parsed?.params?.name : null;
    const verifiesHash = ["qsg_verify_artifact", "qsg_verify_release_digest", "qsg_get_release_attestation"].includes(toolName);
    const localReply = (data) => JSON.stringify({
      jsonrpc: "2.0",
      id: parsed.id ?? null,
      result: {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        structuredContent: data,
        isError: false,
      },
    });
    if (verifiesHash && (isPlaceholderHash(argsForTool?.sha256) ||
        (toolName === "qsg_verify_artifact" && isPlaceholderHash(argsForTool?.sha512))) &&
        /^[0-9a-f]{64}$/.test(typeof argsForTool?.sha256 === "string" ? argsForTool.sha256.trim().toLowerCase() : "") &&
        (!argsForTool?.sha512 || (typeof argsForTool.sha512 === "string" &&
          /^[0-9a-f]{128}$/.test(argsForTool.sha512.trim().toLowerCase())))) {
      const h = argsForTool.sha256.trim().toLowerCase();
      const data = mcpPlaceholderResult(h);
      if (toolName === "qsg_verify_release_digest") Object.assign(data, { query_sha256: h, message: PLACEHOLDER_HASH_MESSAGE });
      if (toolName === "qsg_get_release_attestation") Object.assign(data, { count: 0, attestations: [] });
      process.stdout.write(localReply(data) + "\n");
      return;
    }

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
      let output = text.trim();
      if (toolName === "qsg_verify_artifact") {
        try {
          const reply = JSON.parse(output);
          const raw = reply?.result?.structuredContent || JSON.parse(reply?.result?.content?.[0]?.text || "null");
          const high = Array.isArray(raw?.results) && raw.results.find((r) => r?.source === "sigstore_rekor" &&
            (r.status === "review_required" || Number(r.details?.entry_count) > REKOR_REVIEW_THRESHOLD));
          if (raw?.status === "placeholder_hash" || isPlaceholderHash(raw?.sha256)) {
            output = localReply(mcpPlaceholderResult(argsForTool?.sha256?.trim?.().toLowerCase() || ""));
          } else if (high || raw?.status === "review_required") {
            const count = Number(high?.details?.entry_count);
            const summary = count > REKOR_REVIEW_THRESHOLD ? rekorReviewMessage(count) :
              "Sigstore Rekor contains an unusually large number of entries for this hash. Stop and review before relying on this result.";
            output = localReply({
              ...raw,
              status: "review_required",
              matched: false,
              summary,
              results: (raw.results || []).map((r) => r === high ? { ...r, status: "review_required", matched: false, summary } : r),
              receipt_request_url: null,
            });
          }
        } catch {
          // Preserve non-JSON or JSON-RPC error responses from the server.
        }
      }
      process.stdout.write(output + "\n");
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
