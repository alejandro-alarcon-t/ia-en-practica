// The browser, machine-readable questionnaire and MCP service share this decision rule.
export const ids=['verification-map','stale-build','agent-instructions','context-map','skill-audit']
export const choices=[0,1,2,3,null]
export const messages={
 es:{
 title:'¿Qué falla en tu entorno de IA?',intro:'Piensa en tres tareas recientes y comparables. Cuenta en cuántas ocurrió cada problema. Te propondremos un cambio y una forma de probarlo.',
 privacy:'Las respuestas se procesan en esta pestaña. Solo se guardan en este dispositivo si tú lo eliges.',
 unknown:'Sin datos',hint:'Usa ? si no lo sabes. Cero significa que comprobaste que no ocurrió.',done:'Ver mi diagnóstico',edit:'Editar respuestas',clear:'Empezar de nuevo',save:'Guardar en este dispositivo',saved:'Guardado en este dispositivo',blocked:'No se pudo acceder al almacenamiento local.',download:'Descargar JSON',read:'Ver ejercicio',copy:'Copiar prompt',copied:'Copiado',follow:'Después de tres tareas más',count:'¿En cuántas se repitió el problema?',errors:'¿Aparecieron nuevos errores?',yes:'Sí',no:'No',compare:'Comparar',change:'Primer cambio',verify:'Cómo medirlo',reason:'Por qué empezar aquí',prompt:'Prompt para tu agente',nav:'Diagnóstico',review:'Qué ha cambiado',cta:'Diagnosticar mi entorno',
 rule:'Empezamos por el problema más frecuente. En caso de empate, priorizamos comprobar el resultado y después las instrucciones, el contexto y las habilidades.',
 sample:'tareas de 3',missing:'Sin datos suficientes',stable:'Mantén tu configuración',record:'Registra una muestra antes de cambiar nada',ok:'No has observado ninguno de estos problemas en la muestra. Conserva una tarea como referencia para la próxima actualización.',
 observe:'En las próximas tres tareas anota qué intentó hacer el agente, cómo comprobaste el resultado y dónde tuviste que intervenir. Vuelve a evaluar lo que desconoces.',
 monitor:'Repite el diagnóstico con tres tareas comparables. Una muestra pequeña sirve para detectar problemas, no para demostrar una mejora general.',
 retest:'Cambia solo una cosa. En otras tres tareas comparables cuenta las afectadas. Conserva el cambio si el número baja sin generar nuevos fallos. Si empeora, revierte.',
 trial:'Trabaja en modo de solo lectura con ejemplos anonimizados que yo proporcione. No ejecutes comandos ni edites nada. Pide solo los datos que falten. Distingue observaciones de hipótesis.',
 objective:'Propón un cambio reversible, explica qué evidencia lo justifica y qué resultado lo descartaría.',
 improved:'Menos incidencias sin errores nuevos. Mantén el cambio a prueba durante otra ronda.',
 revert:'Ha empeorado o han aparecido errores. Vuelve a la configuración anterior y revisa los ejemplos.',
 same:'No se observa una mejora. Revisa si las tareas eran comparables antes de probar otro cambio.',
 questions:[
 ['El agente dio por terminada una tarea sin demostrar el resultado','Una prueba por requisito','Escoge el requisito más importante y pide una observación reproducible que fallaría si se deshiciera el cambio.'],
 ['La prueba usó una versión anterior del archivo o de la aplicación','Comprueba qué versión se probó','Pide el paso que conecta la última edición con el resultado verificado. Si hay un archivo generado, comprueba cuándo se reconstruyó.'],
 ['Tuviste que corregir un comando o una instrucción obsoleta','Corrige una instrucción','Contrasta el comando documentado con el que usa la integración continua. Propón corregir una sola línea y pruébala en una sesión nueva sin pistas.'],
 ['El agente repitió búsquedas para encontrar el archivo correcto','Reduce las búsquedas repetidas','Prepara un mapa con hasta cinco enlaces a puntos de entrada y registra los pasos hasta el primer archivo útil.'],
 ['Repetiste a mano una tarea que ya cubría una habilidad instalada','Aclara cuándo usar una habilidad','Elige la tarea repetida y redacta un único ejemplo de cuándo activar la habilidad. Comprueba en otra sesión si el agente la reconoce.']
 ]},
 en:{
 title:'Where does your AI workflow break down?',intro:'Think of three similar tasks you recently completed. Count how many had each problem. Get one change to try and a way to test it.',
 privacy:'Answers are processed in this tab. They stay on this device only if you choose to save them.',
 unknown:'Unknown',hint:'Use ? when unsure. Zero means you checked and it never happened.',done:'See my diagnosis',edit:'Edit answers',clear:'Start over',save:'Save on this device',saved:'Saved on this device',blocked:'Local storage is unavailable.',download:'Download JSON',read:'Open drill',copy:'Copy prompt',copied:'Copied',follow:'After three more tasks',count:'How many had the same problem?',errors:'Did new errors appear?',yes:'Yes',no:'No',compare:'Compare',change:'First change',verify:'How to measure it',reason:'Why start here',prompt:'Prompt for your agent',nav:'Checkup',review:'What changed',cta:'Check my setup',
 rule:'Start with the most frequent problem. Break ties in favor of verification, then instructions, context and skills.',
 sample:'of 3 tasks',missing:'Insufficient evidence',stable:'Keep your setup',record:'Collect a baseline first',ok:'You observed none of these problems. Keep one task as a reference for your next update.',
 observe:'For the next three tasks, record what the agent attempted, how you checked the result and where you intervened. Reassess the unknowns.',
 monitor:'Repeat with three comparable tasks. A small sample can reveal a problem but cannot establish a general improvement.',
 retest:'Change one thing. Count affected tasks in a comparable set of three. Keep the change if the count drops without new errors. Revert if things get worse.',
 trial:'Work in read-only mode on the redacted examples I provide. Do not execute commands or edit anything. Ask only for missing evidence. Separate observations from hypotheses.',
 objective:'Suggest one reversible change, explain the supporting evidence and specify what would rule it out.',
 improved:'Fewer affected tasks and no new errors. Keep the change on trial for one more round.',
 revert:'Things got worse or new errors appeared. Restore the previous setup and inspect the examples.',
 same:'No improvement observed. Check that the tasks were comparable before trying another change.',
 questions:[
 ['The agent reported success without showing evidence','One test per requirement','Pick the most important requirement. Ask for a reproducible observation that would fail if you reverted the change.'],
 ['A test used an old file or application build','Check what was tested','Trace the last edit to the output that was tested. If an artifact was generated, check when it was rebuilt.'],
 ['You corrected an outdated command or instruction','Fix one instruction','Compare the documented command with CI. Propose a one-line correction and test it in a fresh session without hints.'],
 ['The agent kept searching for the right file','Cut repeated lookups','Draft an index of up to five entry points and record the lookups needed to find the first useful file.'],
 ['You repeated work already covered by an installed skill','Clarify when to use a skill','Choose the repeated task. Add one example of when to invoke the skill and check if a fresh session recognizes it.']
 ]},
 zh:{
 title:'你的 AI 工作流程卡在哪里？',intro:'回想最近三项类似任务。针对每个问题，选择出现该问题的任务数。我们会建议一项改动和验证方法。',
 privacy:'答案在当前标签页内处理。只有选择保存后，才会存储在此设备上。',
 unknown:'未知',hint:'不确定时选问号。零表示已确认没有发生。',done:'查看诊断',edit:'修改答案',clear:'重新开始',save:'保存在本机',saved:'已保存在本机',blocked:'无法访问本地存储。',download:'下载 JSON',read:'查看练习',copy:'复制提示词',copied:'已复制',follow:'再完成三项任务后',count:'有几项再次出现同一问题？',errors:'有没有出现新的错误？',yes:'有',no:'没有',compare:'比较结果',change:'先改这一项',verify:'如何衡量',reason:'优先处理的原因',prompt:'给智能体的提示词',nav:'诊断',review:'更新记录',cta:'检查我的工作环境',
 rule:'优先处理最常见的问题。次数相同时，依次优先检查验证过程、指令、上下文和技能。',
 sample:'项任务出现问题（共 3 项）',missing:'证据不足',stable:'保持现有设置',record:'先记录基线',ok:'样本中没有观察到这些问题。保留一项任务作为下次更新的参考。',
 observe:'记录接下来三项任务中智能体的操作、验证结果的方法和人工干预的环节。再评估不确定的项目。',
 monitor:'用三项类似的任务重新检查。小样本有助于发现问题，但不足以证明整体表现有所提升。',
 retest:'只改一处。再选三项类似的任务，统计出现问题的次数。如果次数减少且没有新错误，则保留改动。若情况变差，请撤销改动。',
 trial:'只读分析我提供的脱敏示例。不要执行命令或编辑任何内容。只询问缺失的证据，区分观察结果与假设。',
 objective:'请提出一项可撤销的改动，说明支持证据和应当放弃该改动的条件。',
 improved:'出现问题的任务减少，且没有新错误。再试用一轮。',revert:'情况变差或出现新错误。请恢复原来的设置并检查样本。',same:'尚未观察到改善。尝试其他改动之前，先确认任务是否具有可比性。',
 questions:[
 ['智能体声称已完成任务却没有提供证据','一项需求对应一项检查','选择最重要的需求，要求提供可复现的观察结果，并说明撤销改动后哪项检查会失败。'],
 ['测试使用了旧文件或旧版本的应用','检查实际测试的版本','追踪从最后一次修改到测试产物的步骤。如果产物是生成的，请检查重新构建的时间。'],
 ['你需要纠正过时的命令或指令','修正一条指令','对照持续集成核对文档中的命令。提出一行修改建议，在新会话中不提供提示并测试。'],
 ['智能体反复搜索同一个目标文件','减少重复搜索','编写最多含五个入口的索引，记录找到首个有用文件需要的查询次数。'],
 ['你手动重复了已安装技能可以完成的工作','明确技能的使用时机','选择重复任务，写一个调用技能的例子。再开一次会话，看智能体能否识别适用的技能。']
 ]}
}

