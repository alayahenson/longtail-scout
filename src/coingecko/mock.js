'use strict';

const fs = require('fs');
const path = require('path');

const FIXTURE_DIR = path.join(__dirname, '..', '..', 'fixtures');

function readFixture(name) {
  return JSON.parse(fs.readFileSync(path.join(FIXTURE_DIR, name), 'utf8'));
}

// Recorded-fixture adapter. Method shapes mirror the live adapter exactly:
// every call returns { data, meta: { source, snapshotId, fetchedAt } } so the
// rule engine can attach endpoint-level provenance to every piece of evidence.
class MockCoinGeckoClient {
  constructor() {
    this.meta = readFixture('meta.json');
    this.pools = readFixture('pools.json');
    this.tokens = readFixture('tokens.json');
    this.holders = readFixture('holders.json');
    this.network = this.meta.network;
  }

  now() {
    return new Date(this.meta.asOf);
  }

  _wrap(source, key, data) {
    return {
      data,
      meta: {
        source,
        snapshotId: `fixture:${source}#${key}@${this.meta.asOf}`,
        fetchedAt: this.meta.asOf,
      },
    };
  }

  async listNewPools() {
    return this._wrap(`/onchain/networks/${this.network}/pools/megafilter`, 'new_pools', this.pools);
  }

  async getTokenInfo(address) {
    const token = this.tokens[address];
    if (!token) throw new Error(`fixture has no token ${address}`);
    return this._wrap(`/onchain/networks/${this.network}/tokens/${address}/info`, address, token);
  }

  async getTopHolders(address) {
    const pcts = this.holders[address];
    if (!pcts) throw new Error(`fixture has no holders for ${address}`);
    const data = pcts.map((pct, i) => ({ rank: i + 1, address: `holder${i + 1}:${address.slice(0, 8)}`, pct }));
    return this._wrap(`/onchain/networks/${this.network}/tokens/${address}/top_holders`, address, data);
  }

  async getPoolStats(poolAddress) {
    const pool = this.pools.find((p) => p.poolAddress === poolAddress);
    if (!pool) throw new Error(`fixture has no pool ${poolAddress}`);
    return this._wrap(`/onchain/networks/${this.network}/pools/${poolAddress}`, poolAddress, pool);
  }

  async getTokenPools(address) {
    const pools = this.pools.filter((pool) => pool.tokenAddress === address);
    return this._wrap(`/onchain/networks/${this.network}/tokens/${address}/pools`, address, pools);
  }

  async getSimplePrice(address) {
    const token = this.tokens[address];
    if (!token) throw new Error(`fixture has no token ${address}`);
    return this._wrap('/simple/token_price', address, { [address]: { usd: token.priceUsd } });
  }
}

module.exports = { MockCoinGeckoClient };
