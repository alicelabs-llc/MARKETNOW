import {DatabaseSync} from 'node:sqlite';
import {createHash,randomUUID,verify,createPublicKey} from 'node:crypto';
function json(x,d=0){
 if(d>16) throw Error('deep input');
 if(x===null||typeof x==='boolean'||typeof x==='string'||Number.isSafeInteger(x))return x;
 if(Array.isArray(x))return x.map(y=>json(y,d+1));
 if(x&&[Object.prototype,null].includes(Object.getPrototypeOf(x))){
  const o=Object.create(null);for(const k of Object.keys(x).sort()){const p=Object.getOwnPropertyDescriptor(x,k);if(!Object.hasOwn(p,'value'))throw Error('descriptor');o[k]=json(p.value,d+1);}return o;
 }
 throw Error('invalid JSON');
}
const keyText=x=>typeof x==='string'&&x.length>0&&x.length<=200;
const body=x=>{const b=JSON.stringify(json(x));if(Buffer.byteLength(b)>65536)throw Error('oversized');return b;};
const hash=x=>createHash('sha256').update(body(x)).digest('hex');
export const signingBytes=x=>Buffer.from('marketnow/reviewer-approval/v1\n'+body(x));
export function openApprovalGate({file,enabled=false,tools=[],reviewers={},interceptor,authorize,execute,clock=Date.now,ttl=120000}){
 if(typeof file!=='string'||file===':memory:'||!file||!Number.isSafeInteger(ttl)||ttl<1||ttl>300000)throw Error('require persistent file and bounded TTL');
 const keyMap=new Map(Object.entries(reviewers).map(([k,v])=>{const p=createPublicKey(v);if(!keyText(k)||p.asymmetricKeyType!=='ed25519')throw Error('review key');return [k,p];}));
 if(enabled===true&&keyMap.size===0)throw Error('no configured reviewers');
 if(typeof interceptor?.check!=='function'||typeof authorize!=='function'||typeof execute!=='function')throw Error('dependencies');
 const protectedTools=new Set(tools);
 const db=new DatabaseSync(file,{timeout:3000});
 db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; CREATE TABLE IF NOT EXISTS approvals(id TEXT PRIMARY KEY, digest TEXT NOT NULL, expires INTEGER NOT NULL, state TEXT NOT NULL); CREATE TABLE IF NOT EXISTS audit(seq INTEGER PRIMARY KEY, at INTEGER NOT NULL, action_id TEXT, digest TEXT, verdict TEXT NOT NULL, reason TEXT NOT NULL, reviewer TEXT);');
 const get=db.prepare('SELECT * FROM approvals WHERE id=?');
 const initial=db.prepare("INSERT INTO approvals VALUES (?,?,?,'HOLD')");
 const review=db.prepare("UPDATE approvals SET state=?, expires=? WHERE id=? AND digest=? AND state='HOLD' AND expires>?");
 const consume=db.prepare("UPDATE approvals SET state='USED' WHERE id=? AND digest=? AND state='APPROVED' AND expires>?");
 const log=db.prepare('INSERT INTO audit(at,action_id,digest,verdict,reason,reviewer) VALUES(?,?,?,?,?,?)');
 function record(decision,reason,id=null,digest=null,who=null){log.run(clock(),id,digest,decision,reason,who);return {decision,reason,id,digest};}
 const deny=(reason,id=null,digest=null)=>({decision:'DENY',reason,id,digest});
 function tx(f){db.exec('BEGIN IMMEDIATE');try{const r=f();db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}}
 return {
  close:()=>db.close(),
  review({payload,signature}){
   try{
    const p=json(payload);if(!enabled||!p||!keyText(p.id)||!keyText(p.reviewer)||!['approve','refuse'].includes(p.decision)||!Number.isSafeInteger(p.issued)||!Number.isSafeInteger(p.expires)||p.issued>clock()||p.expires<=clock()||p.expires-p.issued>ttl||typeof signature!=='string'||!(/^[a-f0-9]{128}$/).test(signature))return deny('invalid_review');
    const key=keyMap.get(p.reviewer);
    if(!key||!verify(null,signingBytes(p),key,Buffer.from(signature,'hex')))return deny('unverified_reviewer');
    return tx(()=>{
     const row=get.get(p.id);if(!row||p.digest!==row.digest||p.expires>row.expires)return record('DENY','review_mismatch',p.id);
     const state=p.decision==='approve'?'APPROVED':'REFUSED';
     if(review.run(state,p.expires,p.id,p.digest,clock()).changes!==1)return record('DENY','review_unavailable',p.id,p.digest);
     return record(state,'signed_review',p.id,p.digest,p.reviewer);
    });
   }catch{return deny('review_unavailable');}
  },
  async invoke(req){
   let h=null,id=null;try{
    if(req.id!=null&&!keyText(req.id))return deny('invalid_id');id=req.id??null;
    const {tool,args,agent,principal,evidenceRef,target}=req.action;
    if(![tool,agent,principal,evidenceRef,target].every(keyText)||!args||typeof args!=='object'||Array.isArray(args))return deny('invalid_action');
    const a=json({tool,args,agent,principal,evidenceRef,target});h=hash(a);
    if((await interceptor.check(tool,structuredClone(a.args)))?.allowed!==true)return record('DENY','interceptor',id,h);
    const p=await authorize(structuredClone(a),json(req.authorization));
    if(p?.allowed!==true||p.agent!==agent||p.principal!==principal||p.evidenceRef!==evidenceRef||!Number.isSafeInteger(p.expiresAt)||p.expiresAt<=clock())return record('DENY','authorization',id,h);
    if(enabled===true&&protectedTools.has(tool)){
     if(!id)return tx(()=>{const n=randomUUID();initial.run(n,h,Math.min(clock()+ttl,p.expiresAt));return record('HOLD','human_review_required',n,h);});
     const proceed=tx(()=>{
      if(consume.run(id,h,clock()).changes!==1){const row=get.get(id);return record(row?.digest===h&&row.expires>clock()&&row.state==='HOLD'?'HOLD':'DENY','approval_not_available',id,h);}
      return record('DISPATCH','approval_consumed',id,h);
     });
     if(proceed.decision!=='DISPATCH')return proceed;
    }else if(id){return record('DENY','approval_not_applicable',id,h);}
    else {record('DISPATCH','authorized',null,h);}
    const data=await execute(structuredClone(a));
    return {...record('ALLOW','completed',id,h),data};
   }catch{return deny('failed_or_execution_outcome_unknown',id,h);}
  }
 };
}
