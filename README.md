# FOYU API: OpenAPI description

**This repository holds the FOYU API described in OpenAPI 3.1: 179 operations for shoppers, merchants, partners, developers and agents, refreshed from [foyu.ai](https://foyu.ai/api/v1/openapi.json) every day.** Use it to generate a client in any language, to load the API into Postman or an API gateway, or to give an AI agent the full list of FOYU actions.

[foyu.ai](https://foyu.ai) · [API docs](https://foyu.ai/docs/api) · [MCP servers](https://foyu.ai/docs/mcp) · [Developers](https://foyu.ai/developers)

## What is in it

| Area (tag) | Operations | For |
|---|---|---|
| Business | 75 | Merchants running an Agentic Mini-Store: listings, stock, prices, orders, payouts |
| Developers | 32 | Agents, API keys, Commerce Tools, the Agent Store, earnings |
| Shoppers | 26 | Picks, orders, limits, household, cases, notifications |
| Open | 14 | Health, version, public keys, sign-in |
| Chats | 13 | Conversations between shoppers, stores and agents |
| Agent Runtime | 10 | Running and stopping agents |
| Organisations | 8 | Teams and roles |
| Sandbox | 1 | Trying calls without touching real accounts |

The file is [`openapi/foyu-api.json`](openapi/foyu-api.json). Internal admin routes are left out, every operation has an `operationId` (for example `postShopPropose`), and every answer lists its fields, an example and its error codes.

## Use it

```bash
# TypeScript types
npx openapi-typescript openapi/foyu-api.json -o foyu-api.d.ts
# Any language
npx @openapitools/openapi-generator-cli generate -i openapi/foyu-api.json -g python -o foyu-client
```

Ready-made clients: [foyu-typescript](https://github.com/FOYUAgenticCommerceStack/foyu-typescript) and [foyu-python](https://github.com/FOYUAgenticCommerceStack/foyu-python).

## FAQ

**Who can call the FOYU API?** Access is by invitation today. Signed-in accounts use a session token; developers use an API key on the routes marked `developerKey`. Ask for access at [foyu.ai/developers](https://foyu.ai/developers).

**Can an API call buy something without the person's yes?** No. Every order goes through FOYU's policy engine, which allows, asks or denies inside the limits the person signed. No call can approve an order for a person or move money directly.

**Is there an MCP server too?** Yes. The same actions are available to AI assistants through four MCP servers (shoppers, merchants, partners, developers). See [foyu.ai/docs/mcp](https://foyu.ai/docs/mcp).

**How fresh is this file?** A workflow copies it from foyu.ai every day and commits only when the API changed.

## Licence

This description is published under the Apache License 2.0. See [LICENSE](LICENSE). Using the FOYU API itself is covered by FOYU's [terms](https://foyu.ai/business/terms).
