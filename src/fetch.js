// Stage 1 — FETCH.
// Gather everything the due-diligence checklist needs, keeping a source
// reference (endpoint URL + fetch time) for every datum so the report can
// attribute each figure.
//
// CoinGecko Analyst API calls used (network: solana):
//   - entitlement probe   GET /key
//   - token market data   GET /onchain/networks/solana/tokens/{mint}
//   - token info/security GET /onchain/networks/solana/tokens/{mint}/info
//   - pools               GET /onchain/networks/solana/tokens/{mint}/pools
//   - top holders         GET /onchain/networks/solana/tokens/{mint}/top_holders (Analyst)
//   - new-pool screening  GET /onchain/networks/solana/new_pools
// Ticker input is resolved via /search + /coins/{id} (platforms.solana).

const BASE58_MINT = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

async function cgGet(config, path) {
  const url = `${config.coingeckoBaseUrl}${path}`;
  const res = await fetch(url, {
    headers: {
      'x-cg-pro-api-key': config.coingeckoApiKey,
      accept: 'application/json',
    },
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    /* keep null */
  }
  if (!res.ok) {
    const msg = json?.error?.message || json?.error || text.slice(0, 200);
    const err = new Error(`CoinGecko ${res.status} on ${path}: ${msg}`);
    err.status = res.status;
    err.url = url;
    throw err;
  }
  return { json, source: { url, at: new Date().toISOString() } };
}

// Soft variant: never throws; returns { json:null, error, source } so one
// failing section degrades the memo instead of killing the whole run.
async function cgGetSoft(config, path) {
  try {
    const { json, source } = await cgGet(config, path);
    return { json, error: null, source };
  } catch (err) {
    return {
      json: null,
      error: `${err.status || ''} ${err.message}`.trim(),
      source: { url: `${config.coingeckoBaseUrl}${path}`, at: new Date().toISOString() },
    };
  }
}

export async function probeEntitlement(config) {
  const { json, source } = await cgGet(config, '/key');
  return {
    plan: json.plan ?? null,
    rateLimitPerMinute: json.rate_limit_request_per_minute ?? null,
    monthlyCallCredit: json.monthly_call_credit ?? null,
    currentMonthlyCalls: json.current_total_monthly_calls ?? null,
    remainingMonthlyCalls: json.current_remaining_monthly_calls ?? null,
    source,
  };
}

async function resolveMint(config, input) {
  if (BASE58_MINT.test(input)) return { mint: input, via: 'mint address input' };
  // Ticker / name → CoinGecko coin id → Solana mint from platforms.
  const search = await cgGet(config, `/search?query=${encodeURIComponent(input)}`);
  const coin = (search.json.coins || []).find(
    (c) => (c.symbol || '').toLowerCase() === input.toLowerCase(),
  ) || (search.json.coins || [])[0];
  if (!coin) throw new Error(`No CoinGecko coin found for "${input}".`);
  const detail = await cgGet(config, `/coins/${coin.id}`);
  const mint = detail.json.platforms?.solana;
  if (!mint) throw new Error(`Coin "${coin.id}" has no Solana mint address.`);
  return { mint, via: `ticker → coin id ${coin.id} → platforms.solana` };
}

function mapPool(p) {
  const a = p.attributes || {};
  return {
    address: a.address,
    name: a.name,
    dex: p.relationships?.dex?.data?.id || null,
    reserveUsd: a.reserve_in_usd != null ? Number(a.reserve_in_usd) : null,
    volume24hUsd: a.volume_usd?.h24 != null ? Number(a.volume_usd.h24) : null,
    createdAt: a.pool_created_at || null,
    priceChangeH24: a.price_change_percentage?.h24 != null ? Number(a.price_change_percentage.h24) : null,
  };
}

export async function fetchTokenData(config, input) {
  const fetchedAt = new Date().toISOString();
  const { mint, via } = await resolveMint(config, input);
  const net = `/onchain/networks/${config.network}`;

  const [tokenR, infoR, poolsR, holdersR, newPoolsR] = await Promise.all([
    cgGetSoft(config, `${net}/tokens/${mint}`),
    cgGetSoft(config, `${net}/tokens/${mint}/info`),
    cgGetSoft(config, `${net}/tokens/${mint}/pools`),
    cgGetSoft(config, `${net}/tokens/${mint}/top_holders`),
    cgGetSoft(config, `${net}/new_pools`),
  ]);

  const t = tokenR.json?.data?.attributes || {};
  const info = infoR.json?.data?.attributes || null;
  const pools = (poolsR.json?.data || []).map(mapPool);
  const holdersAttr = holdersR.json?.data?.attributes || null;

  return {
    input,
    identity: {
      mint,
      symbol: t.symbol || info?.symbol || null,
      name: t.name || info?.name || null,
      coingeckoId: t.coingecko_coin_id || info?.coingecko_coin_id || null,
      resolvedVia: via,
    },
    market: tokenR.json
      ? {
          priceUsd: t.price_usd != null ? Number(t.price_usd) : null,
          marketCapUsd: t.market_cap_usd != null ? Number(t.market_cap_usd) : null,
          fdvUsd: t.fdv_usd != null ? Number(t.fdv_usd) : null,
          volume24hUsd: t.volume_usd?.h24 != null ? Number(t.volume_usd.h24) : null,
          // NOTE: token-level total_reserve_in_usd has been observed wildly
          // inconsistent with the pools endpoint; keep it raw for the memo's
          // data-quality note but never use it as the liquidity figure.
          totalReserveRaw: t.total_reserve_in_usd ?? null,
          source: tokenR.source,
        }
      : { error: tokenR.error, source: tokenR.source },
    info: info
      ? {
          gtScore: info.gt_score ?? null,
          gtScoreDetails: info.gt_score_details ?? null,
          gtVerified: info.gt_verified ?? null,
          holderCount: info.holders?.count ?? null,
          distribution: info.holders?.distribution_percentage ?? null,
          holdersUpdatedAt: info.holders?.last_updated ?? null,
          developerHoldingPct:
            info.developer_holding_percentage != null
              ? Number(info.developer_holding_percentage)
              : null,
          websites: info.websites || [],
          twitterHandle: info.twitter_handle || null,
          source: infoR.source,
        }
      : { error: infoR.error, source: infoR.source },
    pools,
    poolsSource: poolsR.source,
    poolsError: poolsR.error,
    holders: holdersAttr
      ? {
          lastUpdatedAt: holdersAttr.last_updated_at || null,
          top: (holdersAttr.holders || []).map((h) => ({
            rank: h.rank,
            address: h.address,
            label: h.label,
            percentage: Number(h.percentage),
            valueUsd: Number(h.value),
          })),
          source: holdersR.source,
        }
      : { error: holdersR.error, source: holdersR.source },
    security: info
      ? {
          mintAuthority: info.mint_authority ?? null,
          freezeAuthority: info.freeze_authority ?? null,
          isHoneypot: info.is_honeypot ?? null,
          source: infoR.source,
        }
      : { error: infoR.error, source: infoR.source },
    newPoolSignals: (newPoolsR.json?.data || []).map((p) => ({
      name: p.attributes?.name,
      createdAt: p.attributes?.pool_created_at || null,
      reserveUsd:
        p.attributes?.reserve_in_usd != null ? Number(p.attributes.reserve_in_usd) : null,
    })),
    newPoolsSource: newPoolsR.source,
    newPoolsError: newPoolsR.error,
    fetchedAt,
  };
}
