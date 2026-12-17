# Agent Drills

## English

[Library](https://agentdrills.vercel.app/en/) · [Agents](https://agentdrills.vercel.app/en/agents/) · [RSS](https://agentdrills.vercel.app/en/feed.xml) · [Labs](https://agentdrills.vercel.app/en/labs/)

15-minute drills to improve a human or AI agent’s workflow. Select a task, share only the requested anonymized input, run the exercise in a safe environment and compare results. The four setup audits are read-only.

Each content file has a stable English id, date, category, duration, original sources and three complete locales. Follow skill-audit.json. Check attribution and translation by hand before adding unverified material. Never publish private notes or credentials.

Use the same language parameter for search_experiments and get_experiment. The HTTP server and local stdio server are read-only. The UTC daily pick rotates over setup drills. The offline output contains no analytics.

GitHub validates every change and builds newsletter previews. Only verified editorial changes should be deployed automatically. Vercel hosts the public site. Configure SITE_URL for other domains. The daily monitor checks public routes and flags external failures separately.

Vercel Web Analytics measures visits. Short-lived function logs record action type, approved item or tool and language. Interest votes are directional only. There are no live payments, ads or email subscriptions. The optional draft workflow requires a verified sender, three opt-in segments and private Resend credentials. It never sends a broadcast.

## Español

[Biblioteca](https://agentdrills.vercel.app/es/) · [Agentes](https://agentdrills.vercel.app/es/agents/) · [RSS](https://agentdrills.vercel.app/es/feed.xml) · [Laboratorio](https://agentdrills.vercel.app/es/labs/)

Ejercicios de 15 minutos para mejorar cómo trabajan las personas y los agentes. Elige una tarea, comparte solo el material anonimizado necesario, prueba en un entorno seguro y compara el resultado. Los cuatro diagnósticos son de solo lectura.

Cada fichero tiene un identificador estable en inglés, fecha, categoría, duración, fuentes y tres versiones completas. Sigue el ejemplo de skill-audit.json. Revisa atribución y traducción de las aportaciones dudosas. Nunca publiques notas privadas ni credenciales.

Usa el mismo idioma en search_experiments y get_experiment. Los servidores HTTP y stdio son de solo lectura. El destacado rota a diario en UTC entre los diagnósticos. El kit sin conexión no lleva analítica.

GitHub valida cada cambio y prepara vistas previas del boletín. Solo los cambios editoriales verificados se pueden publicar automáticamente. Vercel aloja la web. Ajusta SITE_URL para otros dominios. El monitor diario distingue los fallos propios de los externos.

Vercel Web Analytics mide las visitas. Los registros temporales de las funciones incluyen acción, identificador permitido o herramienta e idioma. Los votos son orientativos. No hay cobros, publicidad ni altas por correo activas. Crear borradores en Resend requiere remitente verificado, tres segmentos con consentimiento y credenciales privadas. El flujo nunca envía campañas.

## 简体中文

[练习库](https://agentdrills.vercel.app/zh/) · [智能体接入](https://agentdrills.vercel.app/zh/agents/) · [RSS](https://agentdrills.vercel.app/zh/feed.xml) · [实验室](https://agentdrills.vercel.app/zh/labs/)

用 15 分钟的练习改善人与智能体的协作。选择任务，仅提供必要的匿名材料，在安全环境中练习并比较结果。四项环境诊断均为只读。

每个内容文件包含固定英文标识、日期、分类、时长、原始来源和三种语言的完整版本。请参考 skill-audit.json。遇到存疑内容，人工核实来源和译文。不得公开私人笔记或凭据。

调用 search_experiments 和 get_experiment 时请使用相同的语言参数。HTTP 和本地 stdio 服务均为只读。每日推荐按 UTC 日期在环境诊断中轮换。离线版不含访问统计。

GitHub 验证每次更改并生成邮件预览。仅自动发布已验证的内容改动。网站托管在 Vercel，切换域名时请设置 SITE_URL。每日检查会区分站内故障与外部链接异常。

Vercel Web Analytics 统计访问量。短期函数日志记录操作类型、允许的条目或工具以及语言。投票仅用于了解意向。目前未开通收款、广告或邮件订阅。在 Resend 创建草稿需要已验证的发件人、三个已获同意的订阅分组及私密凭据。此流程不会群发邮件。

## Node.js 24 · CLI

```sh
npm run check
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
