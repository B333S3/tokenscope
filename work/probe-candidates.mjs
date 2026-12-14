// Candidate picker for sample runs: scan Solana new_pools, pull token info
// for the freshest base tokens, and print the signals the checklist keys on
// (liquidity, pool age, mint/freeze authority, gt_score) so sample choice is
// evidence-based. Read-only; prints no secrets.
import { loadConfig } from '../src/config.js';

const config = loadConfig();
const H = { 'x-cg-pro-api-key': config.coingeckoApiKey, accept: 'application/json' };
const B = config.coingeckoBaseUrl;

async function get(path) {
  const res = await fetch(`${B}${path}`, { headers: H });
  if (!res.ok) throw new Error(`${res.status} ${path}`);
  return res.json();
}

const pools = (await get('/onchain/networks/solana/new_pools?page=1')).data || [];
const now = Date.now();
const seen = new Map();
for (const p of pools) {
  const a = p.attributes || {};
  const baseId = p.relationships?.base_token?.data?.id || '';
  const mint = baseId.replace(/^solana_/, '');
  if (!mint || seen.has(mint)) continue;
  const ageH = a.pool_created_at ? (now - new Date(a.pool_created_at).getTime()) / 3600000 : null;
  seen.set(mint, {
    mint,
    pool: a.name,
    reserveUsd: a.reserve_in_usd != null ? Number(a.reserve_in_usd) : null,
    volume24hUsd: a.volume_usd?.h24 != null ? Number(a.volume_usd.h24) : null,
    ageHours: ageH != null ? Number(ageH.toFixed(1)) : null,
  });
}
const candidates = [...seen.values()].slice(0, 12);
for (const c of candidates) {
  try {
    const info = (await get(`/onchain/networks/solana/tokens/${c.mint}/info`)).data?.attributes || {};
    c.symbol = info.symbol;
    c.name = info.name;
    c.mintAuthority = info.mint_authority;
    c.freezeAuthority = info.freeze_authority;
    c.gtScore = info.gt_score;
    c.holders = info.holders?.count ?? null;
  } catch (e) {
    c.infoError = e.message;
  }
  console.log(JSON.stringify(c));
}
