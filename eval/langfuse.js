import {randomBytes} from 'node:crypto'
// CI only. Export test aggregates, never examples, source, paths or visitor events.
export async function publish(summary,start,env,send=fetch){
 const host=env.LANGFUSE_BASE_URL
 if(!['https://cloud.langfuse.com','https://us.cloud.langfuse.com','https://jp.cloud.langfuse.com'].includes(host))throw Error('Unsupported Langfuse region')
 const {LANGFUSE_PUBLIC_KEY:pub,LANGFUSE_SECRET_KEY:secret,GITHUB_SHA:commit}=env
 if(!pub||!secret||!/^[a-f0-9]{40,64}$/.test(commit))throw Error('Missing Langfuse project credentials or version')
 const headers={'Content-Type':'application/json',Authorization:'Basic '+Buffer.from(pub+':'+secret).toString('base64')}
 async function post(path,payload){
  const res=await send(host+'/api/public/'+path,{method:'POST',headers,body:JSON.stringify(payload),redirect:'error',signal:AbortSignal.timeout(12000)})
  if(!res.ok)throw Error('Langfuse HTTP '+res.status)
  const data=await res.json()
  if(data.partialSuccess?.rejectedSpans>0||data.errors?.length)throw Error('Incomplete ingestion')
 }
 const dataset=summary.dataset==='doctor-transfer-v1'?'doctor-transfer-v1':'doctor-synthetic-v1'
 const traceId=randomBytes(16).toString('hex')
 const attrs=obj=>Object.entries(obj).map(([key,v])=>({key,value:{stringValue:v}}))
 const span={traceId,spanId:randomBytes(8).toString('hex'),name:dataset,kind:1,
  startTimeUnixNano:String(BigInt(start)*1000000n),endTimeUnixNano:String(BigInt(Date.now())*1000000n),
  attributes:attrs({'langfuse.trace.name':dataset,'langfuse.trace.metadata.commit':commit,'langfuse.trace.metadata.engine':'local-rules'})}
 await post('otel/v1/traces',{resourceSpans:[{resource:{attributes:attrs({'service.name':'agentdrills-eval'})},scopeSpans:[{scope:{name:'doctor-ci'},spans:[span]}]}]})
 const scores=[]
 const score=(name,value)=>{if(Number.isFinite(value))scores.push({traceId,name,value,dataType:'NUMERIC'})}
 for(const k of ['n','precision','recall','f1','fp','fn'])score(k,summary.overall[k])
 for(const [key,values] of Object.entries({...summary.byRule,...summary.byLanguage}))score('f1-'+key,values.f1)
 await post('scores',scores)
}
