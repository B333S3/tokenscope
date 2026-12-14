# TokenScope memo — ETCHY (Etchy)

- **Token**: Etchy (ETCHY)
- **Mint (Solana)**: `S83UrjvLZrsdZnrmC3TzoRr4wHvZySnAV9Q8av3GCWa`
- **CoinGecko coin id**: n/a (resolved via: mint address input)
- **Overall verdict**: **HIGH RISK**

## Narrative
TokenScope rates Etchy (ETCHY) **HIGH RISK** based on live CoinGecko on-chain data.

On liquidity (CAUTION): Total liquidity across 1 pools: $76133.91 (summed from per-pool reserves; the token endpoint's own total_reserve_in_usd figure is inconsistent with this and is not used).

On holder concentration (UNKNOWN): Top-holder data unavailable (empty).

On new pool anomalies (HIGH RISK): Newest pool for this token (ETCHY / SOL) is 0.0 days old; 1 of 1 pools are younger than 7 days, accounting for 100.0% of the token's 24h pool volume.

On security flags (CAUTION): Mint authority: no; freeze authority: no; honeypot flag: unknown.

Bottom line: at least one check is at HIGH RISK (liquidity, new pool anomalies, security flags). Treat this token as unsafe until those specific issues are resolved; the findings above cite the exact figures behind each flag.

_(narrative engine: template; every figure above comes from the findings below)_

## Market snapshot
- Price: $4.380163872e-7 _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/S83UrjvLZrsdZnrmC3TzoRr4wHvZySnAV9Q8av3GCWa @ 2026-12-08T17:43:31.705Z)_
- Market cap: n/a · FDV: $43,801.64 _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/S83UrjvLZrsdZnrmC3TzoRr4wHvZySnAV9Q8av3GCWa @ 2026-12-08T17:43:31.705Z)_
- 24h volume: $173,678.45 _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/S83UrjvLZrsdZnrmC3TzoRr4wHvZySnAV9Q8av3GCWa @ 2026-12-08T17:43:31.705Z)_
- Holders: n/a · GT score: 28.5 _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/S83UrjvLZrsdZnrmC3TzoRr4wHvZySnAV9Q8av3GCWa/info @ 2026-12-08T17:43:32.119Z)_

## liquidity — CAUTION
- Total liquidity across 1 pools: $76133.91 (summed from per-pool reserves; the token endpoint's own total_reserve_in_usd figure is inconsistent with this and is not used). _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/S83UrjvLZrsdZnrmC3TzoRr4wHvZySnAV9Q8av3GCWa/pools @ 2026-12-08T17:43:32.116Z)_
- Largest pool ETCHY / SOL (pumpswap) holds 100.0% of liquidity; 1 pool(s) above $10k reserve. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/S83UrjvLZrsdZnrmC3TzoRr4wHvZySnAV9Q8av3GCWa/pools @ 2026-12-08T17:43:32.116Z)_

## holder_concentration — UNKNOWN
- Top-holder data unavailable (empty). _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/S83UrjvLZrsdZnrmC3TzoRr4wHvZySnAV9Q8av3GCWa/top_holders @ 2026-12-08T17:43:31.988Z)_

## new_pool_anomalies — HIGH RISK
- Newest pool for this token (ETCHY / SOL) is 0.0 days old; 1 of 1 pools are younger than 7 days, accounting for 100.0% of the token's 24h pool volume. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/S83UrjvLZrsdZnrmC3TzoRr4wHvZySnAV9Q8av3GCWa/pools @ 2026-12-08T17:43:32.116Z)_
- Network context: Solana new-pool feed currently lists 20 fresh pools (screening baseline, not token-specific). _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/new_pools @ 2026-12-08T17:43:32.172Z)_

## security_flags — CAUTION
- Mint authority: no; freeze authority: no; honeypot flag: unknown. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/S83UrjvLZrsdZnrmC3TzoRr4wHvZySnAV9Q8av3GCWa/info @ 2026-12-08T17:43:32.119Z)_
- GeckoTerminal score: 28.5 / 100 (verified: false). _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/S83UrjvLZrsdZnrmC3TzoRr4wHvZySnAV9Q8av3GCWa/info @ 2026-12-08T17:43:32.119Z)_
- Developer holding: 0% of supply. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/S83UrjvLZrsdZnrmC3TzoRr4wHvZySnAV9Q8av3GCWa/info @ 2026-12-08T17:43:32.119Z)_

## Data quality notes
- The token endpoint reports total_reserve_in_usd = 37985.9642393354130970376991808… (truncated; raw value has 31 characters), which is inconsistent with the sum of per-pool reserves from the pools endpoint. TokenScope discards it and uses the pool-summed figure in the liquidity check. _(source: https://pro-api.coingecko.com/api/v3/onchain/networks/solana/tokens/S83UrjvLZrsdZnrmC3TzoRr4wHvZySnAV9Q8av3GCWa @ 2026-12-08T17:43:31.705Z)_

---
Data as of 2026-12-08T17:43:29.361Z — sources: CoinGecko Analyst API (onchain, network: solana). Every figure above carries its endpoint + fetch time.
