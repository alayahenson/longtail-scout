'use strict';

const fs = require('fs');
const path = require('path');

const FIXTURE_DIR = path.join(__dirname, '..', '..', 'fixtures');

function readFixture(name) {
  return JSON.parse(fs.readFileSync(path.join(FIXTURE_DIR, name), 'utf8'));
}

const { num, nonnegative, count, timestamp, authority, normalizeHolders, txns } = require('./normalize');

const active = new Set([
  '8fGhJ3kL6mN9pQ2rS5tV8wX1yZ4aB7cD0eF3gH6jK',
  '2bC5dE8fG1hJ4kL7mN0pQ3rS6tV9wX2yZ5aB8cD1',
  '4eF7gH0jK3mN6pQ9rS2tV5wX8yZ1aB4cD7eF0gH3',
]);
const fixtureAuthority = raw => active.has(raw) ? { state: 'active', raw } : authority(raw);
const fixtureTxns = t => ({ ...txns(t), uniqueTraders: count(t?.uniqueTraders), uniqueBasis: 'fixture_distinct' });
function fixturePool(p) {
  return { ...p, createdAt: timestamp(p.createdAt), reserveUsd: nonnegative(p.reserveUsd),
    volumeUsdH24: nonnegative(p.volumeUsdH24), priceChangeH1Pct: num(p.priceChangeH1Pct),
    priceChangeH24Pct: num(p.priceChangeH24Pct), txnsH1: fixtureTxns(p.txnsH1), txnsH24: fixtureTxns(p.txnsH24) };
}

// Synthetic fixture adapter. Method shapes mirror the live adapter exactly:
// every call returns { data, meta: { source, snapshotId, fetchedAt } } so the
// rule engine can attach endpoint-level provenance to every piece of evidence.
class MockCoinGeckoClient {
  constructor() {
    this.meta = readFixture('meta.json');
    this.mode = 'fixture';
    this.pools = readFixture('pools.json').map(fixturePool);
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
    return this._wrap('/onchain/pools/megafilter', 'new_pools', this.pools);
  }

  async getTokenInfo(address) {
    const token = this.tokens[address];
    if (!token) throw new Error(`fixture has no token ${address}`);
    const res = this._wrap(`/onchain/networks/${this.network}/tokens/${address}/info`, address, {
      ...token, mintAuthority: fixtureAuthority(token.mintAuthority), freezeAuthority: fixtureAuthority(token.freezeAuthority),
      decimals: count(token.decimals), gtScore: nonnegative(token.gtScore), priceUsd: nonnegative(token.priceUsd),
      marketCapUsd: nonnegative(token.marketCapUsd), totalSupply: token.totalSupply == null ? null : String(token.totalSupply),
    });
    return { ...res, baseMeta: res.meta };
  }

  async getTopHolders(address) {
    const pcts = this.holders[address];
    const holders = pcts?.map((percentage, i) => ({ rank: i + 1, address: `holder${i + 1}:${address.slice(0, 8)}`, percentage }));
    const data = normalizeHolders({ data: { attributes: { holders } } });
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
    return this._wrap('/simple/token_price', address, { [address]: { usd: nonnegative(token.priceUsd) } });
  }
}

module.exports = { MockCoinGeckoClient };
