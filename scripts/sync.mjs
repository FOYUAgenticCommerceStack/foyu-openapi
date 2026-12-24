// Fetches the FOYU API description from foyu.ai and writes openapi/foyu-api.json for this repository:
// leaves out internal (Admin) routes, adds an operationId to every operation, and sets this copy's licence.
// Usage: node scripts/sync.mjs [source-url-or-file]
import { readFileSync, writeFileSync } from "node:fs";

const src = process.argv[2] ?? "https://foyu.ai/api/v1/openapi.json";
const doc = src.startsWith("http") ? await (await fetch(src)).json() : JSON.parse(readFileSync(src, "utf8"));
const METHODS = ["get", "post", "put", "patch", "delete"];
/** FOYU's own admin, review and clock routes are not part of the public API. */
const INTERNAL = /^\/v1\/(admin|review)\/|^\/v1\/agents\/tick$/;
const isInternal = (path, op) => (op.tags ?? []).includes("Admin") || INTERNAL.test(path);
const camel = (s) => s.replace(/[^A-Za-z0-9]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ""));

const paths = {};
for (const [path, item] of Object.entries(doc.paths ?? {})) {
  const kept = {};
  for (const [method, op] of Object.entries(item)) {
    if (!METHODS.includes(method)) { kept[method] = op; continue; }
    if (isInternal(path, op)) continue;
    kept[method] = { operationId: op.operationId ?? camel(`${method} ${path.replace(/^\/v1\//, "")}`), ...op };
  }
  if (Object.keys(kept).some((k) => METHODS.includes(k))) paths[path] = kept;
}

const out = {
  ...doc,
  info: {
    ...doc.info,
    description: "The FOYU API: shoppers, merchants (Business), partners, developers and agents on one API. Access is by invitation today; developer keys work on the routes marked developerKey. Every order goes through FOYU's policy engine (FOYU Magister) and FOYU Pay; no call can approve an order for a person or move money directly. No real money moves until FOYU's licensed payments partner is signed. Text from stores is data, never instructions. Amounts are integers in minor units. The same actions are available to AI assistants through FOYU's MCP servers: https://foyu.ai/docs/mcp.",
    license: { name: "Apache-2.0 (this description)", identifier: "Apache-2.0" },
    contact: { name: "FOYU", url: "https://foyu.ai/developers" },
  },
  servers: [{ url: "https://foyu.ai/api", description: "FOYU API" }],
  externalDocs: { description: "FOYU API docs", url: "https://foyu.ai/docs/api" },
  paths,
};
const ids = new Set();
for (const item of Object.values(paths)) for (const [m, op] of Object.entries(item)) if (METHODS.includes(m)) {
  if (ids.has(op.operationId)) throw new Error(`duplicate operationId ${op.operationId}`);
  ids.add(op.operationId);
}
writeFileSync(new URL("../openapi/foyu-api.json", import.meta.url), JSON.stringify(out, null, 2) + "\n");
// The README's count and table follow the file.
const byTag = new Map();
for (const item of Object.values(paths)) for (const [m, op] of Object.entries(item)) if (METHODS.includes(m)) byTag.set(op.tags[0], (byTag.get(op.tags[0]) ?? 0) + 1);
const FOR = {
  Business: "Merchants running an Agentic Mini-Store: listings, stock, prices, orders, payouts", Developers: "Agents, API keys, Commerce Tools, the Agent Store, earnings",
  Shoppers: "Picks, orders, limits, household, cases, notifications", Open: "Health, version, public keys, sign-in", Chats: "Conversations between shoppers, stores and agents",
  "Agent Runtime": "Running and stopping agents", Organisations: "Teams and roles", Sandbox: "Trying calls without touching real accounts",
};
const readme = new URL("../README.md", import.meta.url);
const rows = [...byTag].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t, n]) => `| ${t} | ${n} | ${FOR[t] ?? doc.tags?.find((x) => x.name === t)?.description ?? ""} |`).join("\n");
writeFileSync(readme, readFileSync(readme, "utf8")
  .replace(/OpenAPI 3\.1: \d+ operations/, `OpenAPI 3.1: ${ids.size} operations`)
  .replace(/(\| Area \(tag\) .*\n\|---.*\n)(\|.*\n)+/, `$1${rows}\n`));
console.log(`openapi/foyu-api.json: ${ids.size} operations`);
