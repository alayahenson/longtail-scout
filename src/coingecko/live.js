'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');

const DEFAULT_HELPER_PATH = path.join(
  os.homedir(),
  'workspace/custom-connectors/custom.coingecko/bin/coingecko.py'
);

// ---------------------------------------------------------------------------
// Transport: every live call goes through the registered custom.coingecko
// connector helper. The Analyst key lives in the Muse credential vault and
// is injected by the platform into the x-cg-pro-api-key header — this process
// never sees, stores, or forwards the key. No key in env, files, or code.
// ---------------------------------------------------------------------------
function helperGet(helperPath, apiPath) {
  return new Promise((resolve, reject) => {
    execFile(
      'python3',
      [helperPath, 'get', apiPath],
      { maxBuffer: 64 * 1024 * 1024 },
      (err, stdout) => {
        const text = stdout ? stdout.toString().trim() : '';
        if (!text) {
          reject(err || new Error(`CoinGecko helper returned no output for ${apiPath}`));
          return;
        }
        let parsed;
        try {
          parsed = JSON.parse(text);
        } catch (e) {
          reject(new Error(`CoinGecko helper returned unparseable output for ${apiPath}: ${text.slice(0, 200)}`));
          return;
        }
        if (parsed.status !== 200) {
          const body = parsed.data && parsed.data.error_body ? ` — ${parsed.data.error_body}` : '';
          reject(new Error(`CoinGecko ${apiPath} -> HTTP ${parsed.status}${body}`));
          return;
        }
        resolve(parsed.data);
      }
    );
  });
}

// ---------------------------------------------------------------------------
// Normalization. The real API speaks JSON:API with string-encoded numbers;
// the rest of the codebase (mock fixtures, rule engine, reports) consumes the
// flat normalized shapes below. ALL reconciliation happens here, in the live
// adapter only — the rule engine's input contract is unchanged.
// ---------------------------------------------------------------------------
function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function txns(t) {
  if (!t) return { buys: 0, sells: 0, buyers: 0, sellers: 0 };
  return { buys: t.buys || 0, sells: t.sells || 0, buyers: t.buyers || 0, sellers: t.sellers || 0 };
}

// poolObj: one JSON:API pool resource (from megafilter or the single-pool
// endpoint). includedById: Map of JSON:API included resources by id.
function normalizePool(poolObj, includedById) {
  const a = poolObj.attributes || {};
  const rel = poolObj.relationships || {};
  const baseId = rel.base_token && rel.base_token.data ? rel.base_token.data.id : null;
  const dexId = rel.dex && rel.dex.data ? rel.dex.data.id : null;
  const baseTok = baseId && includedById ? includedById.get(baseId) : null;
  // JSON:API ids are "<network>_<address>"; Solana addresses contain no '_'.
  const tokenAddress = baseId ? baseId.slice(baseId.indexOf('_') + 1) : null;
  return {
    poolAddress: a.address,
    tokenAddress,
    baseTokenSymbol: baseTok && baseTok.attributes ? baseTok.attributes.symbol : null,
    name: a.name,
    dex: dexId,
    createdAt: a.pool_created_at,
    reserveUsd: num(a.reserve_in_usd),
    volumeUsdH24: a.volume_usd ? num(a.volume_usd.h24) : 0,
    priceChangeH1Pct: a.price_change_percentage ? num(a.price_change_percentage.h1) : 0,
    priceChangeH24Pct: a.price_change_percentage ? num(a.price_change_percentage.h24) : 0,
    txnsH1: txns(a.transactions ? a.transactions.h1 : null),
    txnsH24: txns(a.transactions ? a.transactions.h24 : null),
  };
}

// The /info endpoint carries the security facts (authorities as "yes"/"no"
// strings, GT score) but no price/supply/market cap; those live on the base
// token endpoint. Merge both into the normalized token shape.
function normalizeToken(infoJson, baseJson) {
  const a = (infoJson && infoJson.data && infoJson.data.attributes) || {};
  const b = (baseJson && baseJson.data && baseJson.data.attributes) || {};
  // Any truthy value other than "no" means the authority is still live; the
  // raw API value is kept as the evidence value.
  const authority = (v) => (v && v !== 'no' ? String(v) : null);
  return {
    address: a.address || b.address,
    symbol: a.symbol || b.symbol,
    name: a.name || b.name,
    decimals: a.decimals != null ? a.decimals : b.decimals,
    mintAuthority: authority(a.mint_authority),
    freezeAuthority: authority(a.freeze_authority),
    gtScore: a.gt_score != null ? Number(a.gt_score) : null,
    marketCapUsd: b.market_cap_usd != null ? Number(b.market_cap_usd) : null,
    priceUsd: b.price_usd != null ? Number(b.price_usd) : null,
    totalSupply: b.total_supply != null ? String(b.total_supply) : null,
  };
}

