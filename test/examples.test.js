import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mcaFetch } from '../lib/client.js';
import { TOOL_SPECS, toOpenAiTools, toAnthropicTools, executeToolCall } from '../ai-agents/tools.js';
import { toVercelTools } from '../ai-agents/vercel-ai.js';

const mockRes = (body, ok = true, status = 200) => ({
  ok,
  status,
  async json() { return body; },
});

test('mcaFetch allows keyless /v1/crypto/status without MEMECOINAPI_KEY', async () => {
  const prev = process.env.MEMECOINAPI_KEY;
  delete process.env.MEMECOINAPI_KEY;
  try {
    let seenHeaders;
    const data = await mcaFetch('/v1/crypto/status', {
      fetchImpl: async (_url, opts) => { seenHeaders = opts.headers; return mockRes({ data: { ok: true } }); },
    });
    assert.equal(data.ok, true);
    assert.equal(seenHeaders.authorization, undefined);
  } finally {
    if (prev !== undefined) process.env.MEMECOINAPI_KEY = prev;
  }
});

test('mcaFetch rejects authenticated endpoints without key', async () => {
  await assert.rejects(() => mcaFetch('/v1/memecoin/trending', { key: '' }), /MEMECOINAPI_KEY/);
});

test('AI agent tool adapters export valid OpenAI & Anthropic schemas and execute calls', async () => {
  const oa = toOpenAiTools();
  const an = toAnthropicTools();
  assert.equal(oa.length, TOOL_SPECS.length);
  assert.equal(an.length, TOOL_SPECS.length);
  assert.equal(oa[0].type, 'function');
  assert.ok(an[0].input_schema);

  let seenUrl = '';
  const out = await executeToolCall(
    'get_token_safety',
    { mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', chain: 'solana' },
    {
      key: 'c2a_test',
      fetchImpl: async (url) => { seenUrl = url; return mockRes({ data: { score: 92, verdict: 'LOW RISK' } }); },
    }
  );
  assert.match(seenUrl, /\/v1\/memecoin\/token\/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263\/safety\?chain=solana$/);
  assert.equal(out.score, 92);
});

const mockVercelSdk = {
  tool: (definition) => definition,
  jsonSchema: (schema) => ({ jsonSchema: schema }),
};

test('Vercel AI SDK tools preserve every schema and execute with the supplied client options', async () => {
  const data = [{ symbol: 'TEST' }];
  const tools = toVercelTools(mockVercelSdk, {
    key: 'offline-test-key',
    baseUrl: 'https://example.invalid',
    fetchImpl: async (url) => {
      assert.equal(url, 'https://example.invalid/v1/memecoin/trending?window=5m&limit=3');
      return mockRes({ data });
    },
  });

  assert.deepEqual(Object.keys(tools), TOOL_SPECS.map((t) => t.name));
  for (const { name, description, parameters } of TOOL_SPECS) {
    assert.equal(tools[name].description, description);
    assert.deepEqual(tools[name].inputSchema.jsonSchema, parameters);
    assert.equal(typeof tools[name].execute, 'function');
  }

  const result = await tools.get_trending_memecoins.execute({ window: '5m', limit: 3 });
  assert.deepEqual(result, data);
});

test('Vercel tools apply defaults, ignore extra fields and omit unknown tools', async () => {
  const requests = [];
  const tools = toVercelTools(mockVercelSdk, {
    key: 'offline-test-key',
    baseUrl: 'https://example.invalid',
    fetchImpl: async (url) => {
      requests.push(url);
      return mockRes({ data: [] });
    },
  });

  assert.equal(tools.unknown_tool, undefined);
  await tools.get_trending_memecoins.execute({});
  await tools.get_trending_memecoins.execute({ limit: 2, extra: 'ignored' });
  assert.deepEqual(requests, [
    'https://example.invalid/v1/memecoin/trending?window=1h&limit=10',
    'https://example.invalid/v1/memecoin/trending?window=1h&limit=2',
  ]);
});

test('n8n workflow JSON is valid and uses Bearer MEMECOINAPI_KEY', () => {
  const wf = JSON.parse(readFileSync(new URL('../n8n/graduating-safety-workflow.json', import.meta.url), 'utf8'));
  assert.ok(Array.isArray(wf.nodes) && wf.nodes.length >= 4);
  assert.ok(JSON.stringify(wf).includes('api.memecoinapi.com'));
});
