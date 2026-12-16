import assert from 'node:assert/strict';
import worker from './worker.mjs';
const payload=JSON.stringify([{id:'demo-listing',name:'Demo listing'}]);
const make=(mime='application/json')=>({size:Buffer.byteLength(payload),body:new Response(payload).body,httpEtag:'"demo-v1"',writeHttpMetadata:h=>h.set('content-type',mime)});
const keys=[];
const env={CATALOG:{get:async key=>{keys.push(key);return make();},head:async key=>{keys.push(key);return make();}}};
for(const host of ['marketnow.site','www.marketnow.site']){
 const url='https://'+host+'/api/skills.json';
 let res=await worker.fetch(new Request(url),env);assert.equal(res.status,200);assert.equal(await res.text(),payload);assert.equal(res.headers.get('etag'),'"demo-v1"');
 res=await worker.fetch(new Request(url,{method:'HEAD'}),env);assert.equal(res.status,200);assert.equal(await res.text(),'');
 res=await worker.fetch(new Request(url,{method:'POST'}),env);assert.equal(res.status,405);
 res=await worker.fetch(new Request(url),{CATALOG:{get:async()=>make('text/html')}});assert.equal(res.status,502);
 res=await worker.fetch(new Request(url),{CATALOG:{get:async()=>null}});assert.equal(res.status,503);
 res=await worker.fetch(new Request('https://'+host+'/api/search'),env);assert.equal(res.status,404);
}
assert.deepEqual(keys,Array(4).fill('api/skills-lite.json'));
console.log('Public catalog streaming, content-type validation and route scope passed');
