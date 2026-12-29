// Zero-dependency client helper shared by all Node.js & AI-agent examples.
// Get a free API key at https://memecoinapi.com/keys

export const API_BASE = 'https://api.memecoinapi.com';

export async function mcaFetch(path, { key = process.env.MEMECOINAPI_KEY, query, fetchImpl = globalThis.fetch, baseUrl = process.env.MEMECOINAPI_URL || API_BASE, timeoutMs = 15000 } = {}) {
  const isKeyless = path === '/v1/crypto/status' || path === '/v1/crypto/feed';
  if (!isKeyless && !key) {
    throw new Error('Missing MEMECOINAPI_KEY. Create one at https://memecoinapi.com/keys');
  }
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(query || {})) {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  }
  const url = `${baseUrl.replace(/\/$/, '')}${path}${qs.toString() ? `?${qs}` : ''}`;
  const res = await fetchImpl(url, {
    headers: {
      accept: 'application/json',
      ...(key ? { authorization: `Bearer ${key}` } : {}),
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(json?.error?.message || `HTTP ${res.status}`);
  return json?.data ?? json;
}
