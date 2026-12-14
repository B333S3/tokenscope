// TokenScope config loader.
// Reads the CoinGecko API key from keys.env in the project root.
// keys.env is git-ignored and must never be committed or printed.

import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

function parseEnvFile(path) {
  const out = {};
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq === -1) continue;
    out[t.slice(0, eq).trim()] = t.slice(eq + 1).trim();
  }
  return out;
}

export function loadConfig() {
  const envPath = join(ROOT, 'keys.env');
  const fileEnv = existsSync(envPath) ? parseEnvFile(envPath) : {};
  const apiKey = process.env.COINGECKO_API_KEY || fileEnv.COINGECKO_API_KEY || '';
  if (!apiKey) {
    throw new Error('COINGECKO_API_KEY not found — put it in keys.env (see keys.example.env).');
  }
  const llmKey = process.env.LLM_API_KEY || fileEnv.LLM_API_KEY || '';
  return {
    coingeckoApiKey: apiKey,
    // CoinGecko Analyst (paid-plan) API base. Key goes in the x-cg-pro-api-key header.
    // COINGECKO_BASE_URL override exists for degraded-path testing (stub servers).
    coingeckoBaseUrl: process.env.COINGECKO_BASE_URL || 'https://pro-api.coingecko.com/api/v3',
    network: 'solana', // CoinGecko on-chain network ID
    // Optional narrative LLM (OpenAI-compatible chat completions).
    // Absent key/model → the narrative layer uses its template fallback.
    llm: {
      apiKey: llmKey,
      baseUrl: process.env.LLM_BASE_URL || fileEnv.LLM_BASE_URL || 'https://api.openai.com/v1',
      model: process.env.LLM_MODEL || fileEnv.LLM_MODEL || '',
    },
  };
}
