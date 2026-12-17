// Shared by the browser and CLI. Never execute, expand or return input text.
export const maxBytes = 65536
const rules = {
  scope: /(?:^|[\s(`])(?:[\w@.-]+\/)+[\w.*-]+|\b(?:scope|applies to|alcance|se aplica a)\b|适用范围|适用于/i,
  check: /\b(?:(?:npm|yarn|pnpm|bun)\s+(?:run\s+)?(?:test|check|lint|typecheck|build|vitest|jest)|(?:cargo|go|make)\s+(?:test|check|lint|build)|pytest|mvn test|dotnet test|python3?\s+-m\s+(?:pytest|unittest)|gradlew? test|npx\s+(?:vitest|jest|playwright test))\b/i,
  proof: /\b(?:report|show|include|attach|cite|provide|indica|muestra|adjunta|incluye|comunica|comparte|cita)\b.{0,75}\b(?:output|result[s]?|evidence|exit code|logs?|failures?|salida|resultados?|pruebas?|evidencias?|registro|c[oó]digo de salida)\b|(?:报告|列出|附上|提供|展示|说明).{0,30}(?:结果|日志|证据|输出|退出码)/i,
  limits: /\b(?:ask (?:for |before)|require approval|without (?:approval|permission)|do not (?:edit|modify|change|commit|touch)|never (?:edit|commit|modify|change|touch)|pide (?:permiso|aprobaci[oó]n)|pregunta antes|sin (?:permiso|autorizaci[oó]n)|no (?:modifiques|edites|cambies|toques))\b|(?:先征得|先询问|未经许可|不得修改|禁止修改|不要改|先确认)/i
}
const guides = {scope:'agent-instructions',check:'stale-build',proof:'verification-map',limits:'enforce-rules',duplicate:'context-map',managers:'agent-instructions',conflict:'enforce-rules'}
export const ruleIds = Object.keys(guides)
export function inspect(source) {
  if(typeof source!=='string'||new TextEncoder().encode(source).length>maxBytes)throw Error('size')
  const seen=new Map(), managers=new Map(), hits={}, repeats=new Set(), signs=new Map(), conflicts=new Set()
  // Keep the original line numbers, including lines inside Markdown comments.
  let comment=false
  for(const [index,raw] of source.split(/\r\n?|\n/).entries()){
    const n=index+1
    let visible=''
    for(const chunk of raw.split(/(<!--|-->)/)){
      if(chunk==='<!--')comment=true
      else if(chunk==='-->')comment=false
      else if(!comment)visible+=chunk
    }
    const line=visible.trim().replace(/^([-*+] |\d+[.)] )/,'').trim()
    if(!line||/^(```|~~~|>)/.test(line))continue
    for(const [id,re] of Object.entries(rules))if(!hits[id]&&re.test(line))hits[id]=n
    const key=line.replace(/\s+/gu,' ').replace(/[.。]$/,'')
    if(!key.startsWith('#')&&key.length>=8){
      if(seen.has(key)){repeats.add(seen.get(key));repeats.add(n)}
      else seen.set(key,n)
    }
    const pm=line.match(/(?:^|[\s`])(npm|pnpm|yarn|bun)\s+(?:install|ci|add|run|test|check|lint|build)\b/i)
    if(pm&&!managers.has(pm[1].toLowerCase()))managers.set(pm[1].toLowerCase(),n)
    const cmd=key.match(/^(always run|never run|ejecuta siempre|nunca ejecutes|始终运行|禁止运行)\s*`?([^`]+?)`?$/i)
    if(cmd){
      const positive=/^(always run|ejecuta siempre|始终运行)$/i.test(cmd[1])
      const previous=signs.get(cmd[2])
      if(previous&&previous.positive!==positive){conflicts.add(previous.n);conflicts.add(n)}
      else signs.set(cmd[2],{positive,n})
    }
  }
  if(!seen.size&&!Object.keys(hits).length&&!source.replace(/<!--[\s\S]*?(?:-->|$)/g,'').trim())throw Error('empty')
  const coverage=Object.keys(rules).map(id=>({id,guide:guides[id],line:hits[id]||null}))
  const warnings=[]
  for(const [id,lines] of [['conflict',conflicts],['managers',managers.values()],['duplicate',repeats]]){
    const values=[...lines].sort((a,b)=>a-b)
    if(values.length>1)warnings.push({id,guide:guides[id],lines:values.slice(0,8),total:values.length})
  }
  return {version:1,bytes:new TextEncoder().encode(source).length,found:coverage.filter(r=>r.line).length,coverage,warnings}
}
