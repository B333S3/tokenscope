#!/usr/bin/env bash
# Degraded-path tests for TokenScope. Each case must exit 0 and produce a
# memo whose overall verdict is UNKNOWN with an explicit reason — no crash.
set -u
cd "$(dirname "$0")/.."
OUT=work/degraded-tests
mkdir -p "$OUT"
BONK=DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263

echo '=== T1: invalid API key, mint input ==='
COINGECKO_API_KEY=invalid-key-for-degraded-test \
  node src/agent.js "$BONK" > "$OUT/t1-bad-key.out" 2> "$OUT/t1-bad-key.err"
echo "exit=$?" | tee -a "$OUT/t1-bad-key.err"

echo '=== T2: unknown ticker ==='
node src/agent.js "ZZZNOTACOIN999" > "$OUT/t2-unknown-ticker.out" 2> "$OUT/t2-unknown-ticker.err"
echo "exit=$?" | tee -a "$OUT/t2-unknown-ticker.err"

echo '=== T3: API returns 429 for everything (local stub) ==='
node work/stub-429.mjs > "$OUT/stub-port.txt" 2>/dev/null &
STUB_PID=$!
sleep 1
PORT=$(cat "$OUT/stub-port.txt")
COINGECKO_BASE_URL="http://127.0.0.1:${PORT}/api/v3" \
  node src/agent.js "$BONK" > "$OUT/t3-rate-limit.out" 2> "$OUT/t3-rate-limit.err"
echo "exit=$?" | tee -a "$OUT/t3-rate-limit.err"
kill $STUB_PID 2>/dev/null

echo '=== T4: API unreachable (dead port) ==='
COINGECKO_BASE_URL="http://127.0.0.1:1/api/v3" \
  node src/agent.js "$BONK" > "$OUT/t4-api-down.out" 2> "$OUT/t4-api-down.err"
echo "exit=$?" | tee -a "$OUT/t4-api-down.err"

echo '--- verdict lines ---'
grep -H 'Overall verdict' "$OUT"/t*.out || true
grep -H 'exit=' "$OUT"/t*.err || true
