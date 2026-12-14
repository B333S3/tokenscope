// TokenScope agent — main entry.
// Pipeline: entitlement probe → fetch → analyze → report.
// Usage: node src/agent.js <mint-address-or-ticker>
// Writes the raw data bundle + memo into work/ and prints the memo.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig } from './config.js';
import { fetchTokenData, probeEntitlement } from './fetch.js';
import { analyzeToken } from './analyze.js';
import { narrate } from './narrate.js';
import { buildReport } from './report.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// Minimal bundle used when the token cannot even be resolved (bad ticker,
// API down, rate limited). analyzeToken() over this yields all-UNKNOWN
// checks, so the memo states a clear degraded verdict instead of crashing.
function degradedData(input, reason) {
  const at = new Date().toISOString();
  const src = { url: 'unavailable', at };
  return {
    input,
    fetchedAt: at,
    degraded: reason,
    identity: { mint: 'unresolved', symbol: null, name: null, coingeckoId: null, resolvedVia: `FAILED — ${reason}` },
    market: { error: reason, source: src },
    info: { error: reason, source: src },
    pools: [],
    poolsSource: src,
    poolsError: reason,
    holders: { error: reason, source: src },
    security: { error: reason, source: src },
    newPoolSignals: [],
    newPoolsSource: src,
    newPoolsError: reason,
  };
}

async function main() {
  const input = process.argv[2];
  if (!input) {
    console.error('Usage: node src/agent.js <mint-address-or-ticker>');
    process.exit(1);
  }
  const config = loadConfig();

  let entitlement;
  try {
    entitlement = await probeEntitlement(config);
    console.error(
      `[entitlement] plan=${entitlement.plan} rpm=${entitlement.rateLimitPerMinute} ` +
        `monthly credit=${entitlement.monthlyCallCredit} used=${entitlement.currentMonthlyCalls} ` +
        `remaining=${entitlement.remainingMonthlyCalls}`,
    );
  } catch (err) {
    entitlement = { error: err.message };
    console.error(`[entitlement] probe failed (${err.message}); continuing in degraded mode.`);
  }

  let data;
  try {
    data = await fetchTokenData(config, input);
  } catch (err) {
    console.error(`[fetch] hard failure (${err.message}); emitting degraded memo.`);
    data = degradedData(input, err.message);
  }
  data.entitlement = entitlement;
  const analysis = await analyzeToken(data);
  const narrative = await narrate(config, data, analysis);
  console.error(`[narrate] engine=${narrative.engine}`);
  const memo = await buildReport(data, analysis, narrative);

  const stamp = data.fetchedAt.replace(/[:.]/g, '-');
  const slug = (data.identity?.symbol || 'token').toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const outDir = join(ROOT, 'work');
  mkdirSync(outDir, { recursive: true });
  const bundlePath = join(outDir, `bundle-${slug}-${stamp}.json`);
  const memoPath = join(outDir, `memo-${slug}-${stamp}.md`);
  writeFileSync(bundlePath, JSON.stringify({ data, analysis, narrative }, null, 2));
  writeFileSync(memoPath, memo + '\n');
  console.error(`[out] bundle → ${bundlePath}`);
  console.error(`[out] memo   → ${memoPath}`);

  console.log(memo);
}

main().catch((err) => {
  console.error('TokenScope failed:', err.message);
  process.exit(1);
});
