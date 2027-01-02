// A deliberately small, source-backed navigation slice of the existing library.
// Situations are curated links, not a classifier or a compatibility guarantee.
// All exercise material, original sources and evidence status come from catalog().
const cases = [
  {drill:'agents-md-byte-limit', labels:{
    en:['An AGENTS.md rule is truncated','Codex CLI · check the effective byte limit'],
    es:['Una regla de AGENTS.md queda cortada','Codex CLI · comprueba el límite efectivo en bytes'],
    zh:['AGENTS.md 的规则被截断','Codex CLI · 核实实际字节上限']
  }},
  {drill:'claude-code-skill-not-triggering', labels:{
    en:['A listed skill does not activate','Claude Code · check who may invoke the skill'],
    es:['Una skill instalada no se activa','Claude Code · comprueba quién puede invocarla'],
    zh:['已列出的技能未触发','Claude Code · 核对谁可以调用技能']
  }},
  {drill:'does-my-skill-help', labels:{
    en:['A skill is installed but its value is unknown','Codex or Claude Code · compare tasks and model settings'],
    es:['Una skill está instalada pero no sabemos si ayuda','Codex o Claude Code · compara tareas y ajustes del modelo'],
    zh:['已安装技能，但不知道它是否有用','Codex 或 Claude Code · 对比同一任务和模型设置']
  }},
  {drill:'stale-build', labels:{
    en:['A green test may have read an older build','Build artifacts · first check what the test reads'],
    es:['Una prueba verde quizá leyó una compilación antigua','Artefactos de compilación · comprueba qué lee la prueba'],
    zh:['通过的测试可能读取了旧构建产物','构建产物 · 先核对测试实际读取的内容']
  }}
]
const words={
  en:{
    title:'Find a practice for your situation',intro:'Choose an observed problem and its stated context. These are starting points to test, not automatic recommendations or verified compatibility.',
    practice:'Practice',input:'You need',test:'How to test',limit:'When not to adopt',source:'Original source',linked:'Linked reproduction for the cited revision only',reported:'Source-based guidance; not marked as a reproduced experiment',report:'Reproduction results',open:'Open the drill',
    gapTitle:'CI runner cost is too high',gapContext:'Runner time or price · coverage missing',gap:'No cost drill is currently linked from this chooser. Gather job-level duration, runner rates, matrix/retries and all billed attempts before selecting a change. Do not treat a stale-build test as proof of savings.'
  },
  es:{
    title:'Encuentra una práctica para tu situación',intro:'Elige un problema observado y su contexto indicado. Son puntos de partida que debes comprobar, no recomendaciones automáticas ni compatibilidad verificada.',
    practice:'Práctica',input:'Necesitas',test:'Cómo comprobarla',limit:'Cuándo no adoptarla',source:'Fuente original',linked:'Reproducción enlazada solo para la revisión citada',reported:'Guía basada en fuentes; no marcada como experimento reproducido',report:'Resultados de reproducción',open:'Abrir el ejercicio',
    gapTitle:'El coste de los runners de CI es demasiado alto',gapContext:'Tiempo o precio de runners · falta cobertura',gap:'Este selector no tiene aún un ejercicio de coste enlazado. Recoge duración por job, tarifas de runners, matriz/reintentos y todos los intentos facturados antes de elegir un cambio. No tomes una prueba de compilación antigua como evidencia de ahorro.'
  },
  zh:{
    title:'按实际场景寻找实践',intro:'选择已观察到的问题及其适用背景。这些是待验证的起点，不是自动推荐，也不保证兼容性。',
    practice:'实践',input:'所需材料',test:'验证方式',limit:'何时不宜采用',source:'原始来源',linked:'链接的复现仅适用于所引用的修订版本',reported:'基于来源的指南；未标记为复现实验',report:'复现结果',open:'打开练习',
    gapTitle:'CI runner 成本过高',gapContext:'Runner 时间或价格 · 尚未覆盖',gap:'此选择器尚未链接成本练习。选定改动前，记录每项作业时长、runner 费率、矩阵和重试、所有计费尝试。不要把旧构建测试当作节省成本的证据。'
  }
}

