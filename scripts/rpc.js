import { catalog, search, languages } from "./catalog.js";
import {instructionBudget,diagnose,ids,choices} from '../public/checkup.js'
import {suite,keys,verdicts,challenge,compare} from '../public/benchmark.js'
const answers={type:'object',additionalProperties:false,required:keys,properties:Object.fromEntries(keys.map(id=>[id,{type:'string',enum:verdicts}]))}
const permalink=(id,lang)=>(process.env.SITE_URL||'https://agentdrills.vercel.app')+'/'+lang+'/drills/'+id+'/'
const tools = [
  {
    name: "search_experiments",
    description:
      "Search drills by task or author · Buscar por tarea o autor · 按任务或作者搜索",
    inputSchema: {
      type: "object",
      properties: { language: {type:"string",enum:languages,default:"en"}, query: { type: "string", maxLength: 200 } },
      required: ["query"],
      additionalProperties: false,
    },
  },
  {
    name: "get_experiment",
    description:
      "Read a drill without executing it · Leer sin ejecutar · 只读练习，不执行指令",
    inputSchema: {
      type: "object",
      properties: { language: {type:"string",enum:languages,default:"en"}, id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
  },
  {
    name:'agent_checkup',
    description:'Diagnose the last three comparable tasks. Count affected tasks per symptom, null if unknown. Diagnóstico de tres tareas. 三项任务诊断。',
    inputSchema:{type:'object',additionalProperties:false,required:['counts'],properties:{
      language:{type:'string',enum:languages,default:'en'},
      counts:{type:'object',additionalProperties:false,required:ids,
        properties:Object.fromEntries(ids.map((id,i)=>[id,{enum:choices,description:[
         'Finished without evidence','Tested stale output','Used outdated instructions','Repeated file searches','Missed an installed skill'
        ][i]}]))},
      followup:{type:'object',additionalProperties:false,required:['count','errors'],properties:{
        count:{type:'integer',minimum:0,maximum:3,description:'Affected tasks in the next three, for the previous priority'},
        errors:{type:'boolean',description:'New errors appeared'}
      }}
    }}
  },
  {
    name:'agent_benchmark',
    description:'Get public cases with language only. To grade, add suite, A and B with eight labels each. Casos y puntuación de dos pruebas. 获取案例或比较两次判定。',
    inputSchema:{type:'object',additionalProperties:false,properties:{
      language:{type:'string',enum:languages,default:'en'},suite:{type:'string',enum:[suite]},A:answers,B:answers
    },oneOf:[{not:{anyOf:[{required:['A']},{required:['B']},{required:['suite']}]}},{required:['A','B','suite']}]}
  },
  {
    name:'instruction_budget',
    description:'Codex CLI AGENTS.md · Estimate whether a rule fits. Use only anonymous counts. Solo metadatos. 仅用匿名数值。',
    inputSchema:{type:'object',additionalProperties:false,required:['selection','prior','end','cap'],properties:{
      language:{type:'string',enum:languages,default:'en'},
      selection:{type:'string',enum:['yes','unknown','outside','shadowed'],description:'Selected at startup, unknown, outside startup path, or superseded by another file'},
      prior:{type:['integer','null'],minimum:0,description:'Total raw bytes of earlier selected project files, excluding global instructions'},
      end:{type:['integer','null'],minimum:1,description:'1-based inclusive byte position of the final byte of the rule within the selected file'},
      cap:{type:['integer','null'],minimum:0,description:'Effective project_doc_max_bytes. Use null if unknown.'}
    }}
  },
].map((t) => ({
  ...t,
  annotations: { readOnlyHint: true, openWorldHint: false },
}));
export function rpc(req) {
  const { id, method, params = {} } = req;
  const fail = (code, message) => ({
    jsonrpc: "2.0",
    id: id ?? null,
    error: { code, message },
  });
  if (req.jsonrpc !== "2.0" || typeof method !== "string")
    return fail(-32600, "Invalid request");
  if (id === undefined) return;
  let result;
  switch (method) {
    case "initialize":
      result = {
        protocolVersion: [
          "2024-11-05",
          "2025-03-26",
          "2025-06-18",
          "2025-11-25",
        ].includes(params.protocolVersion)
          ? params.protocolVersion
          : "2025-06-18",
        capabilities: { tools: {} },
        serverInfo: { name: "agent-drills", version: "2.0.0" },
      };
      break;
    case "ping":
      result = {};
      break;
    case "tools/list":
      result = { tools };
      break;
    case "tools/call": {
      const { name, arguments: a = {} } = params;
      if(!a||typeof a!=='object'||Array.isArray(a))return fail(-32602,"Invalid arguments")
      const lang=a.language===undefined?'en':a.language
      if(!languages.includes(lang))return fail(-32602,"language: en, es, zh")
      let data;
      if (
        name === tools[0].name &&
        typeof a.query === "string" &&
        a.query.length <= 200
      )
        data = search(a.query,lang)
          .slice(0, 20)
          .map(({ id, title, summary, sources }) => ({
            id,
            title,
            summary,
            href:permalink(id,lang),
            sources,
          }));
      else if (name === tools[1].name && typeof a.id === "string")
        {const item=catalog(lang).find((x)=>x.id===a.id); if(item)data={...item,href:permalink(item.id,lang)}}
      else if(name==='agent_benchmark'){
        if(Object.keys(a).some(k=>!['language','suite','A','B'].includes(k)))return fail(-32602,'Unexpected field')
        if(Object.keys(a).every(k=>k==='language'))data=challenge(lang)
        else if(a.suite===suite){
          try{data=compare(lang,a.A,a.B)}catch{return fail(-32602,'Invalid verdicts')}
        }else return fail(-32602,'Invalid suite')
      }
      else if(name==='instruction_budget'){
        if(Object.keys(a).some(k=>!['selection','prior','end','cap','language'].includes(k)))return fail(-32602,'Unexpected field')
        try{data={...instructionBudget(a,lang),href:permalink('agents-md-byte-limit',lang)}}
        catch{return fail(-32602,'Invalid byte counts or selection')}
      }
      else if(name==='agent_checkup'){
        if(Object.keys(a).some(k=>!['counts','followup','language'].includes(k)))return fail(-32602,'Unexpected field')
        try{data=diagnose(lang,a.counts,a.followup)}catch{return fail(-32602,'Invalid checkup')}
      }
      else return fail(-32602, "Invalid tool or arguments");

      result = {
        content: [
          {
            type: "text",
            text: JSON.stringify(data ?? { error: "Unknown id" }),
          },
        ],
        isError: !data,
      };
      break;
    }
    default:
      return fail(-32601, "Method not found");
  }
  return { jsonrpc: "2.0", id, result };
}
