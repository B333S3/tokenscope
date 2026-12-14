# TokenScope memo — Bonk (Bonk)

- **Token**: Bonk (Bonk)
- **Mint (Solana)**: `DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263`
- **CoinGecko coin id**: bonk (resolved via: ticker → coin id bonk → platforms.solana)
- **Overall verdict**: **MODERATE RISK**

## Narrative
TokenScope rates Bonk (Bonk) **MODERATE RISK** based on live CoinGecko on-chain data.

On liquidity (OK): Total liquidity across 20 pools: $717350.36 (summed from per-pool reserves; the token endpoint's own total_reserve_in_usd figure is inconsistent with this and is not used).

On holder concentration (CAUTION): Top wallet holds 10.40% of supply; top 10 wallets hold 41.04%.

On new pool anomalies (OK): Newest pool for this token (KNOT / Bonk) is 0.0 days old; 7 of 20 pools are younger than 7 days, accounting for 4.4% of the token's 24h pool volume.

On security flags (OK): Mint authority: no; freeze authority: no; honeypot flag: unknown.

Bottom line: no deal-breaker was found, but 1 check(s) need attention (holder concentration). Size any position accordingly and re-check liquidity and holder concentration before trading.

_(narrative engine: template; every figure above comes from the findings below)_

## Market snapshot
- Price: $0.000001915979245 _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263 @ 2026-12-08T17:44:18.935Z)_
- Market cap: $168,595,180 · FDV: $168,595,179.99 _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263 @ 2026-12-08T17:44:18.935Z)_
- 24h volume: $556,772.59 _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263 @ 2026-12-08T17:44:18.935Z)_
- Holders: 1015258 · GT score: 56.6 _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/info @ 2026-12-08T17:44:19.476Z)_

## liquidity — OK
- Total liquidity across 20 pools: $717350.36 (summed from per-pool reserves; the token endpoint's own total_reserve_in_usd figure is inconsistent with this and is not used). _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/pools @ 2026-12-08T17:44:19.490Z)_
- Largest pool Bonk / USDC (meteora) holds 26.4% of liquidity; 12 pool(s) above $10k reserve. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/pools @ 2026-12-08T17:44:19.490Z)_

## holder_concentration — CAUTION
- Top wallet holds 10.40% of supply; top 10 wallets hold 41.04%. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/top_holders @ 2026-12-08T17:44:19.560Z)_
- Token-info distribution cross-check: top_10 = 41.0408%, holder count 1015258. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/info @ 2026-12-08T17:44:19.476Z)_

## new_pool_anomalies — OK
- Newest pool for this token (KNOT / Bonk) is 0.0 days old; 7 of 20 pools are younger than 7 days, accounting for 4.4% of the token's 24h pool volume. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/pools @ 2026-12-08T17:44:19.490Z)_
- Network context: Solana new-pool feed currently lists 20 fresh pools (screening baseline, not token-specific). _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/new_pools @ 2026-12-08T17:44:19.456Z)_

## security_flags — OK
- Mint authority: no; freeze authority: no; honeypot flag: unknown. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/info @ 2026-12-08T17:44:19.476Z)_
- GeckoTerminal score: 56.6 / 100 (verified: true). _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/info @ 2026-12-08T17:44:19.476Z)_
- Developer holding: 0% of supply. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263/info @ 2026-12-08T17:44:19.476Z)_

## Data quality notes
- The token endpoint reports total_reserve_in_usd = 1302127.86704121042053545719038347468185… (truncated; raw value has 145 characters), which is inconsistent with the sum of per-pool reserves from the pools endpoint. TokenScope discards it and uses the pool-summed figure in the liquidity check. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263 @ 2026-12-08T17:44:18.935Z)_

---
Data as of 2026-12-08T17:44:15.607Z — sources: CoinGecko Analyst API (onchain, network: solana). Every figure above carries its endpoint + fetch time.
