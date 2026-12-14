// Stage 2.5 — NARRATE.
// Turn the rule-engine verdict into a short, plain-language risk narrative.
//
// Two engines, in order:
//   1. LLM (pluggable): any OpenAI-compatible chat-completions endpoint,
//      configured via LLM_API_KEY / LLM_BASE_URL / LLM_MODEL in keys.env
//      or the process environment. The model is fed ONLY the findings the
//      rule engine produced and is instructed to use no other figures.
//   2. Template fallback: a deterministic narrative composed from the same
//      findings. Used when no LLM is configured or the call fails, so the
//      pipeline never blocks on the narrative layer.
//
// Either way the narrative is labelled with the engine that produced it,
// and every figure in it originates from the fetched bundle — the LLM is
// a writer here, not a data source.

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

function findingsPayload(data, analysis) {
  return {
    token: {
      name: data.identity?.name || null,
      symbol: data.identity?.symbol || null,
      mint: data.identity?.mint || null,
    },
    market: data.market && !data.market.error
      ? {
          priceUsd: data.market.priceUsd,
          marketCapUsd: data.market.marketCapUsd,
          volume24hUsd: data.market.volume24hUsd,
        }
      : null,
    overallVerdict: OVERALL_LABEL[analysis.overall],
    checks: analysis.checks.map((c) => ({
      name: c.name,
      verdict: VERDICT_LABEL[c.verdict],
      findings: c.findings.map((f) => f.text),
    })),
  };
}

function templateNarrative(data, analysis) {
  const id = data.identity || {};
  const label = OVERALL_LABEL[analysis.overall];
  const parts = [];
  parts.push(
    `TokenScope rates ${id.name || 'this token'} (${id.symbol || '?'}) **${label}** based on live CoinGecko on-chain data.`,
  );
  for (const check of analysis.checks) {
    const first = check.findings[0]?.text;
    if (!first) continue;
    parts.push(`On ${check.name.replace(/_/g, ' ')} (${VERDICT_LABEL[check.verdict]}): ${first}`);
  }
  const risky = analysis.checks.filter((c) => c.verdict === 'high_risk' || c.verdict === 'caution');
  if (analysis.overall === 'high_risk') {
    parts.push(
      `Bottom line: at least one check is at HIGH RISK (${risky.map((c) => c.name.replace(/_/g, ' ')).join(', ')}). Treat this token as unsafe until those specific issues are resolved; the findings above cite the exact figures behind each flag.`,
    );
  } else if (analysis.overall === 'caution') {
    parts.push(
      `Bottom line: no deal-breaker was found, but ${risky.length} check(s) need attention (${risky.map((c) => c.name.replace(/_/g, ' ')).join(', ')}). Size any position accordingly and re-check liquidity and holder concentration before trading.`,
    );
  } else if (analysis.overall === 'ok') {
    parts.push(
      'Bottom line: all four due-diligence checks passed on the data available. This is a point-in-time snapshot, not a guarantee — long-tail tokens can change quickly.',
    );
  } else {
    parts.push(
      'Bottom line: too much data was unavailable to reach a verdict. An UNKNOWN rating is itself a risk signal for a long-tail token — do not treat missing data as a pass.',
    );
  }
  return parts.join('\n\n');
}

async function llmNarrative(llm, data, analysis) {
  const payload = findingsPayload(data, analysis);
  const system =
    'You are TokenScope, an AI due-diligence analyst for Solana tokens. Write a short risk narrative (120-180 words, plain language, 2 paragraphs max) from the JSON findings provided. HARD RULES: use ONLY the figures and facts in the JSON; never invent numbers, names or events; do not give financial advice or price predictions; end with a one-sentence bottom line consistent with the overallVerdict. Output only the narrative text.';
  const res = await fetch(`${llm.baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${llm.apiKey}`,
    },
    body: JSON.stringify({
      model: llm.model,
      temperature: 0.2,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: JSON.stringify(payload) },
      ],
    }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`LLM ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = await res.json();
  const text = json.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error('LLM returned empty content');
  return text;
}

// Returns { text, engine } — engine is 'llm:<model>' or 'template'.
// Never throws: any LLM failure degrades to the template narrative.
export async function narrate(config, data, analysis) {
  const llm = config.llm;
  if (llm?.apiKey && llm?.model) {
    try {
      const text = await llmNarrative(llm, data, analysis);
      return { text, engine: `llm:${llm.model}` };
    } catch (err) {
      console.error(`[narrate] LLM failed (${err.message}); falling back to template.`);
    }
  }
  return { text: templateNarrative(data, analysis), engine: 'template' };
}
