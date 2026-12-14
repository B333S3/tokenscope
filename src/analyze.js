// Stage 2 — ANALYZE.
// Run the due-diligence checklist over the fetched bundle. Each check
// returns a verdict plus findings; every finding carries the figure and
// the source it came from (endpoint + fetch time), via `src` refs.
//
// Verdicts: 'ok' | 'caution' | 'high_risk' | 'unknown'.
// Severity order for the overall roll-up: high_risk > caution > ok.

const SEVERITY = { ok: 0, caution: 1, high_risk: 2 };

function worst(verdicts) {
  let w = null;
  for (const v of verdicts) {
    if (v === 'unknown') continue;
    if (w === null || SEVERITY[v] > SEVERITY[w]) w = v;
  }
  return w ?? 'unknown';
}

const daysAgo = (iso, now) =>
  iso ? Math.max(0, (now - new Date(iso).getTime()) / 86400000) : null;

export function checkLiquidity(data) {
  const findings = [];
  if (!data.pools.length) {
    return { name: 'liquidity', verdict: 'unknown', findings: [{ text: `No pools returned (${data.poolsError || 'empty list'}).`, src: data.poolsSource }] };
  }
  const withReserve = data.pools.filter((p) => p.reserveUsd != null);
  const total = withReserve.reduce((s, p) => s + p.reserveUsd, 0);
  const sorted = [...withReserve].sort((a, b) => b.reserveUsd - a.reserveUsd);
  const topShare = total > 0 ? (sorted[0].reserveUsd / total) * 100 : 0;
  const deepPools = withReserve.filter((p) => p.reserveUsd >= 10000).length;

  findings.push({
    text: `Total liquidity across ${withReserve.length} pools: $${total.toFixed(2)} (summed from per-pool reserves; the token endpoint's own total_reserve_in_usd figure is inconsistent with this and is not used).`,
    src: data.poolsSource,
  });
  findings.push({
    text: `Largest pool ${sorted[0].name} (${sorted[0].dex || 'unknown dex'}) holds ${topShare.toFixed(1)}% of liquidity; ${deepPools} pool(s) above $10k reserve.`,
    src: data.poolsSource,
  });

  let verdict = 'ok';
  if (total < 50000) verdict = 'high_risk';
  else if (total < 500000) verdict = 'caution';
  if (topShare > 80 && data.pools.length > 1) {
    findings.push({ text: `Single-pool dominance: ${topShare.toFixed(1)}% in one pool — exit liquidity depends on one venue.`, src: data.poolsSource });
    if (verdict === 'ok') verdict = 'caution';
  }
  return { name: 'liquidity', verdict, findings };
}

export function checkHolderConcentration(data) {
  const findings = [];
  const h = data.holders;
  if (!h || h.error || !h.top?.length) {
    return { name: 'holder_concentration', verdict: 'unknown', findings: [{ text: `Top-holder data unavailable (${h?.error || 'empty'}).`, src: h?.source || data.poolsSource }] };
  }
  const top1 = h.top[0].percentage;
  const top10 = h.top.reduce((s, x) => s + x.percentage, 0);
  findings.push({
    text: `Top wallet holds ${top1.toFixed(2)}% of supply; top ${h.top.length} wallets hold ${top10.toFixed(2)}%.`,
    src: h.source,
  });
  if (data.info?.distribution?.top_10 != null) {
    findings.push({
      text: `Token-info distribution cross-check: top_10 = ${data.info.distribution.top_10}%, holder count ${data.info.holderCount ?? 'n/a'}.`,
      src: data.info.source,
    });
  }
  let verdict = 'ok';
  if (top10 > 50 || top1 > 20) verdict = 'high_risk';
  else if (top10 > 30 || top1 > 10) verdict = 'caution';
  return { name: 'holder_concentration', verdict, findings };
}

export function checkNewPoolAnomalies(data) {
  const findings = [];
  const now = Date.now();
  if (!data.pools.length) {
    return { name: 'new_pool_anomalies', verdict: 'unknown', findings: [{ text: 'No pool data to assess pool age / churn.', src: data.poolsSource }] };
  }
  const ages = data.pools.map((p) => ({ p, age: daysAgo(p.createdAt, now) })).filter((x) => x.age != null);
  const newest = ages.reduce((a, b) => (a.age <= b.age ? a : b));
  const totalVol = data.pools.reduce((s, p) => s + (p.volume24hUsd || 0), 0);
  const youngPools = ages.filter((x) => x.age < 7);
  const youngVol = youngPools.reduce((s, x) => s + (x.p.volume24hUsd || 0), 0);
  const youngShare = totalVol > 0 ? (youngVol / totalVol) * 100 : 0;

  findings.push({
    text: `Newest pool for this token (${newest.p.name}) is ${newest.age.toFixed(1)} days old; ${youngPools.length} of ${data.pools.length} pools are younger than 7 days, accounting for ${youngShare.toFixed(1)}% of the token's 24h pool volume.`,
    src: data.poolsSource,
  });
  if (data.newPoolSignals.length) {
    findings.push({
      text: `Network context: Solana new-pool feed currently lists ${data.newPoolSignals.length} fresh pools (screening baseline, not token-specific).`,
      src: data.newPoolsSource,
    });
  }
  let verdict = 'ok';
  if (youngShare > 50) verdict = 'caution';
  if (newest.age < 1 && (newest.p.volume24hUsd || 0) > 100000) verdict = 'high_risk';
  return { name: 'new_pool_anomalies', verdict, findings };
}

export function checkSecurityFlags(data) {
  const findings = [];
  const s = data.security;
  if (!s || s.error) {
    return { name: 'security_flags', verdict: 'unknown', findings: [{ text: `Security info unavailable (${s?.error || 'empty'}).`, src: s?.source || data.poolsSource }] };
  }
  findings.push({
    text: `Mint authority: ${s.mintAuthority}; freeze authority: ${s.freezeAuthority}; honeypot flag: ${s.isHoneypot}.`,
    src: s.source,
  });
  let verdict = 'ok';
  if (s.mintAuthority !== 'no' || s.freezeAuthority !== 'no') {
    verdict = 'high_risk';
    findings.push({ text: 'Mint and/or freeze authority is still active — supply can be inflated or wallets frozen by the authority holder.', src: s.source });
  }
  if (s.isHoneypot === 'yes') verdict = 'high_risk';
  if (data.info?.gtScore != null) {
    findings.push({ text: `GeckoTerminal score: ${Number(data.info.gtScore).toFixed(1)} / 100 (verified: ${data.info.gtVerified}).`, src: data.info.source });
    if (data.info.gtScore < 40 && verdict === 'ok') verdict = 'caution';
  }
  if (data.info?.developerHoldingPct != null) {
    findings.push({ text: `Developer holding: ${data.info.developerHoldingPct}% of supply.`, src: data.info.source });
    if (data.info.developerHoldingPct > 5 && verdict === 'ok') verdict = 'caution';
  }
  return { name: 'security_flags', verdict, findings };
}

export async function analyzeToken(data) {
  const checks = [
    checkLiquidity(data),
    checkHolderConcentration(data),
    checkNewPoolAnomalies(data),
    checkSecurityFlags(data),
  ];
  return { checks, overall: worst(checks.map((c) => c.verdict)) };
}
