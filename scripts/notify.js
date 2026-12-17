import { createHash } from "node:crypto";
import { catalog } from "./catalog.js";
const { SITE_URL, RESEND_API_KEY, DIGEST_FROM, DIGEST_TO } = process.env;
const x = catalog.find((x) => x.id === process.argv[2]);
if (!x) throw Error("Especifica un identificador de ficha");
if (!/^https:\/\/[a-z0-9.-]+$/.test(SITE_URL))
  throw Error("Falta el origen HTTPS de producción");
const link = SITE_URL + "/p/" + x.id + "/";
const message = {
  subject: "Traza · " + x.title,
  text: `${x.summary}\n\nEn ${x.minutes} minutos\n${x.steps.map((s, i) => i + 1 + ". " + s).join("\n")}\n\nCómo comprobarlo\n${x.success}\n\n${link}`,
};
if (!process.argv.includes("--send")) console.log(message);
else {
  if (
    !RESEND_API_KEY ||
    !DIGEST_FROM ||
    !/^\S+@[^,;\s@]+$/.test(DIGEST_TO || "") ||
    /[,;]/.test(DIGEST_TO)
  )
    throw Error("Configura el envío individual antes de activarlo");
  const live = await fetch(SITE_URL + "/v1/" + x.id + ".json", {
    signal: AbortSignal.timeout(10000),
  });
  if (!live.ok || JSON.stringify(await live.json()) !== JSON.stringify(x))
    throw Error("La edición aún no está publicada");
  const key = createHash("sha256")
    .update(DIGEST_TO + "|" + x.id)
    .digest("hex");
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + RESEND_API_KEY,
      "Content-Type": "application/json",
      "Idempotency-Key": key,
    },
    body: JSON.stringify({ ...message, from: DIGEST_FROM, to: [DIGEST_TO] }),
    signal: AbortSignal.timeout(15000),
  });
  if (!r.ok) throw Error("Resend HTTP " + r.status);
  console.log("Aceptado por el proveedor", (await r.json()).id);
}
