# MarketNow — Trust infrastructure for AI agents

**Discover MCP tools. Inspect their permissions and provenance. Verify trust evidence before acting.**

[![npm version](https://img.shields.io/npm/v/marketnow-mcp)](https://www.npmjs.com/package/marketnow-mcp)
[![npm downloads](https://img.shields.io/npm/dm/marketnow-mcp)](https://www.npmjs.com/package/marketnow-mcp)
[![MCP package: MIT](https://img.shields.io/badge/MCP%20package-MIT-blue)](mcp-server/LICENSE)
[![GitHub stars](https://img.shields.io/github/stars/alicelabs-llc/MARKETNOW?style=social)](https://github.com/alicelabs-llc/MARKETNOW/stargazers)

[Explore the marketplace](https://marketnow.site) · [Live status](https://status.marketnow.site) · [Package documentation](mcp-server/README.md) · [MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.alicelabs-llc%2Fmarketnow/versions/1.16.2) · [Español](README.es.md) · [Report an issue](https://github.com/alicelabs-llc/MARKETNOW/issues)

MarketNow connects a hosted MCP service, a searchable tool catalog, security screening, and cryptographic trust verification. It helps developers and agents make an informed decision **before installing a third-party tool**, instead of treating discovery or a valid signature as authorization.

## Try it in under a minute

**Browse without installing anything:** open the [marketplace](https://marketnow.site), search for a concrete capability such as issue tracking, and inspect the listing's provenance, security evidence and installation instructions.

**Connect an MCP client:** choose a transport supported by your client.

| Remote · Streamable HTTP | Local · stdio |
| --- | --- |
| `https://marketnow.site/api/mcp` | `npx -y marketnow-mcp` |
| No local package installation required | Node.js 18+ required; starts an MCP process |

For Claude Desktop or another stdio client, add the following configuration:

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

For a compatible remote client, use its Streamable HTTP configuration and the endpoint above. See the [client integration guides](integrations/) for client-specific details.

**Example request:** “Find a tool that can query PostgreSQL. Show its provenance, relevant security evidence and installation instructions, but do not install it.”

An agent can use the following read-only tool sequence:

```json
{"name":"marketnow_search_skills","arguments":{"query":"query postgres","limit":5}}
```

Choose an actual returned skill ID, then look up its metadata with `marketnow_get_skill`. Review capabilities and the evidence before requesting installation instructions. No automatic installation is necessary.

## How the decision flow works

```mermaid
flowchart LR
  A["AI agent or developer"] --> B["MarketNow MCP"]
  B --> C["Search and inspect catalog"]
  C --> D["Review provenance and security evidence"]
  D --> E["Verify signed evidence when available"]
  E --> F{"Authorize in your own policy?"}
  F -->|Yes| G["Install separately with reviewed permissions"]
  F -->|No or unknown| H["Stop / investigate"]
```

The diagram is conceptual. MarketNow supplies evidence; it does not replace the caller's authorization policy.

## What is in the system?

| Capability | Purpose |
| --- | --- |
| Discovery | Search and compare MCP-compatible skills and inspect installation metadata. |
| Sentinel | Security screening and version-specific findings; an indexed record is not proof of a clean runtime. |
| Agent Trust Cards (ATC) | Verify signatures and trust controls against an independently obtained trusted CA key, with revocation evidence where required. |
| Tool fingerprints | Inspect a tool capability surface and detectable changes. |
| Signed receipts | Verify evidence associated with delivery or other supported actions. |

The package exposes 15 namespaced MCP tools. The [package README](mcp-server/README.md) lists all tools and transport details. The hosted endpoint `https://marketnow.site/api/mcp` reports `serverInfo.version: 4.0.0` (version consistency gate); this is separate from the local npm package version **1.16.2**. The hosted service and npm/Docker release have separate version cycles. Check the live handshake for the current hosted version.

## Verified quickstart

On 2026-12-22 we installed the **published** npm package `marketnow-mcp@1.16.2` in an isolated temporary environment and performed a stdio JSON-RPC handshake:

```text
initialize: marketnow 1.16.2
tools/list: 15 tools
first: marketnow_search_skills
last:  marketnow_fingerprint_tool
Result: PASS
```

This verifies installation and discovery of tools, not successful execution of every tool or the hosted endpoint. See [GitHub Actions](.github/workflows/) for repository tests.

For current catalog size and audit counts, consult the [public statistics API](https://www.marketnow.site/api/stats.json). The npm package received [1,263 downloads](https://api.npmjs.org/downloads/point/2026-11-22:2026-12-21/marketnow-mcp) from 2026-11-22 through 2026-12-21. Downloads are not unique users, active agents or verified customer installations.

## Architecture and developer navigation

| Where | What to read or use |
| --- | --- |
| [mcp-server/](mcp-server/) | npm MCP server, tool schemas, trust verification, installation and tests |
| [atc-sdk/](atc-sdk/), [atc-python/](atc-python/), [atc-rust/](atc-rust/) | Agent Trust Card SDK and language implementations |
| [integrations/](integrations/) | Cline, Cursor, Docker and other client configuration |
| [docs/](docs/) | Protocol documentation, examples and evidence |
| [scripts/](scripts/) | Repository validation and maintenance scripts |
| [universal-trust-adapter](https://github.com/alicelabs-llc/universal-trust-adapter) | ATC/1.0 protocol and trust adapters |
| [marketplace site](https://github.com/eddyflores100-lang/marketnow) | Catalog frontend and publication pipelines |
| [marketnow-submissions](https://github.com/alicelabs-llc/marketnow-submissions) | Public submission queue |
| [status](https://status.marketnow.site) | Hosted service availability |

To run the package from source, consult component-specific requirements:

```bash
cd mcp-server
npm install
npm test
npm start
```

The Docker instructions, including requirements for accessing the image, are in [integrations/docker](integrations/docker/README.md). Check the currently published tag before production use.

## Trust, limits, and security

- A signature can be mathematically valid without proving that the issuer should be trusted.
- In trust mode, use a trusted CA key obtained outside the card and verify revocation evidence when required. Self-described verification is not a trust decision.
- Review results against the exact package version and your own policy. Never rely solely on a score, listing or certificate.
- For private security reports, contact [support@alicelabs.site](mailto:support@alicelabs.site); do not publish credentials or exploit details in an issue. See [audit record](mcp-server/AUDIT.md) and [verification log](mcp-server/VERIFICATION-LOG.md) for scope and methodology.
- [Contributions](CONTRIBUTING.md) are welcome, subject to the applicable contribution and license terms.

## Licensing

This is a mixed-license repository. The `marketnow-mcp` npm package declares MIT and ships [mcp-server/LICENSE](mcp-server/LICENSE). The root repository has a separate [proprietary license](LICENSE) for the broader codebase. These notices must be read in their respective scopes; this README does not grant extra rights, change terms, or authorize reuse of proprietary components. For questions about scope or commercial licensing: [legal@alicelabs.site](mailto:legal@alicelabs.site).

---

**Built by AliceLabs LLC.** If the search, verification workflow or package helps you, [star MarketNow on GitHub](https://github.com/alicelabs-llc/MARKETNOW) so you can follow its development.