# MarketNow MCP Server

> **Security infrastructure for AI agents.** 15 MCP tools — all under the `marketnow_*` namespace — that let Claude Desktop, Cursor, Cline, Continue, LangChain, and LlamaIndex agents search the marketplace, verify trust, consume the OWASP compliance API, verify ANY Agent Trust Card against the ATC/1.0 spec, check revocation status, and fingerprint tool surfaces — with structured input schemas and error responses. Always inspect actual tool results and apply your own authorization policy.

[![npm version](https://img.shields.io/npm/v/marketnow-mcp.svg)](https://www.npmjs.com/package/marketnow-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue)](./LICENSE)
[![Docker](https://img.shields.io/badge/Docker-ghcr.io%2Falicelabs--llc%2Fmarketnow--mcp-2496ED?logo=docker&logoColor=white)](./../integrations/docker/README.md)
[Audit record (historical scope)](./AUDIT.md)

---

## Trust verification model (introduced in v1.11.0)

Agents do not read human documentation at runtime — they read the JSON-Schema returned by `tools/list`. v1.7.0 had `search_skills`, `get_skill`, etc., with no namespace prefix and several free-form string fields. That ambiguity caused LLM tool-call failures. v1.10.0 fixed that with **four golden rules** (see [`AUDIT.md`](./AUDIT.md)) and added the ATC/1.0 spec verifier.

**v1.11.0 closes the trust gap in `marketnow_verify_atc_spec`:**

- **TRUST mode is the default and it is fail-closed.** You MUST pass `ca_public_key` — a trusted CA key obtained OUT-OF-BAND from the issuer's official channel. Without it: `DENY` / `CONFIGURATION_ERROR`. Rationale: a malicious ATC can carry the very key that verifies its own signature, so the verifier no longer falls back to `atc.issuer.ca_public_key` on the trust path.
- **Revocation is enforced, not suggested.** If the card sets `revocation_check_required=true`, you must also pass `revocation_status` (a pre-fetched revocation list or a `{revoked:boolean}` status). No evidence → `DENY`. A mathematically valid signature on a revoked card never returns `valid:true`.
- **Self-described verification is a separate, explicit opt-in** (`mode:'self_described'`) for debugging/interop, labeled `trust_decision:'NOT_APPLICABLE'` with a loud warning — impossible to confuse with a trust decision.

| # | Rule | What changed |
|---|------|--------------|
| A | Deterministic tool names with `marketnow_` prefix | All 15 tools use the prefix |
| B | Intent-oriented descriptions (WHEN/WHY, not WHAT) | Every description rewritten |
| C | Strict JSON-Schema (`type` + `enum` + `pattern` + bounds) | Explicit constraints |
| D | Structured `{ content, isError }` responses with taxonomy | `INVALID_ARGUMENT` / `NOT_FOUND` / `UNKNOWN_TOOL` / `INTERNAL_ERROR` |
| E | Fail-closed trust verification (v1.11.0) | Trusted CA required · revocation evidence required · self-described mode clearly separated |

---

## Install

```bash
npm install -g marketnow-mcp
# or use without install:
npx -y marketnow-mcp
```

## Configuration

### Claude Desktop

`~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) or `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "marketnow": {
      "command": "npx",
      "args": ["-y", "marketnow-mcp"]
    }
  }
}
```

### Docker (runs the audited repo tree)

```bash
docker run -i --rm ghcr.io/alicelabs-llc/marketnow-mcp:1.16.2
```

Any MCP client that can spawn a Docker stdio process can use this. The
image is configured to build and undergo a handshake test in CI from this repository; verify the published tag and access before use
(`integrations/docker/README.md` has the full hardening model and the
one-time `docker login ghcr.io` note for private-package pulls). It is also
the payload for the Docker MCP Toolkit:

```bash
docker mcp gateway add --docker ghcr.io/alicelabs-llc/marketnow-mcp
```

### Cursor

This repo ships a project-level config — open the repo as your Cursor
workspace and `marketnow` appears under Settings → MCP:

- Config: [`.cursor/mcp.json`](./../.cursor/mcp.json)
- House rules for agents working on this repo: [`.cursor/rules/marketnow.mdc`](./../.cursor/rules/marketnow.mdc)
- Guide: [`integrations/cursor/README.md`](./../integrations/cursor/README.md)

### Cline

Paste the ready block from [`integrations/cline/cline_mcp_settings.json`](./../integrations/cline/cline_mcp_settings.json)
into Cline → MCP Servers → Configure. Docker and npx variants both live
there; read-only tools are pre-whitelisted in `autoApprove`. The repo also
ships [`.clinerules/`](./../.clinerules/) so Cline learns the house rules
(fail-closed security, version discipline) automatically when the workspace
is this repo. Guide: [`integrations/cline/README.md`](./../integrations/cline/README.md).

### VS Code / Continue / others

Same `mcpServers` block — add it under Settings → MCP, or your project's `.mcp.json`.

---

## Tools exposed (15, all `marketnow_*`)

| # | Tool | Purpose |
|---|------|---------|
| 1 | `marketnow_search_skills` | Search marketplace by query / category / price / sort |
| 2 | `marketnow_get_skill` | Full metadata for one skill by ID or slug |
| 3 | `marketnow_list_categories` | Marketplace taxonomy with live counts |
| 4 | `marketnow_get_manifest` | Marketplace metadata + security metrics (live values; see public statistics) |
| 5 | `marketnow_get_install_command` | `npx` install command for a skill |
| 6 | `marketnow_verify_trust` | Verify an Agent Trust Card (Ed25519, RFC 8032) |
| 7 | `marketnow_verify_receipt` | Verify a signed delivery proof (`rcpt_*`) |
| 8 | `marketnow_submit_skill` | Submit a GitHub repo to the marketplace (L1.5 + L1.7 sync, L2 queued) |
| 9 | `marketnow_mint_referral` | Mint `ref_xxxxxxxx` (5% commission on referred purchases) |
| 10 | `marketnow_lookup_referral` | Referral stats (clicks, installs, purchases, earnings) |
| 11 | `marketnow_recommend_skills` | AI-ranked recommendations for a natural-language task |
| 12 | `marketnow_get_owasp_compliance` | OWASP MCP Cheat Sheet (12 controls) + SHA-256 tool fingerprint + capability manifest (filesystem/network/shell/credentials/process) |
| 13 | `marketnow_verify_atc_spec` | **ATC/1.0 spec verifier (v1.11.0 — fail-closed trust model)** — accepts ANY Agent Trust Card (any issuer). Default TRUST mode: `ca_public_key` (out-of-band trusted CA) is REQUIRED — without it the result is DENY/CONFIGURATION_ERROR; if the card sets `revocation_check_required=true`, `revocation_status` evidence is REQUIRED — no evidence → DENY. `mode:'self_described'` (explicit opt-in) verifies the signature math against the card-embedded key and is labeled NOT a trust decision. Verifies all 8 required controls (ATC-001 through ATC-008) + `verification_mode`/`trust_decision` fields. Self-contained: `node:crypto` + RFC 8785 JCS + Ed25519 (RFC 8032). Makes this package the LIVE REFERENCE IMPLEMENTATION of the ATC/1.0 specification. |
| 14 | `marketnow_check_revocation` | Check revocation evidence where supported; follow the live tool schema. |
| 15 | `marketnow_fingerprint_tool` | Inspect the fingerprint of a tool surface; follow the live tool schema. |

### Strict inputSchema (Rule C in practice)

The following examples describe schema constraints; consult the current tool schema. Input parameters declare `type` + `description`, plus one of:

- **`enum`** on categorical fields — `category` (11 known values), `sort_by` (5), `sort_order` (2)
- **`pattern`** on IDs — `skill_id`, `card_id`, `receipt_id`, `ref_code`, `agent_id`, `repo_url`
- **`minimum`/`maximum`** on numerics — `limit` (1–50), `max_price` (0–1000)
- **`minLength`/`maxLength`** on free-text — `task` (3–300 chars)

Runtime validates every pattern with the same regex declared in the schema — no schema/runtime drift.

### Structured error envelope (Rule D in practice)

```js
// SUCCESS
{ content: [{ type: 'text', text: JSON.stringify({ success: true, ... }) }] }

// FAILURE — never throws into the agent loop
{
  isError: true,
  content: [{
    type: 'text',
    text: JSON.stringify({
      success: false,
      error: 'INVALID_ARGUMENT',   // or NOT_FOUND / UNKNOWN_TOOL / INTERNAL_ERROR
      tool: 'marketnow_get_skill',
      message: 'Invalid skill_id: must match /^[a-z0-9-]+$/i ...',
      hint: 'Re-read the inputSchema for this tool from ListTools response.'
    })
  }]
}
```

The server returns contextual error information including `err.message` + `err.code` + a contextual hint.

---

## Example: agent-side usage (illustrative; use live tools/list schemas)

After the MCP config is loaded, ask Claude:

- *"Find me a skill to scrape websites and extract prices"*
  → Claude calls `marketnow_search_skills` with `query="scrape websites extract prices"`
- *"Show me all skills in the Security category, sorted by Sentinel score"*
  → Claude calls `marketnow_search_skills` with `category="Security"`, `sort_by="sentinel_desc"`
- *"Verify the ATC for the agent that published this skill"*
  → Claude calls `marketnow_verify_trust` with `card_id="ATC-2026-7777670"`
- *"What OWASP MCP controls does this skill comply with? Does it touch the filesystem?"*
  → Claude calls `marketnow_get_owasp_compliance` with `skill_id="mn-gen-00003"`
- *"Verify this ATC from a third-party CA against the open ATC/1.0 spec"*
  → Claude calls `marketnow_verify_atc_spec` with `atc={...the card envelope...}` — returns per-control pass/fail + signature verification result

---

## How it works

The server fetches `https://marketnow.site/api/skills.json` (cached 1 hour) and proxies reads to the public MarketNow REST API. Read operations are documented as not requiring an API key. Mutating or sensitive operations have separate requirements; review the live schema and endpoint policies first.

- **No API key** for reads
- **1-hour cache** on the skill catalog
- **Strict JSON-Schema** on every tool (Rule C)
- **`isError: true`** on every failure path (Rule D)

---

## Pricing and availability

The MCP package is free to install. Consult the live marketplace and the current tool schemas for availability, permissions and any charges that apply to hosted actions. Catalog counts and commercial offers can change; refer to the [live statistics](https://www.marketnow.site/api/stats.json) instead of the historical count.

---

## Audit

The historical self-audit covers its documented version and scope; it is not an independent certification of later releases. The checklist, smoke-test commands and historical change log are in [`AUDIT.md`](./AUDIT.md). It ships inside the npm tarball.

---

## Links

- **Website:** https://marketnow.site
- **GitHub:** https://github.com/alicelabs-llc/MARKETNOW
- **npm:** https://www.npmjs.com/package/marketnow-mcp
- **Audit:** https://marketnow.site/api/audit-report.json
- **OWASP compliance:** https://marketnow.site/api/owasp
- **Trust API:** https://marketnow.site/api/trust-score
- **Interceptor:** https://marketnow.site/api/interceptor
- **ATC CA key:** https://marketnow.site/api/atc?action=ca-key

---

## License

The npm package declares MIT and includes its own [LICENSE](./LICENSE). The broader repository has a [separate proprietary license](../LICENSE); the package notice does not extend to unrelated proprietary components. For questions about license scope: legal@alicelabs.site

Built by AliceLabs LLC (Wyoming, USA) — founder Edison Flores.
