'use strict';

function num(v) {
  if (typeof v === 'string' && /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v.trim())) v = Number(v);
  return Number.isFinite(v) ? v : null;
}
function nonnegative(v) {
  const n = num(v);
  return n !== null && n >= 0 ? n : null;
}
function count(v) {
  const n = nonnegative(v);
  return Number.isSafeInteger(n) ? n : null;
}
function timestamp(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d+)?)?(?:Z|[+-]\d\d:?\d\d)$/i.test(v) || !Number.isFinite(Date.parse(v))) return null;
  return new Date(v.slice(0, 10)).toISOString().startsWith(v.slice(0, 10)) ? v : null;
}
function authority(v) {
  const raw = typeof v === 'string' && v.trim() ? v : null;
  const key = raw?.trim().toLowerCase();
  return { state: key === 'yes' ? 'active' : key === 'no' ? 'absent' : 'unknown', raw };
}
function txns(t) {
  return {
    buys: count(t?.buys), sells: count(t?.sells), buyers: count(t?.buyers), sellers: count(t?.sellers),
    uniqueTraders: count(t?.unique_traders), uniqueBasis: 'unverified',
  };
}
function includedMap(json) {
  return new Map((json?.included || []).map(o => [o.id, o]));
}
function normalizePool(pool, included) {
  const a = pool.attributes || {};
  const rel = pool.relationships;
  const id = rel?.base_token?.data?.id;
  return {
    poolAddress: a.address, tokenAddress: id ? id.slice(id.indexOf('_') + 1) : null,
    baseTokenSymbol: included?.get(id)?.attributes?.symbol ?? null,
    name: a.name, dex: rel?.dex?.data?.id ?? null,
    createdAt: timestamp(a.pool_created_at), reserveUsd: nonnegative(a.reserve_in_usd),
    volumeUsdH24: nonnegative(a.volume_usd?.h24),
    priceChangeH1Pct: num(a.price_change_percentage?.h1), priceChangeH24Pct: num(a.price_change_percentage?.h24),
    txnsH1: txns(a.transactions?.h1), txnsH24: txns(a.transactions?.h24),
  };
}
function normalizeToken(info, base) {
  const a = info?.data?.attributes || {};
  const b = base?.data?.attributes || {};
  return {
    address: a.address || b.address, symbol: a.symbol || b.symbol, name: a.name || b.name,
    decimals: count(a.decimals ?? b.decimals), gtScore: nonnegative(a.gt_score),
    mintAuthority: authority(a.mint_authority), freezeAuthority: authority(a.freeze_authority),
    marketCapUsd: nonnegative(b.market_cap_usd), priceUsd: nonnegative(b.price_usd),
    totalSupply: b.total_supply == null ? null : String(b.total_supply),
  };
}
function normalizeHolders(json) {
  const list = json?.data?.attributes?.holders;
  const empty = reason => ({ rows: [], top1Pct: null, top10Pct: null, reason });
  if (list == null || (Array.isArray(list) && !list.length)) return empty('holders_missing');
  if (!Array.isArray(list)) return empty('holders_invalid');
  const ranks = new Set(), addresses = new Set(), rows = [];
  for (const h of list) {
    const rank = count(h?.rank), pct = num(h?.percentage), address = h?.address ?? null;
    if (!rank || ranks.has(rank) || pct === null || pct < 0 || pct > 100 ||
        (address !== null && typeof address !== 'string') || addresses.has(address)) return empty('holders_invalid');
    ranks.add(rank);
    if (address) addresses.add(address);
    rows.push({ rank, address, pct });
  }
  rows.sort((a, b) => a.rank - b.rank);
  const top = rows.filter(h => h.rank <= 10);
  const sum = top.length ? Number(top.reduce((s, h) => s + h.pct, 0).toFixed(10)) : null;
  if (sum > 100) return empty('holders_invalid');
  const complete = top.length === 10;
  return { rows, top1Pct: ranks.has(1) ? rows[0].pct : null, top10Pct: complete ? sum : null,
    reason: complete ? null : 'holders_partial' };
}
// A null result requests the second lookup. A missing fallback price is an observation gap.
function selectPrice(address, simple, fallback) {
  const usd = nonnegative(simple.data?.[address]?.usd);
  if (usd !== null) return { data: { [address]: { usd } }, meta: simple.meta };
  if (!fallback) return null;
  return { data: { [address]: { usd: nonnegative(fallback.data?.data?.attributes?.price_usd) } },
    meta: { ...fallback.meta, note: 'Simple price unavailable. Checked the onchain token endpoint.' } };
}
module.exports = { num, nonnegative, count, timestamp, authority, txns, includedMap, normalizePool, normalizeToken, normalizeHolders, selectPrice };
