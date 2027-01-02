# Agent Drills

**Source-linked practices for choosing and improving coding-agent workflows** · [Español](#español) · [简体中文](#简体中文)

Start with a task you want to improve, not a tool you want to install. Explore a relevant practice, adapt it to your harness and evidence, and check whether it helps. The right decision can be to keep your current setup.

| English | Español | 简体中文 |
|---|---|---|
| [Why is AGENTS.md truncated?](eval/instruction-budget/) | [¿Por qué se corta AGENTS.md?](eval/instruction-budget/) | [为什么 AGENTS.md 被截断？](eval/instruction-budget/) |
| [Codex ignores AGENTS.md](https://agentdrills.vercel.app/en/drills/agent-instructions/?utm_source=github&utm_medium=readme&utm_campaign=setup) | [Codex ignora AGENTS.md](https://agentdrills.vercel.app/es/drills/agent-instructions/?utm_source=github&utm_medium=readme&utm_campaign=setup) | [Codex 忽略 AGENTS.md](https://agentdrills.vercel.app/zh/drills/agent-instructions/?utm_source=github&utm_medium=readme&utm_campaign=setup) |
| [Why does Claude Code list my skill but never use it?](https://agentdrills.vercel.app/en/drills/claude-code-skill-not-triggering/?utm_source=github&utm_medium=readme&utm_campaign=setup) | [¿Por qué Claude Code muestra mi skill pero no la activa?](https://agentdrills.vercel.app/es/drills/claude-code-skill-not-triggering/?utm_source=github&utm_medium=readme&utm_campaign=setup) | [Claude Code 为什么列出技能却不调用？](https://agentdrills.vercel.app/zh/drills/claude-code-skill-not-triggering/?utm_source=github&utm_medium=readme&utm_campaign=setup) |
| [Does my skill actually help?](https://agentdrills.vercel.app/en/drills/does-my-skill-help/?utm_source=github&utm_medium=readme&utm_campaign=setup) | [¿Mejora la skill el resultado?](https://agentdrills.vercel.app/es/drills/does-my-skill-help/?utm_source=github&utm_medium=readme&utm_campaign=setup) | [技能真的改善了结果吗？](https://agentdrills.vercel.app/zh/drills/does-my-skill-help/?utm_source=github&utm_medium=readme&utm_campaign=setup) |
| [Is my agent using its skills?](https://agentdrills.vercel.app/en/drills/skill-audit/?utm_source=github&utm_medium=readme&utm_campaign=setup) | [¿Usa el agente sus skills?](https://agentdrills.vercel.app/es/drills/skill-audit/?utm_source=github&utm_medium=readme&utm_campaign=setup) | [智能体用到了哪些技能？](https://agentdrills.vercel.app/zh/drills/skill-audit/?utm_source=github&utm_medium=readme&utm_campaign=setup) |
| [The agent says “done” without proof](https://agentdrills.vercel.app/en/drills/verification-map/?utm_source=github&utm_medium=readme&utm_campaign=setup) | [El agente dice «listo» sin pruebas](https://agentdrills.vercel.app/es/drills/verification-map/?utm_source=github&utm_medium=readme&utm_campaign=setup) | [智能体声称已完成却没有证据](https://agentdrills.vercel.app/zh/drills/verification-map/?utm_source=github&utm_medium=readme&utm_campaign=setup) |

## 32 KiB · Codex CLI

[Evidence · Evidencia · 实验记录](eval/instruction-budget/results.json) · [Method · Método · 复现方法](eval/instruction-budget/)

- **EN** · A 30 KiB root can leave only 2 KiB for the package. Check file selection first. If the rule fits, verify what the agent actually does.
- **ES** · Una raíz de 30 KiB puede dejar solo 2 KiB para el paquete. Comprueba qué archivos se eligieron. Si la regla cabe, verifica qué hace realmente el agente.
- **中文** · 根文件用了 30 KiB，子包可能只剩 2 KiB。先确认选中了哪些文件。规则能放下时，再核实智能体的实际行为。

MCP · `instruction_budget` · `{"selection":"yes","prior":30720,"end":2560,"cap":32768}` → `over` (−512 B)

[Codex setup](https://agentdrills.vercel.app/en/drills/agent-instructions/?utm_source=github&utm_medium=readme&utm_campaign=codex_budget) · [Configuración de Codex](https://agentdrills.vercel.app/es/drills/agent-instructions/?utm_source=github&utm_medium=readme&utm_campaign=codex_budget) · [Codex 配置](https://agentdrills.vercel.app/zh/drills/agent-instructions/?utm_source=github&utm_medium=readme&utm_campaign=codex_budget)

## AGENTS.md Doctor

[Check your file](https://agentdrills.vercel.app/en/agents-md-doctor/?utm_source=github&utm_medium=readme&utm_campaign=doctor) · [Revisa tu archivo](https://agentdrills.vercel.app/es/agents-md-doctor/?utm_source=github&utm_medium=readme&utm_campaign=doctor) · [检查文件](https://agentdrills.vercel.app/zh/agents-md-doctor/?utm_source=github&utm_medium=readme&utm_campaign=doctor)

- **EN** · Check scope, test commands, evidence and permission boundaries locally. Review flagged lines in context. Reports omit source text. Run from a clone using Node 24. The optional strict mode returns 1 for warnings or missing signals and 2 for input errors.
- **ES** · Revisa alcance, comandos de prueba, evidencias y permisos en local. Comprueba el contexto de las líneas señaladas. El informe omite el texto original. Ejecuta desde un clon con Node 24. El modo estricto opcional devuelve 1 ante avisos o señales ausentes y 2 ante errores de entrada.
- **中文** · 在本地检查范围、测试命令、证据和权限边界。请结合上下文核对标记行。报告不含原文。在克隆的项目内使用 Node 24。可选严格模式下，警告或缺失信号返回 1，输入错误返回 2。

```sh
node scripts/doctor.js AGENTS.md --lang=es
node scripts/doctor.js AGENTS.md --json
node scripts/doctor.js AGENTS.md --lang=zh --strict
```

GitHub Actions · [Read the action / Ver la acción / 查看操作](action.yml) · Node 24 · Linux · en / es / zh

```yaml
name: AGENTS.md Doctor
on: [pull_request]
permissions:
  contents: read
jobs:
  doctor:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
        with:
          persist-credentials: false
      - uses: actions/setup-node@v6
        with:
          node-version: 24
      - uses: alejandro-alarcon-t/ia-en-practica@doctor-v1.1.0
        with:
          language: en
          strict: 'false'
```

## English

[Library](https://agentdrills.vercel.app/en/) · [Agents](https://agentdrills.vercel.app/en/agents/) · [RSS](https://agentdrills.vercel.app/en/feed.xml) · [Labs](https://agentdrills.vercel.app/en/labs/)

15-minute drills to improve a human or AI agent’s workflow. For a setup recommendation, tell the agent your task, goal, current harness/version, constraints and minimum anonymized evidence. It can advise keeping your setup, observing missing evidence or planning one reversible trial. Setup audits are read-only; implement only with separate approval. These source-linked practices and [updates](https://agentdrills.vercel.app/en/changes/) do not rank all harnesses or promise compatibility.

Each content file has a stable English id, date, category, duration, original sources and three complete locales. Follow skill-audit.json. Check attribution and translation by hand before adding unverified material. Never publish private notes or credentials.

Use the same language parameter for search_experiments and get_experiment. The HTTP server and local stdio server are read-only. The offline output contains no analytics.

GitHub validates every change and builds newsletter previews. Only verified editorial changes should be deployed automatically. Vercel hosts the public site. Configure SITE_URL for other domains. The daily monitor checks public routes and flags external failures separately.

Vercel Web Analytics measures visits. Short-lived function logs record action type, approved item or tool and language. Interest votes are directional only. Feedrabbit handles opt-in email. Payments and ads are off. The optional draft workflow requires a verified sender, three opt-in segments and private Resend credentials. It never sends a broadcast.

## Español

[Biblioteca](https://agentdrills.vercel.app/es/) · [Agentes](https://agentdrills.vercel.app/es/agents/) · [RSS](https://agentdrills.vercel.app/es/feed.xml) · [Laboratorio](https://agentdrills.vercel.app/es/labs/)

Ejercicios de 15 minutos para mejorar cómo trabajan las personas y los agentes. Para recomendar un entorno, indica tarea, objetivo, harness/versión actuales, restricciones y evidencia anonimizada mínima. El agente puede aconsejar conservarlo, observar evidencia ausente o preparar un único ensayo reversible. Los diagnósticos son de solo lectura; implementa solo con autorización separada. Las prácticas con fuentes y sus [actualizaciones](https://agentdrills.vercel.app/es/changes/) no clasifican todos los harnesses ni garantizan compatibilidad.

Cada fichero tiene un identificador estable en inglés, fecha, categoría, duración, fuentes y tres versiones completas. Sigue el ejemplo de skill-audit.json. Revisa atribución y traducción de las aportaciones dudosas. Nunca publiques notas privadas ni credenciales.

Usa el mismo idioma en search_experiments y get_experiment. Los servidores HTTP y stdio son de solo lectura. El kit sin conexión no lleva analítica.

GitHub valida cada cambio y prepara vistas previas del boletín. Solo los cambios editoriales verificados se pueden publicar automáticamente. Vercel aloja la web. Ajusta SITE_URL para otros dominios. El monitor diario distingue los fallos propios de los externos.

Vercel Web Analytics mide las visitas. Los registros temporales de las funciones incluyen acción, identificador permitido o herramienta e idioma. Los votos son orientativos. Feedrabbit gestiona las altas por correo. Cobros y anuncios desactivados. Crear borradores en Resend requiere remitente verificado, tres segmentos con consentimiento y credenciales privadas. El flujo nunca envía campañas.

## 简体中文

[练习库](https://agentdrills.vercel.app/zh/) · [智能体接入](https://agentdrills.vercel.app/zh/agents/) · [RSS](https://agentdrills.vercel.app/zh/feed.xml) · [实验室](https://agentdrills.vercel.app/zh/labs/)

用 15 分钟的练习改善人与智能体的协作。需要配置建议时，请提供任务、目标、当前运行框架及版本、限制和最少的匿名证据。智能体可以建议保留现有配置、先观察缺失证据，或规划一项可撤销的试验。诊断保持只读；实施需要另行授权。这些有来源的实践和[更新记录](https://agentdrills.vercel.app/zh/changes/)不对所有运行框架排名，也不保证兼容性。

每个内容文件包含固定英文标识、日期、分类、时长、原始来源和三种语言的完整版本。请参考 skill-audit.json。遇到存疑内容，人工核实来源和译文。不得公开私人笔记或凭据。

调用 search_experiments 和 get_experiment 时请使用相同的语言参数。HTTP 和本地 stdio 服务均为只读。离线版不含访问统计。

GitHub 验证每次更改并生成邮件预览。仅自动发布已验证的内容改动。网站托管在 Vercel，切换域名时请设置 SITE_URL。每日检查会区分站内故障与外部链接异常。

Vercel Web Analytics 统计访问量。短期函数日志记录操作类型、允许的条目或工具以及语言。投票仅用于了解意向。Feedrabbit 提供邮件订阅。收款和广告未启用。在 Resend 创建草稿需要已验证的发件人、三个已获同意的订阅分组及私密凭据。此流程不会群发邮件。

## Node.js 24 · CLI

```sh
sh .codex/setup.sh
npm start
node scripts/offline.js
node scripts/notify.js skill-audit zh preview
SITE_URL=https://agentdrills.vercel.app npm run monitor
```

## MCP · Streamable HTTP / stdio

https://agentdrills.vercel.app/api/mcp

```json
{"mcpServers":{"agent-drills":{"command":"node","args":["/absolute/path/scripts/mcp.js"]}}}
```

```json
{"name":"search_experiments","arguments":{"language":"zh","query":"技能"}}
{"name":"get_experiment","arguments":{"language":"es","id":"skill-audit"}}
```

## GitHub Actions · Resend

`DIGEST_FROM` · `RESEND_API_KEY` · `RESEND_SEGMENT_EN` · `RESEND_SEGMENT_ES` · `RESEND_SEGMENT_ZH`

[Resend Broadcasts](https://resend.com/docs/api-reference/broadcasts/create-broadcast) · [Vercel Analytics](https://vercel.com/docs/analytics)

## Agent Skills

```sh
npx skills add https://agentdrills.vercel.app --skill agent-drills
```

[SKILL.md](skills/agent-drills/SKILL.md) · [Discovery](https://agentdrills.vercel.app/.well-known/agent-skills/index.json) · [Radar](https://github.com/alejandro-alarcon-t/ia-en-practica/actions/workflows/radar.yml) · [last30days](https://github.com/mvanhorn/last30days-skill/tree/736e2ea715d52645f14542f448980166d49d5a05)

**EN** · Inspect the read-only skill before installing it. Every Sunday at 04:17 UTC, GitHub Actions collects a sample of public links from Hacker News via a pinned last30days engine and recent commits from Matt Pocock’s skills repository via GitHub. Run locally with Python 3.12+ using `python3 scripts/radar.py`. No keys or browser sessions are required. The review queue contains dates and links only. It never publishes stories.

**ES** · Revisa la skill de solo lectura antes de instalarla. Cada domingo a las 04:17 UTC, GitHub Actions recoge una muestra de enlaces públicos de Hacker News con una versión fija de last30days y cambios recientes del repositorio de skills de Matt Pocock desde GitHub. Para ejecutarlo en local usa `python3 scripts/radar.py` con Python 3.12 o superior. Funciona sin claves ni sesiones. La cola de revisión solo guarda fechas y enlaces. Nunca publica artículos.

**中文** · 安装前请检查只读技能。每周日 04:17 UTC，GitHub Actions 使用固定版本的 last30days 从 Hacker News 收集部分公开链接，并通过 GitHub 获取 Matt Pocock 技能仓库的近期提交。可使用 Python 3.12 或更高版本在本地运行 `python3 scripts/radar.py`。无需密钥或浏览器会话。审核队列仅保留日期和链接，不会发布文章。

## Cases · Casos · 案例

- [Experiment](https://agentdrills.vercel.app/en/drills/stale-build/) · [Experimento](https://agentdrills.vercel.app/es/drills/stale-build/) · [实验](https://agentdrills.vercel.app/zh/drills/stale-build/)
- [Qwen Code · English](https://agentdrills.vercel.app/en/drills/qwen-context/) · [Español](https://agentdrills.vercel.app/es/drills/qwen-context/) · [简体中文](https://agentdrills.vercel.app/zh/drills/qwen-context/)

**EN** · Choose the format to fit the evidence. Follow content/qwen-context.json for a documented case. Include a decision, a worked example, an exception and a way to test it. Label illustrative material. Only publish measured results with a traceable run and a reviewed reproduction procedure.

**ES** · Elige el formato según la evidencia. Para un caso documentado, sigue content/qwen-context.json. Incluye una decisión, un ejemplo resuelto, una excepción y una comprobación. Identifica los ejemplos ficticios. Publica mediciones solo si existe un registro verificable y un procedimiento de reproducción revisado.

**中文** · 根据证据选择形式。编写有文档依据的案例时参考 content/qwen-context.json，包含决策、具体示例、例外情况和验证方法。注明虚构场景。只有在具备可验证的记录和已审核的复现步骤时，才能发布实测结果。

## Agent Checkup · Source watch

- [English](https://agentdrills.vercel.app/en/checkup/) · Count symptoms across three comparable tasks. The browser computes locally. MCP `agent_checkup` receives counts. Pass `null` for missing evidence. Repeat the same counts with `followup` to compare. [Updates](https://agentdrills.vercel.app/en/changes/) link each change to its source.
- [Español](https://agentdrills.vercel.app/es/checkup/) · Cuenta incidencias en tres tareas comparables. La web calcula el diagnóstico localmente. MCP `agent_checkup` recibe recuentos. Usa `null` si faltan datos. Repite los mismos recuentos con `followup` para comparar. [Actualizaciones](https://agentdrills.vercel.app/es/changes/) enlaza cada cambio con su fuente.
- [简体中文](https://agentdrills.vercel.app/zh/checkup/) · 统计三项类似任务中出现问题的次数。网页在本机计算，MCP 工具 `agent_checkup` 接收统计数据。未知时用 `null`。再次提交原统计数据并加上 `followup` 即可比较。[更新记录](https://agentdrills.vercel.app/zh/changes/)列出每次修改及来源。

```json
{"name":"agent_checkup","arguments":{"language":"en","counts":{"verification-map":2,"stale-build":0,"agent-instructions":1,"context-map":null,"skill-audit":0},"followup":{"count":1,"errors":false}}}
```

`/{en,es,zh}/v1/checkup.json` · `/{en,es,zh}/v1/sources.json` · `python3 scripts/freshness.py` → `reports/freshness.json`

- Daily at 03:17 UTC, compare selected public passages against the last successful hashes in the Actions cache, falling back to scripts/source-baseline.json. An inaccessible source retains its previous hash. A digest change triggers editorial review. Append verified revisions to the drill’s updates with date, cited source URL and text in en, es and zh.
- A las 03:17 UTC se comparan pasajes públicos seleccionados con las últimas huellas válidas en caché o con la referencia inicial. Si una fuente falla se conserva su huella. Cada diferencia requiere revisión. Añade a updates las correcciones verificadas con fecha, URL citada y texto en los tres idiomas.
- 每天 03:17 UTC，将选定的公开段落与缓存中上次成功读取的哈希值或初始基线比较。访问失败时保留上次的值。差异需经编辑核实。确认后在练习的 updates 中追加日期、已引用的来源网址和三种语言的说明。

## Agent Benchmark · canonical-v1

[English](https://agentdrills.vercel.app/en/benchmark/) · [Español](https://agentdrills.vercel.app/es/benchmark/) · [简体中文](https://agentdrills.vercel.app/zh/benchmark/)

- Compare the same model in two fresh sessions. Send one prompt per session. Save only its JSON labels as A.json and B.json. Grade separately. The controls are deterministic examples. Eight public cases cannot establish a general model improvement.
- Abre dos sesiones nuevas del mismo modelo. Envía un prompt a cada una. Guarda solo los veredictos JSON en A.json y B.json. Evalúa por separado. Los controles son ejemplos programados. Ocho casos públicos no demuestran una mejora general del modelo.
- 在同一模型的两个新会话中分别发送一个提示词，仅将 JSON 判定存为 A.json 和 B.json。单独评分。对照结果由规则生成。八个公开案例不足以证明模型整体改进。

```sh
node scripts/benchmark.js es A
node scripts/benchmark.js es B
node scripts/benchmark.js es A.json B.json
node scripts/benchmark.js es --controls
```

MCP `agent_benchmark` · `{"language":"es"}` → `instructions` + `cases` · `{"language":"es","suite":"canonical-v1","A":{…},"B":{…}}` → `before`, `after`, `fixed`, `regressed`, `decisions`.

GitHub Actions · Agent Drills health · `reports/benchmark-{en,es,zh}.json`

```sh
node scripts/benchmark.js es --run /path/to/trusted-stateless-adapter
```

- Two local processes, one per prompt. Use a trusted executable that starts a clean session on every call, reads UTF-8 from stdin and writes only the verdict JSON to stdout within 120 seconds. It inherits your environment and permissions. Provider fees may apply. The scheduled job only runs the deterministic controls.
- El comando inicia dos procesos locales. Usa un ejecutable de confianza que abra una sesión limpia por llamada, lea UTF-8 por stdin y devuelva solo el JSON por stdout en 120 segundos. Hereda tu entorno y permisos. Tu proveedor podría cobrar por las llamadas. La tarea programada solo ejecuta los controles deterministas.
- 每条提示词对应一个本地进程。请使用可信程序，每次启动新会话，从标准输入读取 UTF-8 文本，在 120 秒内仅向标准输出写入 JSON 判定结果。程序继承当前环境和权限。提供商可能收费。定时任务仅执行确定性对照。

### ABBA · canonical-v1

```sh
node scripts/benchmark.js es --gate /path/to/trusted-stateless-adapter
```

- Four fresh processes in A, B, B, A order. Each receives one prompt without arm labels or answers. Exit 0 requires more correct decisions, zero regressions and zero false approvals for B in both pairs. Exit 2 means keep A. Exit 1 means invalid evidence. This tests one prompt edit on public cases. It cannot establish a general skill improvement.
- Cuatro procesos independientes en orden A, B, B, A. Cada uno recibe una instrucción sin etiqueta ni soluciones. El código 0 exige más aciertos, cero regresiones y cero falsas aprobaciones de B en ambas parejas. El 2 indica conservar A. El 1 indica evidencia inválida. Se evalúa un cambio de instrucción con casos públicos. Para generalizar hacen falta tareas inéditas.
- 按 A、B、B、A 顺序启动四个独立进程。每个进程只收到一条提示词，不含组别或答案。退出码 0 要求 B 在两组中均增加正确数、无退步且无错误放行。2 表示保留 A，1 表示证据无效。公开样例只评估这一处指令改动，无法证明通用能力提升。

## Agent Drills Weekly

- [Email & RSS](https://agentdrills.vercel.app/en/subscribe/) · Feedrabbit delivers the public newsletter to readers who sign up there. We do not collect their addresses. A feed request is not a confirmed subscription.
- [Correo y RSS](https://agentdrills.vercel.app/es/subscribe/) · Feedrabbit envía el boletín a quienes se suscriban allí. No recogemos sus direcciones. Una consulta al canal no acredita una suscripción.
- [邮件与 RSS](https://agentdrills.vercel.app/zh/subscribe/) · 读者可在 Feedrabbit 注册接收公开周刊。本站不收集邮箱地址。订阅源请求不能证明订阅成功。

`/{en,es,zh}/weekly.xml` · `locales.{en,es,zh}.weekly` → `subject`, `opening`, `try`, `prompt`, `check`.
