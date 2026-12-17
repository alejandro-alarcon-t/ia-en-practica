import { createInterface } from "node:readline";
import {rpc} from "./rpc.js";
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