// Real shape: { data: { type: "top_holder", attributes: { holders:
// [{ rank, address, percentage: "12.34" }] } } }. When CoinGecko has no
// holder data yet (common for minutes-old pump.fun tokens) it returns
// { data: [] } instead — normalized to an empty list, which the engine
// reads as zero concentration.
function normalizeHolders(json) {
  const d = json ? json.data : null;
  if (Array.isArray(d)) return [];
  const holders = (d && d.attributes && d.attributes.holders) || [];
  return holders
    .map((h) => ({ rank: h.rank, address: h.address, pct: num(h.percentage) }))
    .sort((x, y) => x.rank - y.rank);
}

function includedMap(json) {
  return new Map(((json && json.included) || []).map((o) => [o.id, o]));
}

// Live CoinGecko Onchain REST adapter (via the connector helper). Used only
// when DATA_MODE=live. Every raw response is persisted as a snapshot file so
// any number shown in a brief or report can be traced back to the exact API
// response it came from. Returned shapes are identical to the mock adapter:
// { data, meta: { source, snapshotId, fetchedAt } }.
class LiveCoinGeckoClient {
  constructor(config) {
    this.config = config;
    this.network = config.network;
    this.helperPath = config.coingeckoHelperPath || DEFAULT_HELPER_PATH;
    fs.mkdirSync(config.snapshotDir, { recursive: true });
  }

  now() {
    return new Date();
  }

  async _get(source, query = '') {
    const json = await helperGet(this.helperPath, `/api/v3${source}${query}`);
    const fetchedAt = new Date().toISOString();
    const snapshotId = `live:${source}@${fetchedAt}`;
    const file = `${fetchedAt.replace(/[:.]/g, '-')}${source.replace(/\//g, '_')}.json`;
    fs.writeFileSync(path.join(this.config.snapshotDir, file), JSON.stringify(json, null, 2));
    return { data: json, meta: { source, snapshotId, fetchedAt } };
  }

  async listNewPools() {
    // Megafilter is a cross-network endpoint: pools created in the last 24h
    // on Solana, newest first, with base/quote tokens and dex inlined.
    const res = await this._get(
      '/onchain/pools/megafilter',
      `?networks=${this.network}&pool_created_hour_min=0&pool_created_hour_max=24` +
        '&sort=pool_created_at_desc&include=base_token,quote_token,dex'
    );
    const byId = includedMap(res.data);
    const pools = ((res.data && res.data.data) || []).map((p) => normalizePool(p, byId));
    return { data: pools, meta: res.meta };
  }

  async getTokenInfo(address) {
    const info = await this._get(`/onchain/networks/${this.network}/tokens/${address}/info`);
    const base = await this._get(`/onchain/networks/${this.network}/tokens/${address}`);
    return { data: normalizeToken(info.data, base.data), meta: info.meta };
  }

  async getTopHolders(address) {
    const res = await this._get(`/onchain/networks/${this.network}/tokens/${address}/top_holders`);
    return { data: normalizeHolders(res.data), meta: res.meta };
  }

  async getPoolStats(poolAddress) {
    const res = await this._get(`/onchain/networks/${this.network}/pools/${poolAddress}`);
    return { data: normalizePool(res.data.data, includedMap(res.data)), meta: res.meta };
  }

  async getTokenPools(address) {
    const res = await this._get(`/onchain/networks/${this.network}/tokens/${address}/pools`);
    const byId = includedMap(res.data);
    const pools = ((res.data && res.data.data) || []).map((pool) => normalizePool(pool, byId));
    return { data: pools, meta: res.meta };
  }

  async getSimplePrice(address) {
    const res = await this._get(
      `/simple/token_price/${this.network}`,
      `?contract_addresses=${address}&vs_currencies=usd`
    );
    if (res.data && res.data[address] && typeof res.data[address].usd === 'number') return res;
    // Brand-new long-tail tokens are often not indexed by the price API yet
    // (it answers {} with HTTP 200). Fall back to the onchain token
    // endpoint's price_usd — still a real, snapshotted CoinGecko number.
    const onchain = await this._get(`/onchain/networks/${this.network}/tokens/${address}`);
    const attrs = onchain.data && onchain.data.data ? onchain.data.data.attributes : null;
    const usd = attrs ? Number(attrs.price_usd) : NaN;
    if (!Number.isFinite(usd)) {
      throw new Error(`no USD price available for ${address} from simple price or the onchain token endpoint`);
    }
    return {
      data: { [address]: { usd } },
      meta: {
        ...onchain.meta,
        note: 'simple/token_price had no entry for this token yet; price taken from the onchain token endpoint',
      },
    };
  }
}

module.exports = { LiveCoinGeckoClient };
