// The only stored data is a daily count for a fixed combination of categories.
const origin='https://agentdrills.vercel.app'
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store','Vary':'Origin'}
const done=status=>new Response(null,{status,headers})
export default {async fetch(req,e){
 const url=new URL(req.url)
 if(url.pathname!=='/doctor/1.1.0'||url.search)return done(404)
 if(req.headers.get('Origin')!==origin)return done(403)
 if(req.method==='OPTIONS')return done(204)
 if(req.method!=='POST')return done(405)
 if(req.headers.get('Content-Type')!=='application/json')return done(415)
 const size=Number(req.headers.get('content-length'))
 if(!size||size>64)return done(413)
 try{
  const data=await req.json().catch(()=>null)
  if(!data||Object.keys(data).length!==2||!['es','zh','en'].includes(data.language)||
    !['better','same','worse'].includes(data.outcome))return done(400)
  // Limit total writes per location, without a visitor identifier.
  if(!(await e.LIMIT.limit({key:'doctor'})).success)return done(429)
  await e.DB.prepare(`INSERT INTO outcomes(day,version,language,outcome,votes)
    VALUES(date('now'),'1.1.0',?,?,1)
    ON CONFLICT(day,version,language,outcome) DO UPDATE SET votes=votes+1`)
    .bind(data.language,data.outcome).run()
  return done(204)
 }catch{return done(503)}
}}
