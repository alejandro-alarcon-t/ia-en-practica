import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
const mime = {
  html: "text/html",
  css: "text/css",
  js: "text/javascript",
  json: "application/json",
  svg: "image/svg+xml",
  xml: "application/xml",
  md: "text/plain",
  txt: "text/plain",
};
createServer(async (req, res) => {
  try {
    let path = new URL(req.url, "http://localhost").pathname;
    if (path.endsWith("/")) path += "index.html";
    const file = resolve("dist", "." + path);
    if (!file.startsWith(resolve("dist") + "/")) throw Error();
    const data = await readFile(file);
    res.setHeader(
      "content-type",
      (mime[extname(file).slice(1)] || "application/octet-stream") +
        "; charset=utf-8",
    );
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("No encontrado");
  }
}).listen(3000, "0.0.0.0");
