import {rpc} from '../scripts/rpc.js'
export default async function handler(req,res) {
  res.setHeader('Cache-Control','no-store')
  if(req.method!=='POST'){
    res.setHeader('Allow','POST')
    return res.status(405).end()
  }
  if(req.headers.origin && req.headers.origin!=='https://'+req.headers.host) return res.status(403).end()
  if(!req.headers['content-type']?.startsWith('application/json'))return res.status(415).end()
  if(!req.body||typeof req.body!=='object'||Array.isArray(req.body)||JSON.stringify(req.body).length>16000)
    return res.status(400).json({jsonrpc:'2.0',id:null,error:{code:-32600,message:'Invalid request'}})
  try {
    const result=rpc(req.body)
    if(req.body.method==="tools/call" && result?.result) console.log("agentdrills mcp",req.body.params.name,req.body.params.arguments?.language??"en",result.result.isError?"miss":"ok")
    if(!result)return res.status(202).end()
    return res.status(200).json(result)
  } catch {
    return res.status(400).json({jsonrpc:'2.0',id:null,error:{code:-32602,message:'Invalid params'}})
  }
}
