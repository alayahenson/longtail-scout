'use strict';

const { scoreToken } = require('./rules/engine');

// Scout = the agent's brain: gather CoinGecko data for a pool/token, run the
// rule engine, and hand back a fully-evidenced scoring result.
class Scout {
  constructor(client) {
    this.client = client;
  }

  async _scoreFromParts(tokenRes, holdersRes, poolRes) {
    const ctx = { token: tokenRes, holders: holdersRes, pool: poolRes, now: poolRes.meta.fetchedAt };
    const pool = poolRes.data;
    const token = tokenRes.data;
    const price = await this.client.getSimplePrice(token.address);
    return {
      symbol: token.symbol,
      name: token.name,
      tokenAddress: token.address,
      poolAddress: pool.poolAddress,
      poolName: pool.name,
      dex: pool.dex,
      createdAt: pool.createdAt,
      priceUsd: price.data[token.address].usd,
      reserveUsd: pool.reserveUsd,
      volumeUsdH24: pool.volumeUsdH24,
      ...scoreToken(ctx),
      mode: this.client.mode,
      asOf: poolRes.meta.fetchedAt,
      sources: {
        tokenInfo: tokenRes.meta,
        baseToken: tokenRes.baseMeta ?? tokenRes.meta,
        price: price.meta,
        holders: holdersRes.meta,
        pool: poolRes.meta,
      },
    };
  }

  async scorePool(pool, discovery) {
    const [tokenRes, holdersRes, poolRes] = await Promise.all([
      this.client.getTokenInfo(pool.tokenAddress),
      this.client.getTopHolders(pool.tokenAddress),
      this.client.getPoolStats(pool.poolAddress),
    ]);
    const result = await this._scoreFromParts(tokenRes, holdersRes, poolRes);
    result.sources.discovery = discovery;
    return result;
  }

  // Due-diligence entry point: a token with CoinGecko pool data -> evidenced report.
  async scoreTokenAddress(address) {
    let discovery = await this.client.listNewPools();
    let pool = discovery.data.find((p) => p.tokenAddress === address);
    if (!pool && typeof this.client.getTokenPools === 'function') {
      discovery = await this.client.getTokenPools(address);
      pool = discovery.data[0];
    }
    if (!pool) throw new Error(`no CoinGecko pool data found for token ${address}`);
    return this.scorePool(pool, discovery.meta);
  }

  async scanWithMeta() {
    const { data: pools, meta: discovery } = await this.client.listNewPools();
    const scored = [];
    for (const pool of pools) scored.push(await this.scorePool(pool, discovery));
    scored.sort((a, b) => Number(!a.coverage.assessed) - Number(!b.coverage.assessed) || b.score - a.score);
    return { scored, discovery };
  }

  async scanNewPools() {
    return (await this.scanWithMeta()).scored;
  }
}

module.exports = { Scout };
