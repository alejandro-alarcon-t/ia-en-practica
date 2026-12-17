import {languages,records} from '../scripts/catalog.js'
export default function signal(req,res){
 res.setHeader("Cache-Control","no-store")
 if(req.method!=="POST")return res.status(405).end()
 if(req.headers.origin!=="https://"+req.headers.host)return res.status(403).end()
 const {action,item,language}=req.body||{}
 const valid=action==="interest"?["sponsor","teams","batch"].includes(item):action==="copy"&&(["rss","api"].includes(item)||records.some(x=>x.id===item))
 if(!valid||!languages.includes(language))return res.status(400).end()
 console.log('agentdrills',action,item,language)
 return res.status(204).end()
}