export function questionnaire(language){
 const t=messages[language]
 return {language,sample:3,choices,rule:t.rule,hint:t.hint,questions:ids.map((id,i)=>({id,label:t.questions[i][0]}))}
}
export function diagnose(language,counts,followup){
 if(!Object.hasOwn(messages,language)||!counts||typeof counts!=='object'||Array.isArray(counts)||
    Object.keys(counts).length!==ids.length||!ids.every(id=>Object.hasOwn(counts,id)&&choices.includes(counts[id])))throw Error('Invalid counts')
 const t=messages[language], ranked=ids.filter(id=>counts[id]>0).sort((a,b)=>counts[b]-counts[a])
 const unknown=ids.filter(id=>counts[id]===null),priority=ranked[0]??null
 const status=priority?'trial':unknown.length?'observe':'maintain'
 const q=t.questions[ids.indexOf(priority)]
 const title=q?.[1]??(unknown.length?t.record:t.stable)
 const reason=priority?q[0]+' · '+counts[priority]+' '+t.sample:unknown.length?t.missing:t.ok
 const action=q?.[2]??(unknown.length?t.observe:t.monitor)
 const measure=priority?t.retest:t.monitor
 const prompt=[t.trial,reason,action,priority?t.objective:measure].join('\n')
 const result={version:1,language,sample:3,counts,ranked,unknown,priority,status,title,reason,action,measure,prompt,
   href:priority?'https://agentdrills.vercel.app/'+language+'/drills/'+priority+'/':null}
 if(followup!==undefined){
  if(!priority||!followup||Object.keys(followup).length!==2||![0,1,2,3].includes(followup.count)||typeof followup.errors!=='boolean')throw Error('Invalid followup')
  const delta=followup.count-counts[priority]
  const decision=followup.errors||delta>0?'revert':delta<0?'improved':'same'
  result.followup={...followup,delta,decision,interpretation:t[decision]}
 }
 return result
}

