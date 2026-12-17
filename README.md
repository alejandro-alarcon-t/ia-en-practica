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
