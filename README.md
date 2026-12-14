# TokenScope — AI Due-Diligence Agent for Solana Tokens

**TokenScope** is an AI agent that produces a source-linked due-diligence memo for any Solana token.

Give it a ticker or a mint address, and it gathers price history, pool liquidity, holder concentration, token security flags and new-pool activity from the CoinGecko Analyst API, runs a four-part due-diligence checklist, and writes a short memo in which **every figure is traceable to the endpoint it came from and the time it was fetched**. Built for traders and small teams who need a fast, grounded risk check before touching long-tail tokens — no invented numbers, ever.

## Competition

- **Event**: CoinGecko × Superteam — **Long Tail** hackathon
- **Track**: **AI Agents** (Long Tail: AI Agents with CoinGecko Data)
- **Submission deadline**: **2026-12-15 23:59 UTC** (via Superteam Earn)
- **Data**: CoinGecko Analyst API (500k calls / 500 RPM, granted free until 2026-12-31)

## Pipeline

```
input (ticker / mint address)
  → fetch     token market data, token info & security flags, pools,
              top holders (Analyst endpoint), Solana new-pool screening
  → analyze   four checks: liquidity → holder concentration
              → new-pool anomalies → security flags
  → narrate   plain-language risk narrative (LLM if configured,
              deterministic template otherwise) — figures only ever
              come from the fetched findings, never from the model
  → report    memo with per-figure source attribution
```

## How the verdict works

Each check returns **OK / CAUTION / HIGH RISK / UNKNOWN**; the overall verdict is the worst non-unknown check (**LOW / MODERATE / HIGH RISK**, or **UNKNOWN — insufficient data**).

- **Liquidity** — total liquidity is *summed from per-pool reserves*. (The token endpoint's own `total_reserve_in_usd` was observed returning a wildly inconsistent 145-character value; TokenScope discards it, says so in the memo's data-quality notes, and uses the pool-summed figure.) Under $50k total → HIGH RISK; under $500k → CAUTION; >80% in a single pool → at least CAUTION.
- **Holder concentration** — top-10 wallets >50% or top-1 >20% → HIGH RISK; >30% / >10% → CAUTION. Cross-checked against the token-info distribution figures.
- **New-pool anomalies** — a pool younger than 1 day doing >$100k/24h volume → HIGH RISK; >50% of volume in pools younger than 7 days → CAUTION.
- **Security flags** — mint or freeze authority still active, or honeypot flag → HIGH RISK; GeckoTerminal score <40 or developer holding >5% → CAUTION.

**Degraded by design**: if the API is down, rate-limited (429), the key is invalid, or a section returns nothing, the agent does not crash. The affected checks report UNKNOWN with the reason, and the memo still renders with an explicit overall verdict of *UNKNOWN — insufficient data*. Verified by the test runs archived in `work/degraded-tests/` (bad key, unknown ticker, 429 stub, dead endpoint — all exit 0 with a clear degraded memo).

## Run

```bash
# 1. Put your CoinGecko key in keys.env (see keys.example.env), chmod 600 keys.env
cp keys.example.env keys.env   # then fill in COINGECKO_API_KEY
chmod 600 keys.env

# 2. Run the agent (Node 18+, no dependencies)
node src/agent.js BONK
node src/agent.js DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263

# Output: memo printed to stdout; raw bundle + memo saved under work/
```

Optional narrative LLM (any OpenAI-compatible chat-completions endpoint): set `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL` in `keys.env` or the environment. Without them, the template narrative is used — the pipeline never blocks on the narrative layer, and the memo always labels which engine wrote the narrative.

## Sample results (real runs, archived in `samples/`)

| Token | Profile | Overall verdict | Decisive evidence |
|---|---|---|---|
| BONK | established Solana meme, ~$170M market cap | **MODERATE RISK** | liquidity OK ($721,827 across 20 pools); top-10 holders 41.04% → CAUTION |
| ETCHY | fresh long-tail, pool ~8h old, $75k reserve / $173k 24h volume | **HIGH RISK** | newest pool <1 day with >$100k volume → HIGH RISK; GT score low → CAUTION |
| EVILcoin | newborn pump.fun token, minutes old | **HIGH RISK** | total liquidity $475.99 across 1 pool → HIGH RISK |

Full memos with per-figure sources: `samples/memo-bonk.md`, `samples/memo-etchy.md`, `samples/memo-evil.md`. Raw data bundles and run logs are under `work/`.

## Layout

- `src/config.js` — loads `COINGECKO_API_KEY` (and optional `LLM_*`) from `keys.env` (never committed)
- `src/fetch.js` — data gathering (CoinGecko Analyst API, Solana on-chain endpoints)
- `src/analyze.js` — the four-check due-diligence pipeline
- `src/narrate.js` — narrative layer (pluggable LLM + template fallback)
- `src/report.js` — memo generation with per-figure source attribution
- `src/agent.js` — main entry: entitlement probe → fetch → analyze → narrate → report
- `samples/` — memos from real runs
- `work/` — run records, raw bundles, degraded-path test outputs

The agent scaffold is adapted from our ETHGlobal submission *Proof Before Payout* (agent pipeline structure), extended with CoinGecko data tools and the due-diligence checklist.

## License

MIT — see [LICENSE](LICENSE).
