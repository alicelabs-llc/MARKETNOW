# MarketNow Sentinel: authenticated QA

This worker exercises one **synthetic** invoice through the real Access identity and the shared QA store. The action is generated inside the worker; it does not accept invoice data or connect to a payment provider. Do not deploy this harness as the production approval application.

## Reproduce locally

```sh
cd labs/signed-approval
npm ci
node --test durable.test.mjs access.test.mjs qa-live.test.mjs
```

The QA-only worker uses `qa-live-worker.mjs`, packaged as a browser-target ESM bundle. Keep only the pilot hostname in Cloudflare Access, allowlist the exact reviewer, bind the dedicated QA D1 store after applying `d1-approval.sql`, and configure the issuer, audience, origin and reviewer subjects described in `REVIEW-INTEGRATION.md`. Store the reviewer-tag key as a Worker secret. Set the review flag to false to disable execution; don't remove Access protection. Never copy production credentials, bindings, or invoice data into QA.

## Verify

Sign in to the protected QA hostname and run the synthetic invoice. Expect HOLD before approval, denial for the changed digest, exactly one successful consumption from two simultaneous attempts, rejection of a later retry, and zero actual payments. Confirm HOLD → APPROVED → USED for each returned ID in the QA audit log. The exact issuer, reviewer identity and secrets belong in deployment configuration, not the repository.
