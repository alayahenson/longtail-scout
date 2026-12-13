'use strict';

const { scoreToken } = require('./rules/engine');

// Scout = the agent's brain: gather CoinGecko data for a pool/token, run the
// rule engine, and hand back a fully-evidenced scoring result.
class Scout {
  constructor(client) {
    this.client = client;
  }

  async _scoreFromParts(tokenRes, holdersRes, poolRes) {
    const ctx = { token: tokenRes, holders: holdersRes, pool: poolRes, now: this.client.now() };
    const { score, verdict, flags } = scoreToken(ctx);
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
      score,
      verdict,
      flags,
      sources: {
        tokenInfo: tokenRes.meta,
        holders: holdersRes.meta,
        pool: poolRes.meta,
      },
    };
  }

  async scorePool(pool) {
    const [tokenRes, holdersRes, poolRes] = await Promise.all([
      this.client.getTokenInfo(pool.tokenAddress),
      this.client.getTopHolders(pool.tokenAddress),
      this.client.getPoolStats(pool.poolAddress),
    ]);
    return this._scoreFromParts(tokenRes, holdersRes, poolRes);
  }

  // Due-diligence entry point: a token with CoinGecko pool data -> evidenced report.
  async scoreTokenAddress(address) {
    let pools = (await this.client.listNewPools()).data;
    let pool = pools.find((p) => p.tokenAddress === address);
    if (!pool && typeof this.client.getTokenPools === 'function') {
      pools = (await this.client.getTokenPools(address)).data;
      pool = pools[0];
    }
    if (!pool) throw new Error(`no CoinGecko pool data found for token ${address}`);
    return this.scorePool(pool);
  }

  async scanNewPools() {
    const pools = (await this.client.listNewPools()).data;
    const scored = [];
    for (const pool of pools) scored.push(await this.scorePool(pool));
    scored.sort((a, b) => b.score - a.score);
    return scored;
  }
}

module.exports = { Scout };
