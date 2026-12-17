import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import worker from '../workers/outcomes.js'
test('Outcome counters keep categories only and reject unexpected input',async()=>{
 const db=new DatabaseSync(':memory:')
 db.exec(readFileSync('workers/outcomes.sql','utf8'))
 const env={LIMIT:{limit:async()=>({success:true})},DB:{prepare:q=>({bind:(...p)=>({run:()=>db.prepare(q).run(...p)})})}}
 async function vote(data,origin='https://agentdrills.vercel.app'){
  const body=JSON.stringify(data)
  return (await worker.fetch(new Request('https://example.org/doctor/1.1.0',{method:'POST',headers:{origin,'Content-Type':'application/json','content-length':String(body.length)},body}),env)).status
 }
 const ok={language:'es',outcome:'same'}
 assert.equal(await vote(ok,'https://other.invalid'),403)
 assert.equal(await vote({...ok,text:'PRIVATE'}),400)
 assert.equal(await vote({...ok,language:['es']}),400)
 assert.equal(await vote({...ok,outcome:'other'}),400)
 assert.equal(await vote(ok),204); assert.equal(await vote(ok),204)
 env.LIMIT.limit=async()=>({success:false})
 assert.equal(await vote(ok),429)
 const result=db.prepare('SELECT * FROM outcomes').all()
 assert.equal(result.length,1)
 assert.deepEqual({...result[0]},{...ok,day:new Date().toISOString().slice(0,10),version:'1.1.0',votes:2})
 db.close()
})
