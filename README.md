# ia-en-practica · Traza

Catálogo editorial español para personas y agentes. Node.js 24, sin dependencias de ejecución. Cada JSON en `content/` es público. La wiki, las notas personales y los borradores permanecen en Notion.

## Arranque
- `npm run check` genera `dist/` y ejecuta los tests.
- `npm start` sirve la web en http://localhost:3000. No usar el servidor local en producción.
- `node scripts/offline.js` tras compilar genera traza.html y traza.json portátiles.
- `SITE_URL=https://tu-dominio.example npm run build` fija el origen canónico HTTPS. En Vercel, configura SITE_URL sin barra final con el dominio estable, importa el repositorio y usa vercel.json. Valida primero una preview y publica main tras revisión. Si no se fija SITE_URL se usa VERCEL_URL o localhost para desarrollo.

## Publicación y control de calidad
El radar diario y la edición semanal son tareas de ChatGPT con Notion. Un borrador aprobado pasa por un PR que añade exclusivamente content/{id}.json. Usa doble-clic.json como referencia. Las claves se validan en scripts/catalog.js. Mantén identificadores estables y un único título por pieza. Toda afirmación atribuida exige comprobación manual de la fuente y fecha. No recopilar datos personales. No importar en bloque contenido privado de Notion.

1. Comprueba los enlaces originales y los permisos del contenido. Evita promesas sin prueba.
2. Ejecuta `npm run check` y revisa el resultado HTML, la instrucción y el criterio de éxito. El chequeo automático valida estructura, no veracidad.
3. Tras aprobar el cambio, Vercel conectado a main recompila HTML, RSS, JSON y Markdown. Si falla, restaura el despliegue anterior y revierte el cambio por PR.
4. `SITE_URL=https://tu-dominio.example npm run monitor` verifica el sitio y las fuentes. El flujo de GitHub Actions corre a las 06:23 UTC y guarda reports/health.json 14 días. Configura SITE_URL como variable de Actions. Por defecto usa https://traza-ia.vercel.app. Si un original bloquea el monitor hay una advertencia. Un error del sitio devuelve código distinto de cero.

## Agentes
- Descubrimiento en /llms.txt. GET /v1/index.json, /v1/{id}.json y /v1/{id}.md. El índice contiene todas las fichas y href. Usar id como clave y comparar el cuerpo al sincronizar. RSS en /feed.xml.
- MCP local por stdio. Configura tu cliente con ${"mcpServers":{"traza":{"command":"node","args":["/ruta/absoluta/ia-en-practica/scripts/mcp.js"]}}}`. Busca con search_experiments y { "query":"Karpathy" }, luego get_experiment y { "id":"wiki-viva" }. El servidor lee la copia local al arrancar. Reinícialo al actualizar. No ejecuta prompts. El mismo catálogo está disponible por HTTP en https://traza-ia.vercel.app/api/mcp.

## Mensajería
RSS permite suscripción sin datos personales. El resumen de ChatGPT es privado. Para un correo transaccional individual solicitado, configura SITE_URL, DIGEST_FROM, DIGEST_TO y RESEND_API_KEY en un gestor de secretos. En Actions solo SITE_URL es variable pública. Verifica dominio y SPF/DKIM en Resend. Previsualiza con `node scripts/notify.js demo`. El envío exige --send y comprobación de la edición en producción. Nunca enviar sin consentimiento. La clave de idempotencia de Resend solo protege durante la ventana del proveedor. Para difusión masiva hacen falta suscripción confirmada, bajas y gestión de rebotes. No hay lista de distribución activa.

## Seguridad
No versionar .env, .vercel, enlaces de vinculación ni credenciales. Los flujos de validación solo leen el repo. El envío es manual y está limitado a main. Mantén verificación humana de contenido y destinatarios.
