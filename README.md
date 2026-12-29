# Memecoin API — Starter Kits & AI Agent Integrations

Official copy-paste templates for **[memecoinapi.com](https://memecoinapi.com)** (88 read-only Solana, pump.fun & multi-chain crypto endpoints + hosted Streamable HTTP MCP).

- **Get an API key:** https://memecoinapi.com/keys
- **OpenAPI 3.0 Spec:** https://api.memecoinapi.com/openapi.json
- **Hosted MCP URL:** `https://api.memecoinapi.com/mcp`
- **Official SDKs:** [`blixtrade/memecoin-api`](https://github.com/blixtrade/memecoin-api) (JS/TS) · [`blixtrade/memecoin-api-python`](https://github.com/blixtrade/memecoin-api-python) (Python) · [`blixtrade/memecoin-mcp-server`](https://github.com/blixtrade/memecoin-mcp-server) (MCP)

---

## Included Templates

| Folder | Stack | What It Does |
|---|---|---|
| [`ai-agents/`](./ai-agents/tools.js) | OpenAI · Anthropic Claude · [Vercel AI SDK](./ai-agents/vercel-ai.js) | Zero-dep tool definitions + executor for token safety, bonding curves, trending coins, graduating coins & wallet PnL |
| [`n8n/`](./n8n/graduating-safety-workflow.json) | n8n (no-code) | Importable workflow: poll graduating pump.fun coins every 5m and enrich each with its 0–99 safety score |
| [`google-sheets/`](./google-sheets/memecoinapi.gs) | Google Apps Script | Custom sheet formulas: `=MEMECOIN_PRICE()`, `=MEMECOIN_SAFETY()`, `=MEMECOIN_CURVE()` |
| [`python/`](./python/graduating_safety.py) | Python 3 (stdlib only) | Zero-dep script joining graduating launches with safety verdicts |

## Vercel AI SDK

Use your app's `ai` package to build the tool map for `generateText` or `streamText`.
With `AI_GATEWAY_API_KEY` and `MEMECOINAPI_KEY` set, this example allows a second step so the model can summarize the tool result.

```js
import { generateText, jsonSchema, stepCountIs, tool } from 'ai';
import { toVercelTools } from './ai-agents/vercel-ai.js';

const tools = toVercelTools({ tool, jsonSchema });
const { text } = await generateText({
  model: 'openai/gpt-4o-mini',
  tools,
  prompt: 'Use get_trending_memecoins to list three trending memecoins from the past hour.',
  stopWhen: stepCountIs(2),
});
console.log(text);
```

Tool calls use `MEMECOINAPI_KEY` by default. To override client options such as `fetchImpl`, pass them as the second argument to `toVercelTools`.

## Hosted MCP (Zero Install — Claude / Cursor / Windsurf)

Connect directly to the hosted Streamable HTTP MCP endpoint:

```json
{
  "mcpServers": {
    "memecoinapi": {
      "url": "https://api.memecoinapi.com/mcp",
      "headers": {
        "Authorization": "Bearer c2a_your_key"
      }
    }
  }
}
```

## Run Offline Tests

```bash
npm test
```

## Contributing

Want to add a LangChain, CrewAI, ElizaOS, Cloudflare Worker, or Jupyter Notebook template? Check the open `good first issue` tickets and open a PR!

## License

MIT
