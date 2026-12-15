import test from 'node:test';
import assert from 'node:assert/strict';
import {buildWorker,executeSynthetic} from './qa-live-worker.mjs';

const origin='https://qa.example.org';
const env={APPROVAL_REVIEW_ORIGIN:origin,APPROVAL_REVIEW_ENABLED:'true',APPROVAL_REVIEWER_SUBJECTS:'["owner"]'};
const auth=originValue=>new Request(origin+'/api/simular',{method:'POST',headers:{origin:originValue,'Content-Type':'application/json','CF-Access-JWT-Assertion':'demo-token','X-Never-Forward':'must-be-dropped'},body:'{}'});
function fixtures({decline=false}={}){
 let state='',digest='',reviewCount=0;
 const store={async create(_id,h){digest=h;state='HOLD';return true;},async consume(_id,h){if(h!==digest||state!=='APPROVED')return false;state='USED';return true;}};
 const review=async req=>{reviewCount++;assert.equal(req.headers.get('x-never-forward'),null);assert.equal(req.headers.get('origin'),origin);assert.equal(req.headers.get('cf-access-jwt-assertion'),'demo-token');const body=await req.json();assert.equal(body.digest,digest);if(decline)return new Response(null,{status:403});state='APPROVED';return new Response(null,{status:200});};
 return {store,review,state:()=>state,reviewCount:()=>reviewCount};
}
test('synthetic fixture holds, uses the approval once, rejects changed digest and replay',async()=>{
 const fix=fixtures();const r=await executeSynthetic({req:auth(origin),env,...fix,newId:()=> 'fixed-smoke-test'});
 assert.equal(r.status,200);assert.deepEqual(await r.json(),{id:'qa-live-fixed-smoke-test',modo:'solo-simulación',sinAprobacion:'bloqueado',aprobada:true,facturaCambiada:'bloqueada',consumos:1,reintento:'bloqueado',pagosReales:0});assert.equal(fix.state(),'USED');
});
test('denial never consumes the synthetic approval',async()=>{
 const fix=fixtures({decline:true});const r=await executeSynthetic({req:auth(origin),env,...fix});
 assert.equal(r.status,403);assert.equal(fix.state(),'HOLD');assert.equal(fix.reviewCount(),1);
});
test('QA surface rejects cross-origin, wrong method, direct review and disabled flag',async()=>{
 const w=buildWorker();assert.equal((await w.fetch(auth('https://elsewhere.example'),env)).status,403);
 assert.equal((await w.fetch(new Request(origin+'/api/simular'),env)).status,405);
 assert.equal((await w.fetch(new Request(origin+'/api/revisar'),env)).status,404);
 assert.equal((await w.fetch(auth(origin),{...env,APPROVAL_REVIEW_ENABLED:'false'})).status,503);
});
test('cached authentication does not cross isolated runtime configurations',async()=>{
 const fix=fixtures();const w=buildWorker({verifier:({reviewerSubjects})=>async token=>{if(token!=='demo-token'||!reviewerSubjects.includes('owner'))throw Error('denied');},storeFactory:()=>fix.store,reviewFactory:()=>fix.review});
 assert.equal((await w.fetch(auth(origin),env)).status,200);
 assert.equal((await w.fetch(auth(origin),{...env,APPROVAL_REVIEWER_SUBJECTS:'["other"]'})).status,403);
 assert.equal(fix.reviewCount(),1);
});
