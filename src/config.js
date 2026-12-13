'use strict';

// All configuration comes from the environment. No keys in code, ever.
// See .env.example for the full list. Note: live mode needs NO API key here —
// the CoinGecko Analyst key lives in the Muse credential vault and live
// calls go through the registered connector helper (see src/coingecko/live.js).
function loadConfig(env = process.env) {
  return {
    // mock = recorded fixtures, fully offline, zero keys.
    // live = CoinGecko REST via the connector helper (key injected by the
    // platform from the credential vault; never present in this process).
    dataMode: env.DATA_MODE || 'mock',
    coingeckoHelperPath: env.COINGECKO_HELPER_PATH || '',
    network: env.COINGECKO_NETWORK || 'solana',
    snapshotDir: env.SNAPSHOT_DIR || 'snapshots',
    // LLM is used ONLY to phrase structured evidence. Numbers always come from data.
    llmProvider: env.LLM_PROVIDER || 'mock', // mock | openai-compatible
    llmBaseUrl: env.LLM_BASE_URL || '',
    llmModel: env.LLM_MODEL || '',
    llmApiKey: env.LLM_API_KEY || '',
    port: Number(env.PORT || 8787),
    publicBaseUrl: env.PUBLIC_BASE_URL || 'http://localhost:8787',
  };
}

module.exports = { loadConfig };