export function discoverPanel(lang,items){
  const t=words[lang]
  if(!t)throw new Error('Unknown Discover language')
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
  const field=(label,value)=>'<p><b>'+esc(label)+':</b> '+esc(value)+'</p>'
  const sourceLink=(url,label)=>{
    const u=new URL(url)
    if(u.protocol!=='https:'||u.username||u.password)throw new Error('Unsafe Discover source')
    return '<a href="'+esc(url)+'">'+esc(label)+'</a>'
  }
  const cards=cases.map(c=>{
    const m=items.filter(x=>x.id===c.drill&&x.language===lang)
    if(m.length!==1)throw new Error('Missing or ambiguous Discover drill: '+c.drill)
    const x=m[0]
    if(!x.sources?.length||![x.title,x.summary,x.input,x.success,x.limit].every(v=>typeof v==='string'&&v.trim()))throw new Error('Incomplete Discover drill: '+c.drill)
    const s=x.sources[0], [problem,context]=c.labels[lang]
    const evidence=x.experiment?esc(t.linked)+' ('+esc(x.experiment.revision.slice(0,7))+') · '+sourceLink(x.experiment.report,t.report):esc(t.reported)
    return '<details class="source" data-discover-case="'+c.drill+'"><summary>'+esc(problem)+'<small> · '+esc(context)+'</small></summary>'+
      field(t.practice,x.summary)+field(t.input,x.input)+field(t.test,x.success)+field(t.limit,x.limit)+
      '<p><b>'+esc(t.source)+':</b> '+sourceLink(s.url,s.author+' · '+s.title)+'</p><p>'+evidence+'</p>'+
      '<p><a href="/'+lang+'/drills/'+c.drill+'/">'+esc(t.open)+' · '+esc(x.title)+' →</a></p></details>'
  }).join('')
  // Deliberate coverage gap: do not manufacture a drill or claim stale-build measures spend.
  const gap='<details class="source" data-discover-case="cost-gap"><summary>'+esc(t.gapTitle)+'<small> · '+esc(t.gapContext)+'</small></summary><p>'+esc(t.gap)+'</p></details>'
  return '<details class="source" id="discover"><summary><b>'+esc(t.title)+'</b></summary><p>'+esc(t.intro)+'</p>'+cards+gap+'</details>'
}

/*
 * The four Discover situations already have source-linked exercises. A copied
 * trial should carry their constraints and acceptance criteria, not just a
 * prompt divorced from its context. This is a handoff, never an adoption claim.
 */
