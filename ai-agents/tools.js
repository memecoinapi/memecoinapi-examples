// Framework-agnostic AI Agent tool definitions for OpenAI, Anthropic Claude, and Vercel AI SDK.
// Zero dependencies — drop into any agent loop to give it live Solana, pump.fun & multi-chain data.

import { mcaFetch } from '../lib/client.js';

export const TOOL_SPECS = [
  {
    name: 'get_token_safety',
    description: 'Check a memecoin safety score (0-99), mint/freeze authority, holder concentration, and plain-English risk verdict.',
    parameters: {
      type: 'object',
      properties: {
        mint: { type: 'string', description: 'Token mint or contract address.' },
        chain: { type: 'string', description: 'Chain slug (default solana; also base, bsc, ethereum, arbitrum).' },
      },
      required: ['mint'],
    },
    run: ({ mint, chain }, opts) => mcaFetch(`/v1/memecoin/token/${encodeURIComponent(mint)}/safety`, { ...opts, query: { chain } }),
  },
  {
    name: 'get_bonding_curve',
    description: 'Read a pump.fun token bonding curve progress %, SOL remaining to graduate, and current market cap.',
    parameters: {
      type: 'object',
      properties: {
        mint: { type: 'string', description: 'pump.fun token mint address.' },
      },
      required: ['mint'],
    },
    run: ({ mint }, opts) => mcaFetch(`/v1/memecoin/token/${encodeURIComponent(mint)}/curve`, opts),
  },
  {
    name: 'get_trending_memecoins',
    description: 'List currently trending memecoins by volume and market cap across supported chains.',
    parameters: {
      type: 'object',
      properties: {
        window: { type: 'string', enum: ['5m', '1h', '24h'], description: 'Lookback window.' },
        limit: { type: 'integer', description: 'Number of tokens to return (1-50).' },
      },
    },
    run: ({ window = '1h', limit = 10 } = {}, opts) => mcaFetch('/v1/memecoin/trending', { ...opts, query: { window, limit } }),
  },
  {
    name: 'get_graduating_tokens',
    description: 'List pump.fun coins currently 80%+ through their bonding curve and closest to migrating to a DEX pool.',
    parameters: {
      type: 'object',
      properties: {
        limit: { type: 'integer', description: 'Number of tokens to return (1-50).' },
      },
    },
    run: ({ limit = 15 } = {}, opts) => mcaFetch('/v1/memecoin/graduating', { ...opts, query: { limit } }),
  },
  {
    name: 'get_wallet_pnl',
    description: 'Get realized and unrealized PnL for a Solana wallet on a given token mint.',
    parameters: {
      type: 'object',
      properties: {
        wallet: { type: 'string', description: 'Solana wallet address.' },
        mint: { type: 'string', description: 'Token mint address.' },
      },
      required: ['wallet', 'mint'],
    },
    run: ({ wallet, mint }, opts) => mcaFetch(`/v1/memecoin/wallet/${encodeURIComponent(wallet)}/pnl`, { ...opts, query: { mint } }),
  },
];

/** OpenAI Chat Completions / Responses API tool array. */
export const toOpenAiTools = () =>
  TOOL_SPECS.map((t) => ({
    type: 'function',
    function: { name: t.name, description: t.description, parameters: t.parameters },
  }));

/** Anthropic Claude Messages API tool array. */
export const toAnthropicTools = () =>
  TOOL_SPECS.map((t) => ({
    name: t.name,
    description: t.description,
    input_schema: t.parameters,
  }));

/** Execute any tool call returned by OpenAI, Anthropic, or Vercel AI SDK. */
export async function executeToolCall(name, args = {}, opts = {}) {
  const tool = TOOL_SPECS.find((t) => t.name === name);
  if (!tool) throw new Error(`Unknown Memecoin API tool: ${name}`);
  return tool.run(args, opts);
}
