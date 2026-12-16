import assert from 'node:assert/strict';import worker from './worker.mjs';
for (const host of ['marketnow.site','www.marketnow.site']) { const url='https://'+host+'/api/owasp';
const arc=await worker.fetch(new Request(url)); assert.equal(arc.status,200); const a=await arc.json(); assert.equal(a.status,'historical'); assert.equal(a.controls.length,12); assert.ok(a.current_review_url.endsWith('?review'));
const rr=await worker.fetch(new Request(url+'?review'));assert.equal(rr.status,200);const r=await rr.json();assert.equal(r.status,'limited_self_assessment');assert.equal(r.summary.fully_validated,0);assert.equal(r.summary.partially_verified+r.summary.historical_evidence_only+r.summary.not_revalidated,r.summary.total);assert.equal(r.controls.length,12);assert.equal(new Set(r.controls.map(x=>x.id)).size,12);
assert.equal((await worker.fetch(new Request(url+'?fingerprint=mock'))).status,400);
assert.equal((await worker.fetch(new Request(url+'?review',{method:'POST'}))).status,405);
}console.log('Archive compatibility and all 12 bounded review rows passed');
