# Quorum Seal Group — Read-Only Verification & Procurement MCP (`qsg-verify-mcp`)

Stateless, zero-authentication **Model Context Protocol (MCP)** server and thin Node.js stdio bridge for **Quorum Seal Group (QSG)** — an offline-first cybersecurity and air-gap custody COTS vendor.

- **Hosted Remote MCP Endpoint (Streamable HTTP):** `https://mcp.qsgcyber.com/mcp`
- **MCP Discovery Manifest:** `https://mcp.qsgcyber.com/.well-known/mcp.json`
- **Agentic Security Authority Hub:** `https://quorumsealgroup.com/agentic-security/`
- **Independent Verification Mirror:** `https://verify.qsgcyber.com/`
- **Storefront & Self-Serve Checkout:** `https://quorumsealgroup.com/pricing/`

---

## Quick Connect

### Option 1: Direct Remote Streamable HTTP (Recommended — Cursor, Windsurf, Standard MCP Clients)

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

## Read-Only MCP Tools

| Tool | Inputs | Purpose |
| --- | --- | --- |
| `qsg_list_catalog` | `product_family?`, `max_price_usd?`, `gpc_eligible_only?`, `query?` | List matching SKUs from live `quorumsealgroup.com/catalog.json` with exact USD prices, Stripe checkout URLs, Direct XRP (-1.5%) notes, and FAR 2.101 flags. |
| `qsg_get_sku` | `sku` (required) | Retrieve full commercial metadata, SHA-256 archive digest binding, final-sale and verified-receipt replacement terms, and self-serve checkout links for one SKU. |
| `qsg_verify_release_digest` | `sha256` (required), `archive?`, `product?` | Validate a 64-character hex SHA-256 digest against live pinned archives on `verify.qsgcyber.com/releases.json`, including the free Sample Evidence Pack. |
| `qsg_check_federal_eligibility` | `threshold_usd?` (default `15000`), `use_case?` | Return FAR 2.101 micro-purchase eligible COTS SKUs under the threshold, Government Purchase Card (GPC) terms, `gpc.qsgcyber.com` checklist URL, and `federal@quorumsealgroup.com` contact. |
| `qsg_recommend_architecture` | `environment` (required), `team_size?` | Recommend a QSG offline, fail-closed control stack (`Watchdog`, `AgentCage`, `ModelSeal`, `DepFreeze`, `BuildGate`, `Evidence Vault`, `SealSign`, or `Full 7-Product Enclave Suite`) with exact live SKUs and checkout links. |
| `qsg_get_release_attestation` | `release_name?`, `sha256?` | Fetch live release attestations from `verify.qsgcyber.com/releases.json` cross-checked against `SHA256SUMS.txt`, including hybrid Ed25519 + NIST FIPS 204 ML-DSA-65 / dual-hash policy metadata and copy-pasteable offline verification commands. |
| `qsg_evaluate_compliance_fit` | `environment` (required), `seat_count?`, `os?`, `compliance_frameworks?` | Deterministic plain-English procurement brief mapping environment, seat count, OS, and frameworks (NIST 800-171, DFARS 252.204-7012, CMMC, zero-telemetry) to live SKUs, FAR 2.101 `$15,000` / `$25,000` micro-purchase checks, offline verification steps, and Stripe + XRP (-1.5%) checkout paths. |
| `qsg_get_trust_endpoints` | *(none)* | Return all verified QSG discovery, OpenAPI, catalog, verification mirror, GPC brief, preflight, boundary proof, and RFC 9116 `security.txt` URLs. |

---

## Security & Read-Only Boundary

- **100% Read-Only & Stateless:** Every tool reads only public, static JSON manifests (`quorumsealgroup.com/catalog.json` and `verify.qsgcyber.com/releases.json`).
- **Zero Remote Execution:** No user code execution, no backend state mutation, no authentication secrets, and zero telemetry.
- **Zero Proprietary IP Exposure:** Commercial COTS binaries and internal detection mechanics are never exposed through this server. Paid software is distributed strictly through self-serve Stripe or Direct XRP checkout at [quorumsealgroup.com/pricing/](https://quorumsealgroup.com/pricing/).
- **Highest Standards Policy:** QSG commercial releases use hybrid post-quantum signing (Ed25519 + NIST FIPS 204 ML-DSA-65), dual SHA-256 + SHA-512 hashing, fail-closed verification, and zero cloud telemetry.
- **Vulnerability Disclosure:** See [/.well-known/security.txt](https://mcp.qsgcyber.com/.well-known/security.txt) (`security@quorumsealgroup.com`).

---

## License

MIT License for this thin read-only MCP bridge and registry manifests. Commercial Quorum Seal Group COTS software products remain proprietary.
