import assert from 'node:assert/strict'; import w from './worker.mjs';
for(const h of ['marketnow.site','www.marketnow.site']) for(const p of ['/api/owasp','/api/owasp.json']) {
 const url='https://'+h+p;
 const r=await w.fetch(new Request(url));
 assert.equal(r.status,200); assert.match(r.headers.get('content-type'), /^application\/json/);
 const x=await r.json(); assert.equal(x.status,'historical'); assert.equal(x.generated_at,'2026-09-17');
 assert.equal(x.controls.length,12); assert.equal(new Set(x.controls.map(y=>y.id)).size,12);
 assert.equal(x.controls.filter(y=>y.historical_status==='implemented').length,x.summary.historical_reported.implemented);
 assert.equal(x.summary.current_controls_revalidated,0);
 assert.ok(x.controls.every(y=>y.status==='not_revalidated'));
 assert.equal((await w.fetch(new Request(url+'?compliance'))).status,200);
 assert.equal((await w.fetch(new Request(url+'?fingerprint=sample'))).status,400);
 const head=await w.fetch(new Request(url,{method:'HEAD'})); assert.equal(head.status,200); assert.equal(await head.text(),'');
 assert.equal((await w.fetch(new Request(url,{method:'POST'}))).status,405);
 assert.equal((await w.fetch(new Request('https://'+h+'/api/categories.json'))).status,404);
} console.log('Archive provenance, 12 controls, response shape and route guards OK');