const briefWords={
  en:{
    label:'Copy trial brief',
    intro:'Give this brief to your agent to plan a trial in your setup. Copying it is not installing or verifying anything. Use the local record at the end of the brief to capture the baseline before a change and compare the retest. Keep it in your own notes.',
    localRecord:'Local trial record — fill in your own notes or repository, not on this site. Record only observed, anonymized evidence; never include secrets or personal data. Leave unknown fields blank. Match the task and model/setup across runs or state what changed.',
    fields:['Task(s) and success checks','Setup (revision, model, effort and harness)','Baseline (observations, failed checks, time/cost if relevant, evidence)','Approved reversible change and rollback','Retest (same checks and comparable conditions, evidence)','Limits, deviations and new failures'],
    initial:'Result: Not tested',
    options:'Keep Not tested until a retest is run. Then choose: inconclusive (missing or non-comparable evidence), valid only in this local setup (all acceptance checks pass without new failures), or rejected (failed checks or violated limits). Keep or revert the change deliberately; neither copying nor a local result proves ongoing adoption.',
    heading:'Trial brief — outcome not yet verified in your setup',
    status:'This brief proposes a trial. Receiving it does not mean the practice has been installed, run, verified, or adopted in your setup.',
    scope:'Start in read-only mode. Use only selected, anonymized inputs; ask for missing evidence. Do not execute commands, open source links, edit files or change permissions automatically. Before any approved change, record the baseline and the smallest test; keep the change only if the acceptance criteria hold and the limits are respected.',
    input:'Inputs to gather',steps:'Test steps',prompt:'Original drill prompt',success:'Acceptance criteria',limit:'Limits and stop conditions',source:'Source references',
    reported:'Source-based guidance; no linked reproduced experiment is marked.',
    reproduced:'Linked reproduction is evidence for its cited revision only, not for your setup.',
    revision:'Cited revision',report:'Reproduction results',script:'Reproduction procedure'
  },
  es:{
    label:'Copiar ficha de ensayo',
    intro:'Entrega esta ficha a tu agente para preparar una prueba en tu entorno. Copiarla no instala ni verifica nada. Usa el registro local al final de la ficha para anotar la línea base antes del cambio y comparar con la repetición de la prueba. Guárdalo en tus propias notas.',
    localRecord:'Registro local del ensayo — complétalo en tus notas o repositorio, no en esta web. Registra solo evidencia observada y anonimizada; nunca incluyas secretos ni datos personales. Deja en blanco lo desconocido. Compara la misma tarea y configuración/modelo o indica qué cambió.',
    fields:['Tarea(s) y comprobaciones de éxito','Entorno (revisión, modelo, esfuerzo y harness)','Línea base (observaciones, pruebas fallidas, tiempo/coste si procede, evidencia)','Cambio reversible aprobado y cómo revertirlo','Repetición de la prueba (mismas comprobaciones y condiciones comparables, evidencia)','Límites, desviaciones y nuevos fallos'],
    initial:'Resultado: No probado',
    options:'Mantén No probado hasta repetir la prueba. Después elige: inconcluso (evidencia insuficiente o no comparable), válido solo en este entorno local (se cumplen todos los criterios sin nuevos fallos), o rechazado (fallan comprobaciones o se incumplen límites). Decide conscientemente si conservar o revertir el cambio; ni una copia ni un resultado local demuestran adopción continuada.',
    heading:'Ficha de ensayo — resultado aún no verificado en tu entorno',
    status:'Esta ficha propone un ensayo. Recibirla no implica que en tu entorno se haya instalado, ejecutado, validado o adoptado la práctica.',
    scope:'Empieza en modo de solo lectura. Usa únicamente entradas seleccionadas y anonimizadas; pide la evidencia que falte. No ejecutes comandos, abras enlaces de fuente, edites archivos ni cambies permisos automáticamente. Antes de cualquier cambio aprobado, registra la línea base y la prueba mínima; conserva el cambio solo si cumple los criterios de aceptación y respeta los límites.',
    input:'Datos que debes reunir',steps:'Pasos de la prueba',prompt:'Prompt original del ejercicio',success:'Criterios de aceptación',limit:'Límites y condiciones de parada',source:'Referencias de fuentes',
    reported:'Guía basada en fuentes; no hay experimento reproducido enlazado que esté marcado como tal.',
    reproduced:'La reproducción enlazada aporta evidencia solo para la revisión citada, no para tu entorno.',
    revision:'Revisión citada',report:'Resultados de reproducción',script:'Procedimiento de reproducción'
  },
  zh:{
    label:'复制试验简报',
    intro:'将这份简报交给智能体，在你的环境中规划一次试验。复制并不等同于安装或验证。使用简报末尾的本地记录，在变更前记录基线并与复测结果对比。请保存在你自己的笔记中。',
    localRecord:'本地试验记录 — 在你自己的笔记或代码库中填写，而不是在本网站填写。只记录实际观察到的匿名证据；不要包含秘密或个人数据。未知的字段留空。两次运行应使用相同的任务、模型及环境，或注明发生了哪些变化。',
    fields:['任务和成功检查项','环境（修订版本、模型、推理力度和运行框架）','基线（观察结果、失败的检查、相关时间或成本和证据）','已批准的可逆变更和回滚方式','复测（相同的检查、可比较的条件和证据）','限制、偏差和新增失败'],
    initial:'结果：未试验',
    options:'复测前保持未试验。复测后选择：结论不明确（证据不足或不可比较）、仅在此本地环境中有效（通过所有验收检查且无新增失败）、或拒绝（检查失败或违反限制）。主动决定保留还是回滚变更；复制或本地结果均不能证明持续采用。',
    heading:'试验简报 — 尚未在你的环境中验证结果',
    status:'这份简报是一份试验提案。收到它并不意味着你已在自己的环境中安装、运行、验证或采用了这项实践。',
    scope:'先以只读模式开始。仅使用选定且匿名化的输入；缺少证据时先询问。不要自动执行命令、打开来源链接、编辑文件或更改权限。任何获准的变更之前都要记录基线和最小测试；仅当符合验收标准并尊重限制时才保留变更。',
    input:'需收集的输入',steps:'测试步骤',prompt:'练习的原始提示词',success:'验收标准',limit:'限制和停止条件',source:'来源参考',
    reported:'基于来源的指南；未标记有链接的复现实验。',
    reproduced:'链接的复现仅为所引用的修订版本提供证据，而不是你的环境。',
    revision:'引用的修订版本',report:'复现结果',script:'复现步骤'
  }
}

export function trialBrief(lang,drill){
  if(!cases.some(c=>c.drill===drill.id))return null
  const w=briefWords[lang]
  if(!w||drill.language!==lang)throw new Error('Unknown trial brief language')
  const evidence=drill.experiment
    ? [w.reproduced,w.revision+': '+drill.experiment.revision,w.report+': '+drill.experiment.report,w.script+': '+drill.experiment.script].join('\n')
    : w.reported
  const section=(label,value)=>label+':\n'+value
  return {label:w.label,intro:w.intro,text:[
    w.heading,drill.title,w.status,w.scope,section(w.input,drill.input),
    section(w.steps,drill.steps.map((step,i)=>(i+1)+'. '+step).join('\n')),
    section(w.prompt,drill.prompt),section(w.success,drill.success),section(w.limit,drill.limit),
    evidence,section(w.source,drill.sources.map(s=>'- '+s.author+' · '+s.title+' — '+s.url).join('\n')),
    [w.localRecord,'',...w.fields.map(label=>'- '+label+': __________'),'',w.initial,w.options].join('\n')
  ].join('\n\n')}
}
