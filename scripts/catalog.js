import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
const folder = new URL("../content/", import.meta.url);
export const fields =
  "id date topic title summary minutes input idea steps prompt success limit sources tags".split(
    " ",
  );
const exact = (obj, keys) =>
  assert.deepEqual(Object.keys(obj).sort(), [...keys].sort());
function string(s) {
  assert(
    typeof s === "string" &&
      s.trim() &&
      s.length <= 2500 &&
      !/[<>\x00-\x1f]/.test(s),
  );
}
export function validate(x) {
  exact(x, fields);
  for (const k of fields.filter(
    (k) => !["minutes", "sources", "tags", "steps"].includes(k),
  ))
    string(x[k]);
  assert(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(x.id));
  assert(new Date(x.date).toISOString().slice(0, 10) === x.date);
  assert(Number.isInteger(x.minutes) && x.minutes > 0 && x.minutes <= 60);
  for (const list of [x.tags, x.steps]) {
    assert(Array.isArray(list) && list.length);
    list.forEach(string);
  }
  assert(Array.isArray(x.sources) && x.sources.length);
  for (const s of x.sources) {
    exact(s, ["author", "title", "url"]);
    Object.values(s).forEach(string);
    const u = new URL(s.url);
    assert(u.protocol === "https:" && !u.username && !u.password);
  }
  return x;
}
export const catalog = readdirSync(folder)
  .filter((n) => n.endsWith(".json"))
  .map((n) => {
    const x = validate(JSON.parse(readFileSync(new URL(n, folder), "utf8")));
    assert.equal(n, x.id + ".json");
    return x;
  })
  .sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      Number(b.topic === "Entorno") - Number(a.topic === "Entorno") ||
      Number(b.id === "doble-clic") - Number(a.id === "doble-clic") ||
      a.id.localeCompare(b.id),
  );
assert(
  catalog.length &&
    new Set(catalog.map((x) => x.title)).size === catalog.length,
);
export function search(q = "") {
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
  return catalog.filter((x) =>
    norm(q)
      .trim()
      .split(/\s+/)
      .every((w) => norm(JSON.stringify(Object.values(x))).includes(w)),
  );
}
