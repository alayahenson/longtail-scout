'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile } = require('child_process');
const { normalizePool, normalizeToken, normalizeHolders, includedMap, selectPrice } = require('./normalize');

const DEFAULT_HELPER_PATH = path.join(
  os.homedir(),
  'workspace/custom-connectors/custom.coingecko/bin/coingecko.py'
);

// The registered connector injects credentials outside this process.
function helperGet(helperPath, apiPath) {
  return new Promise((resolve, reject) => {
    execFile('python3', [helperPath, 'get', apiPath], { maxBuffer: 64 * 1024 * 1024 }, (err, stdout) => {
      if (err) return reject(err);
      const text = stdout ? stdout.toString().trim() : '';
      if (!text) return reject(new Error(`CoinGecko helper returned no output for ${apiPath}`));
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        return reject(new Error(`CoinGecko helper returned unparseable output for ${apiPath}: ${text.slice(0, 200)}`));
      }
      if (parsed.status !== 200) {
        const body = parsed.data?.error_body ? ` — ${parsed.data.error_body}` : '';
        return reject(new Error(`CoinGecko ${apiPath} -> HTTP ${parsed.status}${body}`));
      }
      resolve(parsed.data);
    });
  });
}

class LiveCoinGeckoClient {
  constructor(config) {
    this.mode = 'live';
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
    const res = await this._get(
      '/onchain/pools/megafilter',
      `?networks=${this.network}&pool_created_hour_min=0&pool_created_hour_max=24` +
        '&sort=pool_created_at_desc&include=base_token,quote_token,dex'
    );
    const byId = includedMap(res.data);
    const pools = (res.data?.data || []).map(p => normalizePool(p, byId));
    return { data: pools, meta: res.meta };
  }

  async getTokenInfo(address) {
    const info = await this._get(`/onchain/networks/${this.network}/tokens/${address}/info`);
    const base = await this._get(`/onchain/networks/${this.network}/tokens/${address}`);
    return { data: normalizeToken(info.data, base.data), meta: info.meta, baseMeta: base.meta };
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
    const pools = (res.data?.data || []).map(pool => normalizePool(pool, byId));
    return { data: pools, meta: res.meta };
  }

  async getSimplePrice(address) {
    const res = await this._get(`/simple/token_price/${this.network}`, `?contract_addresses=${address}&vs_currencies=usd`);
    return selectPrice(address, res) ?? selectPrice(address, res,
      await this._get(`/onchain/networks/${this.network}/tokens/${address}`));
  }
}

module.exports = { LiveCoinGeckoClient };
