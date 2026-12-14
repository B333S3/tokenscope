// Scan new_pools pages 2-5 for a base token whose pool reserve sits in the
// long-tail band ($50k-$500k), so the mid sample is neither a large cap nor
// a newborn dust pool.
import { loadConfig } from '../src/config.js';
const config = loadConfig();
const H = { 'x-cg-pro-api-key': config.coingeckoApiKey, accept: 'application/json' };
const B = config.coingeckoBaseUrl;
for (let page = 2; page <= 5; page++) {
  const res = await fetch(`${B}/onchain/networks/solana/new_pools?page=${page}`, { headers: H });
  if (!res.ok) { console.log(`page ${page}: ${res.status}`); continue; }
  const pools = (await res.json()).data || [];
  for (const p of pools) {
    const a = p.attributes || {};
    const r = a.reserve_in_usd != null ? Number(a.reserve_in_usd) : null;
    if (r != null && r >= 50000 && r <= 500000) {
      const mint = (p.relationships?.base_token?.data?.id || '').replace(/^solana_/, '');
      console.log(JSON.stringify({ page, pool: a.name, mint, reserveUsd: r, volume24hUsd: a.volume_usd?.h24, createdAt: a.pool_created_at }));
    }
  }
}
console.log('done');
