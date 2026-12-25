// Validates openapi/foyu-api.json as OpenAPI 3.1 and checks this repository's own rules.
import { readFileSync } from "node:fs";
import { validate } from "@readme/openapi-parser";

const file = new URL("../openapi/foyu-api.json", import.meta.url).pathname;
const result = await validate(file);
if (!result.valid) { console.error(JSON.stringify(result.errors, null, 2)); process.exit(1); }
const doc = JSON.parse(readFileSync(file, "utf8"));
const ops = Object.values(doc.paths).flatMap((i) => Object.entries(i).filter(([m]) => ["get", "post", "put", "patch", "delete"].includes(m)).map(([, o]) => o));
const problems = [];
if (ops.some((o) => (o.tags ?? []).includes("Admin"))) problems.push("an Admin route is in the public description");
const internal = Object.keys(doc.paths).filter((p) => /^\/v1\/(admin|review)\/|^\/v1\/agents\/tick$/.test(p));
if (internal.length) problems.push(`internal routes are in the public description: ${internal.join(", ")}`);
const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
if (!readme.includes(`OpenAPI 3.1: ${ops.length} operations`)) problems.push(`the README does not say ${ops.length} operations; run npm run sync`);
if (ops.some((o) => !o.operationId)) problems.push("an operation has no operationId");
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`valid OpenAPI ${doc.openapi}: ${ops.length} operations, no Admin routes`);
