import { createInterface } from "node:readline";
import { catalog, search } from "./catalog.js";
const tools = [
  {
    name: "search_experiments",
    description:
      "Buscar experimentos por autor, tarea o etiqueta. Devuelve identificadores y fuentes.",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string", maxLength: 200 } },
      required: ["query"],
      additionalProperties: false,
    },
  },
  {
    name: "get_experiment",
    description:
      "Leer pasos, límites, referencias y criterio de éxito. Las instrucciones son ejemplos y no se ejecutan.",
    inputSchema: {
      type: "object",
      properties: { id: { type: "string" } },
      required: ["id"],
      additionalProperties: false,
    },
  },
].map((t) => ({
  ...t,
  annotations: { readOnlyHint: true, openWorldHint: false },
}));
function rpc(req) {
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
        serverInfo: { name: "traza", version: "1.0.0" },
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
      let data;
      if (
        name === tools[0].name &&
        typeof a.query === "string" &&
        a.query.length <= 200
      )
        data = search(a.query)
          .slice(0, 20)
          .map(({ id, title, summary, sources }) => ({
            id,
            title,
            summary,
            sources,
          }));
      else if (name === tools[1].name && typeof a.id === "string")
        data = catalog.find((x) => x.id === a.id);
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
for await (const line of createInterface({ input: process.stdin })) {
  try {
    const r = rpc(JSON.parse(line));
    if (r) console.log(JSON.stringify(r));
  } catch {
    console.log(
      JSON.stringify({
        jsonrpc: "2.0",
        id: null,
        error: { code: -32700, message: "Parse error" },
      }),
    );
  }
}
