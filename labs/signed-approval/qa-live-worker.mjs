import {createReviewerVerifier,makeD1ApprovalStore} from './access-approval.mjs';
import {makeReviewerRoute} from './review-route.mjs';
const head={'cache-control':'no-store','x-content-type-options':'nosniff'};
const j=(data,status=200)=>Response.json(data,{status,headers:head});
const page='<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>MarketNow · Revisión QA</title><main><h1>MarketNow · Revisión QA</h1><p>La prueba usa una factura ficticia de 45,00 USD. No hay conexión con cuentas bancarias ni servicios de pago.</p><button id="run">Probar factura ficticia</button><pre id="result" aria-live="polite"></pre></main><script src="/demo.js" defer></script></html>';
const script="document.getElementById('run').addEventListener('click',async e=>{const b=e.currentTarget,o=document.getElementById('result');b.disabled=true;o.textContent='Probando…';try{const r=await fetch('/api/simular',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});o.textContent=JSON.stringify(await r.json(),null,2)}catch{o.textContent='No se recibió un resultado verificable.'}finally{b.disabled=false}});";
export async function executeSynthetic({req,env,store,review,newId=()=>crypto.randomUUID(),now=Date.now}){
 const id='qa-live-'+newId();
 const f=JSON.stringify({id,cents:4500,to:'Proveedor ficticio',currency:'USD'});
 const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
 const h=await hash(f), changed=await hash(f.replace('Proveedor ficticio','Otro proveedor'));
 if(!await store.create(id,h,now()+120000))return j({error:'fixture_not_created'},503);
 const before=await store.consume(id,h);
 if(before)return j({error:'unexpected_preapproval'},500);
 const approved=await review(new Request(env.APPROVAL_REVIEW_ORIGIN+'/api/revisar',{method:'POST',headers:{'Origin':env.APPROVAL_REVIEW_ORIGIN,'Content-Type':'application/json','CF-Access-JWT-Assertion':req.headers.get('cf-access-jwt-assertion')??''},body:JSON.stringify({id,digest:h,decision:'approve'})}));
 if(approved.status!==200)return j({error:'approval_not_recorded'},approved.status);
 const altered=await store.consume(id,changed);
 if(altered)return j({error:'unexpected_altered_acceptance'},500);
 const results=await Promise.all([store.consume(id,h),store.consume(id,h)]);
 const dispatched=results.filter(Boolean).length;
 const replay=await store.consume(id,h);
 return j({id,modo:'solo-simulación',sinAprobacion:before?'permitido':'bloqueado',aprobada:true,facturaCambiada:altered?'permitida':'bloqueada',consumos:dispatched,reintento:replay?'permitido':'bloqueado',pagosReales:0},dispatched===1&&!replay?200:500);
}
export function buildWorker({verifier=createReviewerVerifier,storeFactory=makeD1ApprovalStore,reviewFactory=makeReviewerRoute}={}){
 const contexts=new WeakMap();
 return {async fetch(req,env){
 const u=new URL(req.url);
 if(u.origin!==env.APPROVAL_REVIEW_ORIGIN)return j({error:'not_found'},404);
 if(!['/','/demo.js','/api/simular'].includes(u.pathname))return j({error:'not_found'},404);
 if(req.method!==(u.pathname==='/api/simular'?'POST':'GET'))return j({error:'method_not_allowed'},405);
 const extra={'content-security-policy':"default-src 'none'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'"};
 if(u.pathname==='/')return new Response(page,{headers:{...head,...extra,'content-type':'text/html; charset=utf-8'}});
 if(u.pathname==='/demo.js')return new Response(script,{headers:{...head,'content-type':'text/javascript; charset=utf-8'}});
 if(env.APPROVAL_REVIEW_ENABLED!=='true')return j({error:'disabled'},503);
 if(req.headers.get('origin')!==u.origin||req.headers.get('content-type')!=='application/json')return j({error:'not_allowed'},403);
 let ctx=contexts.get(env);
 if(!ctx){ctx={};contexts.set(env,ctx);}
 try{
 ctx.verify??=verifier({issuer:env.APPROVAL_ACCESS_ISSUER,audience:env.APPROVAL_ACCESS_AUD,reviewerSubjects:JSON.parse(env.APPROVAL_REVIEWER_SUBJECTS)});
 await ctx.verify(req.headers.get('cf-access-jwt-assertion'));
 }catch{return j({error:'reviewer_not_verified'},403);}
 try{
 ctx.stored??=storeFactory(env.APPROVAL_DB,{reviewerTagSecret:env.APPROVAL_REVIEWER_TAG_SECRET});
 ctx.review??=reviewFactory(env);
 return await executeSynthetic({req,env,store:ctx.stored,review:ctx.review});
 }catch{return j({error:'test_unavailable'},503);}
 }};
}
export default buildWorker();
