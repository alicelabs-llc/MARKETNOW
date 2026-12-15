import {openApprovalGate,signingBytes} from '../durable-approval.mjs';
import {generateKeyPairSync,sign} from 'node:crypto';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import interceptor from '@marketnow/cline-trust-plugin';
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET')return res.status(405).json({error:'method_not_allowed'});
 const dir=mkdtempSync(join(tmpdir(),'marketnow-demo-'));const f=join(dir,'demo.sqlite'),k=generateKeyPairSync('ed25519');let g,dispatches=0;
 const tool='demo.invoice.review';
 const action={tool,args:{invoice:'DEMO-1',currency:'USD',amount:4500,destination:'mock-vendor'},agent:'test-agent',principal:'test-tenant',evidenceRef:'test-evidence',target:'in-memory-simulator'};
 const opts={file:f,enabled:true,tools:[tool],reviewers:{'simulated-reviewer':k.publicKey.export({type:'spki',format:'pem'})},interceptor,authorize:async a=>({allowed:true,agent:a.agent,principal:a.principal,evidenceRef:a.evidenceRef,expiresAt:Date.now()+300000}),execute:async()=>++dispatches};
 try{
  g=openApprovalGate(opts);
  const invoke=(id,a=action)=>g.invoke({id,action:a,authorization:{}});
  const hold=await invoke();
  const issued=Date.now();
  const payload={id:hold.id,digest:hold.digest,reviewer:'simulated-reviewer',decision:'approve',issued,expires:issued+60000};
  const reviewed=g.review({payload,signature:sign(null,signingBytes(payload),k.privateKey).toString('hex')});
  const changed=await invoke(hold.id,{...action,args:{...action.args,destination:'another-mock-vendor'}});
  const first=await invoke(hold.id);
  g.close();g=null;g=openApprovalGate(opts);
  const retry=await invoke(hold.id);
  const ok=hold.decision==='HOLD'&&reviewed.decision==='APPROVED'&&changed.decision==='DENY'&&first.decision==='ALLOW'&&retry.decision==='DENY'&&dispatches===1;
  return res.status(ok?200:500).json({mode:'simulation-only',ok,hold:hold.decision,review:reviewed.decision,changed:changed.decision,first:first.decision,reopen:retry.decision,simulatedDispatches:dispatches,realPayments:0});
 }catch{return res.status(500).json({mode:'simulation-only',ok:false});}
 finally{if(g)g.close();rmSync(dir,{recursive:true,force:true});}
}
