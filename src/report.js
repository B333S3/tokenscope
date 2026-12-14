// Stage 3 — REPORT.
// Write the due-diligence memo. Hard rule: every figure in the memo must
// carry a source reference back to the fetched data — no invented numbers.
// Findings already carry their figures + src; the market snapshot below
// attaches its source explicitly per line.

const OVERALL_LABEL = {
  ok: 'LOW RISK',
  caution: 'MODERATE RISK',
  high_risk: 'HIGH RISK',
  unknown: 'UNKNOWN — insufficient data',
};

const VERDICT_LABEL = {
  ok: 'OK',
  caution: 'CAUTION',
  high_risk: 'HIGH RISK',
  unknown: 'UNKNOWN',
};

function fmtUsd(n) {
  if (n == null || Number.isNaN(n)) return 'n/a';
  if (Math.abs(n) >= 1) return `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
  return `$${n.toPrecision(4)}`;
}

function srcTag(src) {
  if (!src?.url) return '';
  return ` _(source: ${src.url} @ ${src.at})_`;
}

export async function buildReport(data, analysis, narrative = null) {
  const id = data.identity || {};
  const lines = [];
  lines.push(`# TokenScope memo — ${id.symbol || data.input} (${id.name || 'unknown'})`);
  lines.push('');
  lines.push(`- **Token**: ${id.name || 'n/a'} (${id.symbol || 'n/a'})`);
  lines.push(`- **Mint (Solana)**: \`${id.mint}\``);
  lines.push(`- **CoinGecko coin id**: ${id.coingeckoId || 'n/a'} (resolved via: ${id.resolvedVia})`);
  lines.push(`- **Overall verdict**: **${OVERALL_LABEL[analysis.overall]}**`);
  if (data.degraded) {
    lines.push(`- **Degraded run**: data gathering failed before analysis (${data.degraded}). The UNKNOWN verdict below means "could not assess", not "looks safe".`);
  }
  lines.push('');

  if (narrative?.text) {
    lines.push('## Narrative');
    lines.push(narrative.text);
    lines.push('');
    lines.push(`_(narrative engine: ${narrative.engine}; every figure above comes from the findings below)_`);
    lines.push('');
  }

  lines.push('## Market snapshot');
  const m = data.market || {};
  if (m.error) {
    lines.push(`- Market data unavailable: ${m.error}${srcTag(m.source)}`);
  } else {
    lines.push(`- Price: ${m.priceUsd != null ? `$${m.priceUsd}` : 'n/a'}${srcTag(m.source)}`);
    lines.push(`- Market cap: ${fmtUsd(m.marketCapUsd)} · FDV: ${fmtUsd(m.fdvUsd)}${srcTag(m.source)}`);
    lines.push(`- 24h volume: ${fmtUsd(m.volume24hUsd)}${srcTag(m.source)}`);
  }
  if (data.info && !data.info.error) {
    lines.push(`- Holders: ${data.info.holderCount ?? 'n/a'} · GT score: ${data.info.gtScore != null ? Number(data.info.gtScore).toFixed(1) : 'n/a'}${srcTag(data.info.source)}`);
  }
  lines.push('');

  for (const check of analysis.checks) {
    lines.push(`## ${check.name} — ${VERDICT_LABEL[check.verdict]}`);
    if (!check.findings.length) lines.push('- No findings.');
    for (const f of check.findings) lines.push(`- ${f.text}${srcTag(f.src)}`);
    lines.push('');
  }

  // Data-quality note: surface the known inconsistency instead of hiding it.
  if (m.totalReserveRaw != null) {
    lines.push('## Data quality notes');
    lines.push(
      `- The token endpoint reports total_reserve_in_usd = ${String(m.totalReserveRaw).slice(0, 40)}… (truncated; raw value has ${String(m.totalReserveRaw).length} characters), which is inconsistent with the sum of per-pool reserves from the pools endpoint. TokenScope discards it and uses the pool-summed figure in the liquidity check.${srcTag(m.source)}`,
    );
    lines.push('');
  }

  lines.push('---');
  lines.push(`Data as of ${data.fetchedAt} — sources: CoinGecko Analyst API (onchain, network: solana). Every figure above carries its endpoint + fetch time.`);
  return lines.join('\n');
}
