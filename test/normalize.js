'use strict';
const assert = require('node:assert/strict');
const { num, nonnegative, count, timestamp, authority, normalizePool, normalizeToken, normalizeHolders, selectPrice } = require('../src/coingecko/normalize');
const { MockCoinGeckoClient } = require('../src/coingecko/mock');

for (const v of [null, undefined, '', ' ', false, true, {}, [], [1], NaN, Infinity, -Infinity, 'Infinity', 'NaN', '0xff', '1e400']) assert.equal(num(v), null);
assert.equal(num(' +.42e+2 '), 42);
assert.equal(nonnegative('-1'), null);
for (const v of [-1, 1.5, '1.2', Number.MAX_SAFE_INTEGER + 1]) assert.equal(count(v), null);
for (const v of ['2026-02-30T00:00:00Z', '2026-01-01', 'bogus', null]) assert.equal(timestamp(v), null);
const api = attributes => ({ data: { attributes } });
for (const v of [undefined, 0, '0']) {
  const expected = v === undefined ? null : 0;
  const pool = normalizePool(api(v === undefined ? {} : { reserve_in_usd: v, volume_usd: { h24: v }, transactions: { h1: { buys: v } } }).data);
  for (const value of [pool.reserveUsd, pool.volumeUsdH24, pool.txnsH1.buys, normalizeToken({}, api({ price_usd: v })).priceUsd]) assert.equal(value, expected);
}
const t = { unique_traders: '18', uniqueBasis: 'fixture_distinct', sells: 1.5 };
const pool = normalizePool(api({ transactions: { h1: t, h24: t }, price_change_percentage: { h1: '-2', h24: '-3' } }).data);
assert.deepEqual([pool.priceChangeH1Pct, pool.priceChangeH24Pct], [-2, -3]);
for (const x of [pool.txnsH1, pool.txnsH24]) assert.deepEqual(x, { buys: null, sells: null, buyers: null, sellers: null, uniqueTraders: 18, uniqueBasis: 'unverified' });
for (const [v, state] of [[' Yes ', 'active'], ['NO','absent'], [null,'unknown'], ['other','unknown'], [' ','unknown']]) {
  assert.deepEqual(authority(v), { state, raw: v?.trim() ? v : null });
}
const simple = usd => ({ data: { X: { usd } }, meta: { source: 'simple' } });
assert.deepEqual(selectPrice('X', simple('0')), simple(0));
for (const price_usd of [null, '1.5']) {
  const p = selectPrice('X', simple(-1), { data: api({ price_usd }), meta: { source: 'fallback' } });
  assert.equal(p.data.X.usd, num(price_usd));
  assert.equal(p.meta.source, 'fallback');
}
for (const raw of [{}, { data: [] }, api({ holders: [] })]) assert.deepEqual(normalizeHolders(raw), { rows: [], top1Pct: null, top10Pct: null, reason: 'holders_missing' });
const holders = (...rows) => normalizeHolders(api({ holders: rows.map(([rank, percentage, address]) => ({ rank, percentage, address })) }));
for (const rows of [[[1,-1]], [[1,101]], [[1,null]], [[0,1]], [[1,1],[1,2]], [[1,60],[2,41]], [[1,1,'a'],[2,2,'a']]]) assert.equal(holders(...rows).reason, 'holders_invalid');
assert.equal(holders([1,0]).top1Pct, 0);
assert.equal(holders([1,0]).top10Pct, null);
assert.equal(holders([2,2]).top1Pct, null);
assert.equal(holders([2,2]).reason, 'holders_partial');
const full = holders(...[10,4,2,3,7,8,6,5,9,1,11].map(i => [i, i === 11 ? 90 : '0']));
assert.deepEqual([full.top1Pct, full.top10Pct, full.reason], [0,0,null]);

async function run() {
  const c = new MockCoinGeckoClient();
  const { data, meta } = await c.listNewPools();
  assert.equal(meta.fetchedAt, '2026-12-04T06:00:00Z');
  assert.equal(meta.source, '/onchain/pools/megafilter');
  const [mcat] = data;
  assert.equal((await c.getTokenInfo(mcat.tokenAddress)).data.mintAuthority.state, 'active');
  assert.equal((await c.getTokenInfo(data.at(-1).tokenAddress)).data.mintAuthority.state, 'unknown');
  const h = (await c.getTopHolders(mcat.tokenAddress)).data;
  assert.deepEqual([h.top1Pct,h.top10Pct,mcat.txnsH1.uniqueTraders,mcat.txnsH1.uniqueBasis], [34,78,32,'fixture_distinct']);
  console.log('PASS normalization and fixture observations');
}
run().catch(err => { console.error(err); process.exitCode = 1; });
