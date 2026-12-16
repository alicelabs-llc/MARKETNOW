const KEY='api/skills-lite.json';
const hosts=new Set(['marketnow.site','www.marketnow.site']);
function error(code,status,extra={}) {return Response.json({error:code},{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff',...extra}});}
export default {async fetch(req,env) {
  const url=new URL(req.url);
  if(!hosts.has(url.hostname)||url.pathname!=='/api/skills.json') return error('NOT_FOUND',404);
  const head=req.method==='HEAD';
  if(req.method!=='GET'&&!head)return error('METHOD_NOT_ALLOWED',405,{allow:'GET, HEAD'});
  let obj;
  try { obj=await (head?env.CATALOG.head(KEY):env.CATALOG.get(KEY)); } catch {return error('CATALOG_UNAVAILABLE',503);}
  if(!obj||!obj.size||(!head&&!obj.body))return error('CATALOG_UNAVAILABLE',503);
  const headers=new Headers(); obj.writeHttpMetadata(headers);
  if(!/^application\/json(?:\s*;|$)/i.test(headers.get('content-type')||''))return error('CATALOG_INVALID_FORMAT',502);
  headers.set('cache-control','public, max-age=300');
  headers.set('access-control-allow-origin','*');
  headers.set('x-content-type-options','nosniff');
  headers.set('etag',obj.httpEtag);
  headers.delete('content-disposition');
  if (head) headers.set('content-length',String(obj.size));
  return new Response(head?null:obj.body,{status:200,headers,encodeBody:headers.has('content-encoding')?'manual':'automatic'});
}};
