const currentReview={
  "service": "MarketNow",
  "artifact": "Bounded OWASP mapping review",
  "status": "limited_self_assessment",
  "reviewed_at": "2026-12-16",
  "standard": "https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet",
  "archive": "https://marketnow.site/api/owasp",
  "scope": "The 12 IDs are MarketNow's own mapping, not an official OWASP certification scheme. Results apply only to the named artifacts, methods and environments. No control is claimed fully implemented based on these checks.",
  "controls": [
    {
      "id": "OC-01",
      "status": "partially_verified",
      "finding": "Published npm 1.16.2 produced a stable fingerprint for an unchanged synthetic tool and detected a benign description change, in three fresh processes. No runtime pin enforcement tested.",
      "evidence": "https://www.npmjs.com/package/marketnow-mcp/v/1.16.2"
    },
    {
      "id": "OC-02",
      "status": "not_revalidated",
      "finding": "Least-privilege enforcement and capabilities were not verified end to end."
    },
    {
      "id": "OC-03",
      "status": "not_revalidated",
      "finding": "Current credential handling and log redaction were not independently tested."
    },
    {
      "id": "OC-04",
      "status": "not_revalidated",
      "finding": "Current command execution isolation and enforcement were not independently tested."
    },
    {
      "id": "OC-05",
      "status": "historical_evidence_only",
      "finding": "Pinned source uses signature verification over canonical data. Current issuer policy and deployment coverage were not established.",
      "evidence": "https://github.com/eddyflores100-lang/marketnow/blob/fedfaf2241ca55814a8c08f28f013303bdb865fb/aep-marketplace/api/atc.js"
    },
    {
      "id": "OC-06",
      "status": "historical_evidence_only",
      "finding": "Pinned historical revocation-list signature verified in three offline runs. That says nothing about current freshness or responder evidence.",
      "evidence": "https://github.com/eddyflores100-lang/marketnow/tree/fedfaf2241ca55814a8c08f28f013303bdb865fb/aep-marketplace/public/uta/revocations"
    },
    {
      "id": "OC-07",
      "status": "not_revalidated",
      "finding": "Current coverage of untrusted tool metadata and outputs was not independently tested."
    },
    {
      "id": "OC-08",
      "status": "not_revalidated",
      "finding": "A prior synthetic approval demonstration is not evidence that production sensitive actions require human approval."
    },
    {
      "id": "OC-09",
      "status": "not_revalidated",
      "finding": "Current completeness, persistence, and cryptographic coverage of execution audit records were not established."
    },
    {
      "id": "OC-10",
      "status": "partially_verified",
      "finding": "Published npm 1.16.2 returned structured results for search, details and recommendations; a harmless out-of-range limit returned structured INVALID_ARGUMENT in three runs. Other tools and the remote transport were not comprehensively tested.",
      "evidence": "https://github.com/alicelabs-llc/MARKETNOW/commit/b901c7ca9248f546755032e03272c628f974b73b"
    },
    {
      "id": "OC-11",
      "status": "not_revalidated",
      "finding": "No current supply-chain and SBOM completeness audit was performed."
    },
    {
      "id": "OC-12",
      "status": "partially_verified",
      "finding": "HTTPS and HSTS observed on the public MCP endpoint and the catalog and matrix routes. JSON and nosniff observed on the catalog and matrix routes. No current session-policy or complete header compliance claim.",
      "evidence": "https://marketnow.site/api/skills.json"
    }
  ],
  "summary": {
    "total": 12,
    "partially_verified": 3,
    "historical_evidence_only": 2,
    "not_revalidated": 7,
    "fully_validated": 0
  }
};
const report={
  "service": "MarketNow",
  "artifact": "MarketNow mapping to the OWASP MCP Security Cheat Sheet",
  "version": "1.0.1",
  "status": "historical",
  "generated_at": "2026-09-17",
  "source": "https://github.com/eddyflores100-lang/marketnow/blob/fedfaf2241ca55814a8c08f28f013303bdb865fb/aep-marketplace/public/api/owasp.json",
  "source_sha256": "deb435b3d55d7feb5d9721dbfbc7c9a124ca95691e34b9363e7f1e3780c89858",
  "scope": "MarketNow's own historical control mapping. Not a current assessment, not independent certification, and not a per-skill assessment.",
  "summary": {
    "total_controls": 12,
    "current_controls_revalidated": 0,
    "historical_reported": {
      "implemented": 10,
      "partial": 2
    }
  },
  "controls": [
    {
      "id": "OC-01",
      "name": "Verify tool descriptions haven't changed (tool poisoning / rug-pull detection)",
      "status": "not_revalidated",
      "historical_status": "implemented",
      "historical_implementation": "TFP-1.0 tool fingerprinting — SHA-256 over RFC 8785 JCS canonical tool definitions + manifest fingerprint + drift report (added/removed/changed)",
      "historical_evidence": "marketnow_fingerprint_tool (marketnow-mcp npm + /api/mcp hosted), pin_tool_surface / verify_tool_surface in @marketnow/cline-trust-plugin"
    },
    {
      "id": "OC-02",
      "name": "Capability declarations and least privilege",
      "status": "not_revalidated",
      "historical_status": "implemented",
      "historical_implementation": "Every skill carries an inferred capability manifest (filesystem / network / shell / credentials / process) and an ATC capabilities block; the interceptor enforces allow/deny lists (denyActions, allowHosts)",
      "historical_evidence": "ATC payload.capabilities in all 57 ledger cards; @marketnow/cline-trust-plugin config"
    },
    {
      "id": "OC-03",
      "name": "Credential and secret protection (env vars, key files)",
      "status": "not_revalidated",
      "historical_status": "implemented",
      "historical_implementation": "Pre-exec interceptor blocks credential-file access (.env, .aws/credentials, .ssh/id_rsa, .npmrc, .git-credentials) as path segments, case-insensitive; submissions with embedded secrets are rejected (critical severity)",
      "historical_evidence": "@marketnow/cline-trust-plugin R1; Sentinel submission scanner SECRET_PATTERNS"
    },
    {
      "id": "OC-04",
      "name": "Command injection / dangerous code execution",
      "status": "not_revalidated",
      "historical_status": "implemented",
      "historical_implementation": "L1.7 malware scan flags eval/exec/spawn/curl|sh/rm -rf patterns; recursive deletes are blocked at the interceptor before execution",
      "historical_evidence": "marketnow/aep-marketplace/lib/submit-core.mjs DANGEROUS_API; interceptor R2"
    },
    {
      "id": "OC-05",
      "name": "Server identity verification before trusting",
      "status": "not_revalidated",
      "historical_status": "implemented",
      "historical_implementation": "Agent Trust Cards (ATC/2.0): Ed25519 (RFC 8032) over RFC 8785 JCS payload, sha256 signed_payload_hash pre-check, CA key registry with rotation history",
      "historical_evidence": "GET /api/atc?action=verify; POST /api/trust {action:verify}; npm agent-trust-card; marketnow_verify_atc_spec / marketnow_verify_trust"
    },
    {
      "id": "OC-06",
      "name": "Revocation checking (fail-closed)",
      "status": "not_revalidated",
      "historical_status": "implemented",
      "historical_implementation": "Signed CRL (MNR-CRL-1.0) + OCSP-style per-subject responder with nonce anti-replay; UNKNOWN/ERROR/EXPIRED/REVOKED all answer recommendation DENY",
      "historical_evidence": "GET /api/crl, GET/POST /api/ocsp, /uta/revocations/{crl.json,registry-key.json} (registry key mn-revoc-002, rotated 2026-09-17)"
    },
    {
      "id": "OC-07",
      "name": "Prompt injection detection in tool metadata",
      "status": "not_revalidated",
      "historical_status": "implemented",
      "historical_implementation": "Sentinel L1 scans name/description/system prompts against 15 injection patterns (critical severity blocks publication); markdown/XSS in rendered fields is rejected since 2026-09-17",
      "historical_evidence": "lib/submit-core.mjs INJECTION_PATTERNS + MARKUP_PATTERNS; public submissions queue with findings"
    },
    {
      "id": "OC-08",
      "name": "Human-in-the-loop for sensitive actions",
      "status": "not_revalidated",
      "historical_status": "partial",
      "historical_implementation": "Interceptor supports requireApprovalAbove (e.g. spend_usd > 1) and emits signed audit receipts on DENY; adoption is opt-in per deployment",
      "historical_evidence": "@marketnow/cline-trust-plugin config.requireApprovalAbove"
    },
    {
      "id": "OC-09",
      "name": "Audit logging of tool-call decisions",
      "status": "not_revalidated",
      "historical_status": "implemented",
      "historical_implementation": "Append-only Merkle tree audit log of every interceptor decision (DENY + PERMIT) with receipts",
      "historical_evidence": "@marketnow/cline-trust-plugin get_audit_log"
    },
    {
      "id": "OC-10",
      "name": "Structured output and error taxonomy",
      "status": "not_revalidated",
      "historical_status": "implemented",
      "historical_implementation": "All 15 MCP tools return {content:[{type:text}], isError} with INVALID_ARGUMENT / NOT_FOUND / UNKNOWN_TOOL error codes; strict JSON-Schema input validation (type+enum+pattern+bounds)",
      "historical_evidence": "marketnow-mcp npm package (stdio) + /api/mcp (hosted)"
    },
    {
      "id": "OC-11",
      "name": "Supply chain / SBOM verification",
      "status": "not_revalidated",
      "historical_status": "partial",
      "historical_implementation": "npm audit clean (0 vulnerabilities) on own packages; L4 SBOM checks run on catalog packages batch-side; per-tarball L2 sandbox scans cover the top 2,868 npm targets",
      "historical_evidence": "scripts l4-sbom-check.py; certification-scans.json (2,808 scanned)"
    },
    {
      "id": "OC-12",
      "name": "Transport and session security",
      "status": "not_revalidated",
      "historical_status": "implemented",
      "historical_implementation": "Hosted MCP endpoint is HTTPS-only with HSTS, nosniff, X-Frame-Options DENY, no-store on API responses; CORS open by design (public, key-less trust data); JSON-RPC 2.0 envelopes strictly validated",
      "historical_evidence": "vercel.json headers; /api/mcp jsonrpc validation (since 1.12.0)"
    }
  ]
};
const hosts=new Set(['marketnow.site','www.marketnow.site']);
const paths=new Set(['/api/owasp','/api/owasp.json']);
function send(status,value,head,extra={}) {
 return new Response(head ? null : JSON.stringify(value),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':status===200?'public, max-age=300':'no-store','x-content-type-options':'nosniff',...extra}});
}
export default {fetch(req) {
 const u=new URL(req.url);
 const head=req.method==='HEAD';
 if(!hosts.has(u.hostname)||!paths.has(u.pathname)) return send(404,{error:'NOT_FOUND'},head);
 if(req.method!=='GET'&&!head) return send(405,{error:'METHOD_NOT_ALLOWED'},false,{allow:'GET, HEAD'});
 if([...u.searchParams.keys()].some(k=>k!=='compliance'&&k!=='review')) return send(400,{error:'UNSUPPORTED_QUERY',message:'Only the archived global mapping is provided. This is not a per-skill assessment.'},head);
 if(u.searchParams.has('review')) return send(200,currentReview,head);
 return send(200,{...report,current_review_url:'https://marketnow.site/api/owasp?review'},head);
}};
