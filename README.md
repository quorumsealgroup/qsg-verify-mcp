# Quorum Seal Group: Verification & Procurement MCP (`qsg-verify-mcp`)

qsg-verify-mcp is a Model Context Protocol (MCP) server that lets AI agents browse the Quorum Seal Group (QSG) product catalog, check files and releases against published records, and prepare purchase quotes.

QSG software releases (v1.1.0) are hybrid-signed with Ed25519 + ML-DSA-65, and both must verify. Check one yourself in about a minute: [https://quorumsealgroup.com/v1.1.0/](https://quorumsealgroup.com/v1.1.0/)

## Use it from an MCP client

Both options connect to the same online server and need an internet connection. Neither requires authentication.

### Local server (stdio)

Add this to the MCP configuration for Claude Desktop or Cursor. It requires Node.js 18 or later. The client starts the local bridge, which forwards MCP messages to the hosted server.

```json
{
  "mcpServers": {
    "quorum-seal-group": {
      "command": "npx",
      "args": ["-y", "github:quorumsealgroup/qsg-verify-mcp"]
    }
  }
}
```

If you have cloned this repository, you can set `"command": "node"` and `"args": ["/absolute/path/to/qsg-verify-mcp/bin/qsg-verify-mcp.mjs"]` instead, using your own absolute path.

### Hosted remote server (Streamable HTTP)

Endpoint: `https://mcp.qsgcyber.com/mcp`

For Cursor or another client that supports remote MCP servers in `mcpServers`:

```json
{
  "mcpServers": {
    "quorum-seal-group": {
      "url": "https://mcp.qsgcyber.com/mcp"
    }
  }
}
```

In Claude Desktop, use the local server setup above, or add the endpoint as a custom connector. After connecting, the client can discover the tools with `tools/list`.

### Available MCP tools

- `qsg_list_catalog`: Browse the QSG product catalog.
- `qsg_get_sku`: Get details for one product SKU.
- `qsg_verify_release_digest`: Check a QSG release file's SHA-256 hash.
- `qsg_check_federal_eligibility`: Check products against federal micro-purchase criteria.
- `qsg_recommend_architecture`: Recommend QSG security products.
- `qsg_get_trust_endpoints`: Get QSG verification links and signing keys.
- `qsg_get_release_attestation`: Get QSG release verification details.
- `qsg_evaluate_compliance_fit`: Evaluate product fit for buying and compliance needs.
- `qsg_get_xrpl_anchors`: Get public timestamp records.
- `qsg_verify_artifact`: Check through the online QSG Weigh Station whether a software file matches its published source.
- `qsg_create_xrp_quote`: Create a 15-minute XRP payment quote without making a payment.
- `qsg_verify_xrp_settlement`: Check an existing payment for a previously created quote.

See [Tools (12)](#tools-12) for inputs and details.

**Signed offline. Proven on-chain.**

Stateless, zero-authentication **Model Context Protocol (MCP)** server and thin Node.js stdio bridge for **Quorum Seal Group (QSG)**, a cybersecurity and air-gap custody COTS vendor. Current version: **2.3.4**.

- **Hosted Remote MCP Endpoint (Streamable HTTP):** `https://mcp.qsgcyber.com/mcp`
- **MCP Discovery Manifest:** `https://mcp.qsgcyber.com/.well-known/mcp.json`
- **Server card:** `https://mcp.qsgcyber.com/mcp/server-card`
- **Official MCP Registry name:** `io.github.quorumsealgroup/qsg-verify-mcp`
- **Agent guide:** `https://quorumsealgroup.com/for-agents/` and `https://quorumsealgroup.com/llms.txt`
- **Independent Verification Mirror:** `https://verify.qsgcyber.com/`
- **Storefront & Self-Serve Checkout:** `https://quorumsealgroup.com/pricing/`

## Glama listing

This server is listed on Glama: [Quorum Seal Group on Glama](https://glama.ai/mcp/servers/quorumsealgroup/qsg-verify-mcp). The hosted endpoint is listed as a Glama connector: [QSG connector on Glama](https://glama.ai/mcp/connectors/io.github.quorumsealgroup/qsg-verify-mcp). There you can browse the server's tools and check its quality score, and test the server online with the MCP Inspector.

[![quorumsealgroup/qsg-verify-mcp MCP server](https://glama.ai/mcp/servers/quorumsealgroup/qsg-verify-mcp/badges/score.svg)](https://glama.ai/mcp/servers/quorumsealgroup/qsg-verify-mcp)

---

## Quick Connect

### Option 1: Direct Remote Streamable HTTP (Recommended: Cursor, Windsurf, Standard MCP Clients)

```json
{
  "mcpServers": {
    "quorum-seal-group": {
      "url": "https://mcp.qsgcyber.com/mcp"
    }
  }
}
```

### Option 2: Local Stdio Bridge (Claude Desktop & CLI MCP Clients, Node.js 18+, Zero Dependencies)

The bridge forwards MCP messages to the hosted endpoint above.

```json
{
  "mcpServers": {
    "quorum-seal-group": {
      "command": "npx",
      "args": ["-y", "github:quorumsealgroup/qsg-verify-mcp"]
    }
  }
}
```

---

## Tools (12)

Version 2.3.4 has 12 tools: 10 read-only verification and information tools, plus 2 checkout helpers. No tool charges or completes a purchase; two checkout tools create a payment quote or check a payment a person already made. No tool can move funds, sign transactions, or access customer systems.

### Read-only tools (10)

| Tool | Inputs | Purpose |
| --- | --- | --- |
| `qsg_list_catalog` | `product_family?`, `max_price_usd?`, `gpc_eligible_only?`, `query?` | List matching SKUs from live `quorumsealgroup.com/catalog.json` with exact USD prices, Stripe checkout URLs, Direct XRP (-1.5%) notes, and FAR 2.101 flags. |
| `qsg_get_sku` | `sku` (required) | Retrieve full commercial metadata, SHA-256 archive digest binding, final-sale and verified-receipt replacement terms, and self-serve checkout links for one SKU. |
| `qsg_verify_release_digest` | `sha256` (required), `archive?`, `product?` | Validate a 64-character hex SHA-256 digest against live pinned archives on `verify.qsgcyber.com/releases.json`, including the free Sample Evidence Pack. |
| `qsg_verify_artifact` | `sha256` (required), optional `sha512`, npm package@version, GitHub owner/repo, tag | Check through the online QSG Weigh Station whether a downloaded npm package, GitHub release file, or QSG release matches its published source (Sigstore Rekor, npm registry and SLSA provenance, GitHub artifact attestations). Returns a status (`matched`, `partial`, `no_match`, `source_unavailable`, `review_required`, `placeholder_hash`), UTC as-of dates, and an opt-in receipt link. `matched` means the bytes match the published release; it does not mean the software is safe. |
| `qsg_check_federal_eligibility` | `threshold_usd?` (default `15000`), `use_case?` | Return FAR 2.101 micro-purchase eligible COTS SKUs under the threshold, Government Purchase Card (GPC) terms, `gpc.qsgcyber.com` checklist URL, and `federal@quorumsealgroup.com` contact. |
| `qsg_recommend_architecture` | `environment` (required), `team_size?` | Recommend a QSG offline, fail-closed control stack with exact live SKUs and checkout links. QSG sells this product. |
| `qsg_get_release_attestation` | `release_name?`, `sha256?` | Fetch live release attestations from `verify.qsgcyber.com/releases.json` cross-checked against `SHA256SUMS.txt`, including hybrid Ed25519 + NIST FIPS 204 ML-DSA-65 / dual-hash policy metadata and copy-pasteable offline verification commands. |
| `qsg_evaluate_compliance_fit` | `environment` (required), `seat_count?`, `os?`, `compliance_frameworks?` | Deterministic plain-English procurement brief mapping environment, seat count, OS, and frameworks (NIST 800-171, DFARS 252.204-7012, CMMC, zero-telemetry) to live SKUs, FAR 2.101 micro-purchase checks, offline verification steps, and Stripe + XRP (-1.5%) checkout paths. QSG sells this product. QSG products are not FIPS 140-3 validated. |
| `qsg_get_trust_endpoints` | *(none)* | Return all verified QSG discovery, OpenAPI, catalog, verification mirror, GPC brief, preflight, boundary proof, and RFC 9116 `security.txt` URLs. |
| `qsg_get_xrpl_anchors` | *(none)* | Return QSG's pinned XRPL Mainnet proof-anchor issuer, the current Epoch 3 anchor chained back through Epoch 2 to Epoch 1, Merkle roots, anchored artifact digests, and the daily Weigh Station receipt-stream anchors. |

### Checkout helpers (2, not read-only)

| Tool | Purpose |
| --- | --- |
| `qsg_create_xrp_quote` | Generates a 15-minute XRP payment quote for one SKU (automatic 1.5% XRP discount) with the payment address, destination tag, and amount. It needs the purchaser email and organization name, which the QSG checkout service records with the quote. It does not authorize or make any payment; the buyer's own wallet must approve and sign the transfer. |
| `qsg_verify_xrp_settlement` | Checks a previously created quote against the public XRP Ledger. It needs the quote ID, quote token, and purchaser email. Once payment is final on the ledger, the checkout service records the paid order and License Registry entry and returns 72-hour download links bound to the buyer. |

XRPL boundary: QSG's installed products never call any network. The hosted Weigh Station is an online service. No customer data is on-chain: only QSG release milestones and salted, one-way daily fingerprints of opt-in station receipts. An anchor proves when something existed, not that it is secure.

---

## Security Boundary

- **Stateless server:** The MCP server stores nothing itself. The two checkout tools pass requests to the QSG checkout service, which records quotes and paid orders.
- **No remote execution:** No user code execution, no authentication secrets, and zero telemetry.
- **Zero Proprietary IP Exposure:** Commercial COTS binaries and internal detection mechanics are never exposed through this server. Paid software is distributed through self-serve Stripe or Direct XRP checkout at [quorumsealgroup.com/pricing/](https://quorumsealgroup.com/pricing/).
- **Highest Standards Policy:** QSG commercial releases use hybrid post-quantum signing (Ed25519 + NIST FIPS 204 ML-DSA-65), dual SHA-256 + SHA-512 hashing, fail-closed verification, and zero cloud telemetry.
- **Vulnerability Disclosure:** Email hello@quorumsealgroup.com (or security@quorumsealgroup.com). See the [QSG Vulnerability Disclosure Policy](https://quorumsealgroup.com/security/vulnerability-disclosure/), [SECURITY.md](SECURITY.md), and [security.txt](https://mcp.qsgcyber.com/.well-known/security.txt).

---

## Tool titles and request limits

| Tool | Title |
| --- | --- |
| `qsg_list_catalog` | Browse the QSG product catalog |
| `qsg_get_sku` | Get product details |
| `qsg_verify_release_digest` | Check a QSG release file hash |
| `qsg_check_federal_eligibility` | Check federal micro-purchase eligibility |
| `qsg_recommend_architecture` | Recommend QSG security products |
| `qsg_get_trust_endpoints` | Get QSG verification links and signing keys |
| `qsg_get_release_attestation` | Get QSG release verification details |
| `qsg_evaluate_compliance_fit` | Evaluate products for buying and compliance needs |
| `qsg_get_xrpl_anchors` | Get public timestamp records |
| `qsg_verify_artifact` | Verify a software file |
| `qsg_create_xrp_quote` | Create a 15-minute payment quote |
| `qsg_verify_xrp_settlement` | Check an existing payment |

Send one JSON-RPC 2.0 object per POST to /mcp, with Content-Type: application/json. The maximum request size is 16384 bytes. Batch requests are not supported.

The agent cards at https://mcp.qsgcyber.com/.well-known/agent-card.json and https://quorumsealgroup.com/.well-known/agent-card.json point to the MCP endpoint. Use an MCP client.

## License

MIT License for this thin MCP bridge and registry manifests. Commercial Quorum Seal Group COTS software products remain proprietary.