// Input is supplied metadata only. "fits" concerns the byte boundary, never adherence.
export const budgetCopy = {
 en: {
  title:'Will the whole rule fit?', hint:'Try the example or use your own byte counts. Nothing typed here leaves this tab.',
  selection:'Was this file selected along the startup path?', yes:'Yes', unknown:'Unknown', outside:'Outside the path', shadowed:'Another file wins',
  prior:'Bytes in earlier selected files', end:'Last byte of the rule in its file (count from 1)', cap:'Project limit in bytes',
  reset:'Restore example', invalid:'Enter whole byte counts or leave unknown values blank.',
  missing:'Check the startup path, file selection, effective limit and byte counts first.',
  off_path:'Start a fresh session in the intended package. Its file is outside the current path.',
  shadowed_file:'Check which file takes precedence in this directory before changing sizes.',
  fits:'The rule fits. Check whether it was loaded, then test whether the agent followed it.',
  over:'The full rule would not fit. Try shortening earlier redundant text in a copy.',
  margin:'Spare bytes', deficit:'Bytes over the limit', link:'Check whether Codex cuts off a nested rule'
 },
 es: {
  title:'¿Cabe la regla completa?', hint:'Prueba el ejemplo o introduce tus medidas. Los valores se quedan en esta pestaña.',
  selection:'¿Se eligió este archivo en la ruta de inicio?', yes:'Sí', unknown:'No lo sé', outside:'Fuera de la ruta', shadowed:'Otro archivo tiene prioridad',
  prior:'Bytes de los archivos seleccionados antes', end:'Último byte de la regla en su archivo (desde 1)', cap:'Límite del proyecto en bytes',
  reset:'Restaurar ejemplo', invalid:'Usa números enteros o deja en blanco los datos desconocidos.',
  missing:'Comprueba la ruta inicial, los archivos elegidos, el límite efectivo y los tamaños.',
  off_path:'Abre una sesión nueva en el paquete correcto. El archivo queda fuera de la ruta actual.',
  shadowed_file:'Comprueba qué archivo tiene prioridad en esa carpeta antes de recortar.',
  fits:'La regla cabe. Comprueba si se cargó y después si el agente la siguió.',
  over:'La regla no cabría completa. Prueba a acortar texto anterior redundante en una copia.',
  margin:'Bytes libres', deficit:'Bytes de exceso', link:'Comprueba si Codex recorta una regla de un subdirectorio'
 },
 zh: {
  title:'能放下整条规则吗？', hint:'可试用示例或输入自己的字节数。输入的数值仅在当前标签页处理。',
  selection:'启动路径上是否选中了该文件？', yes:'是', unknown:'不确定', outside:'不在路径上', shadowed:'其他文件优先',
  prior:'此前选中文件的总字节数', end:'规则末字节在本文件中的位置（从 1 起）', cap:'项目字节上限',
  reset:'恢复示例', invalid:'请输入整数字节数，未知项请留空。',
  missing:'请先核实启动目录、选中的文件、实际字节上限和字节数。',
  off_path:'此文件不在当前路径上。请在目标包目录中开启新会话。',
  shadowed_file:'先确认此目录下哪个文件优先，再决定是否精简。',
  fits:'规则放得下。先确认是否加载，再验证智能体是否遵守。',
  over:'规则无法完整载入。可在副本中精简前面的重复内容。',
  margin:'剩余字节数', deficit:'超出的字节数', link:'检查 Codex 是否截断了子目录的规则'
 }
}
export function instructionBudget({selection,prior,end,cap}, language='en'){
 const copy=budgetCopy[language]
 if(!['yes','unknown','outside','shadowed'].includes(selection))throw Error('selection')
 for(const [i,n] of [prior,end,cap].entries()){
  if(n!==null && (!Number.isSafeInteger(n)||n<(i===1?1:0)))throw Error('bytes')
 }
 const result=status=>({status,advice:copy[status]})
 if(selection==='outside')return result('off_path')
 if(selection==='shadowed')return result('shadowed_file')
 if(selection==='unknown'||[prior,end,cap].includes(null))return result('missing')
 if(!Number.isSafeInteger(prior+end))throw Error('total')
 const margin=cap-prior-end
 return {...result(margin<0?'over':'fits'),margin,required:prior+end,cap}
}
