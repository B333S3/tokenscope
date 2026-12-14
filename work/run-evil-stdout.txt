# TokenScope memo — EVIL (EVILcoin)

- **Token**: EVILcoin (EVIL)
- **Mint (Solana)**: `3KcsZkJCtQm8bbLvR146MVqPetu81jni3kEzRkhnpump`
- **CoinGecko coin id**: n/a (resolved via: mint address input)
- **Overall verdict**: **HIGH RISK**

## Narrative
TokenScope rates EVILcoin (EVIL) **HIGH RISK** based on live CoinGecko on-chain data.

On liquidity (HIGH RISK): Total liquidity across 1 pools: $475.99 (summed from per-pool reserves; the token endpoint's own total_reserve_in_usd figure is inconsistent with this and is not used).

On holder concentration (UNKNOWN): Top-holder data unavailable (empty).

On new pool anomalies (CAUTION): Newest pool for this token (EVIL / SOL) is 0.0 days old; 1 of 1 pools are younger than 7 days, accounting for 100.0% of the token's 24h pool volume.

On security flags (CAUTION): Mint authority: no; freeze authority: no; honeypot flag: unknown.

Bottom line: at least one check is at HIGH RISK (liquidity, new pool anomalies, security flags). Treat this token as unsafe until those specific issues are resolved; the findings above cite the exact figures behind each flag.

_(narrative engine: template; every figure above comes from the findings below)_

## Market snapshot
- Price: $6.488965507e-7 _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/3KcsZkJCtQm8bbLvR146MVqPetu81jni3kEzRkhnpump @ 2026-12-08T17:43:39.927Z)_
- Market cap: n/a · FDV: $1,297.79 _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/3KcsZkJCtQm8bbLvR146MVqPetu81jni3kEzRkhnpump @ 2026-12-08T17:43:39.927Z)_
- 24h volume: n/a _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/3KcsZkJCtQm8bbLvR146MVqPetu81jni3kEzRkhnpump @ 2026-12-08T17:43:39.927Z)_
- Holders: n/a · GT score: 19.7 _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/3KcsZkJCtQm8bbLvR146MVqPetu81jni3kEzRkhnpump/info @ 2026-12-08T17:43:40.156Z)_

## liquidity — HIGH RISK
- Total liquidity across 1 pools: $475.99 (summed from per-pool reserves; the token endpoint's own total_reserve_in_usd figure is inconsistent with this and is not used). _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/3KcsZkJCtQm8bbLvR146MVqPetu81jni3kEzRkhnpump/pools @ 2026-12-08T17:43:39.951Z)_
- Largest pool EVIL / SOL (pump-fun) holds 100.0% of liquidity; 0 pool(s) above $10k reserve. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/3KcsZkJCtQm8bbLvR146MVqPetu81jni3kEzRkhnpump/pools @ 2026-12-08T17:43:39.951Z)_

## holder_concentration — UNKNOWN
- Top-holder data unavailable (empty). _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/3KcsZkJCtQm8bbLvR146MVqPetu81jni3kEzRkhnpump/top_holders @ 2026-12-08T17:43:39.931Z)_

## new_pool_anomalies — CAUTION
- Newest pool for this token (EVIL / SOL) is 0.0 days old; 1 of 1 pools are younger than 7 days, accounting for 100.0% of the token's 24h pool volume. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/3KcsZkJCtQm8bbLvR146MVqPetu81jni3kEzRkhnpump/pools @ 2026-12-08T17:43:39.951Z)_
- Network context: Solana new-pool feed currently lists 20 fresh pools (screening baseline, not token-specific). _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/new_pools @ 2026-12-08T17:43:40.040Z)_

## security_flags — CAUTION
- Mint authority: no; freeze authority: no; honeypot flag: unknown. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/3KcsZkJCtQm8bbLvR146MVqPetu81jni3kEzRkhnpump/info @ 2026-12-08T17:43:40.156Z)_
- GeckoTerminal score: 19.7 / 100 (verified: false). _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/3KcsZkJCtQm8bbLvR146MVqPetu81jni3kEzRkhnpump/info @ 2026-12-08T17:43:40.156Z)_
- Developer holding: 0% of supply. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/3KcsZkJCtQm8bbLvR146MVqPetu81jni3kEzRkhnpump/info @ 2026-12-08T17:43:40.156Z)_

---
Data as of 2026-12-08T17:43:36.902Z — sources: CoinGecko Analyst API (onchain, network: solana). Every figure above carries its endpoint + fetch time.
