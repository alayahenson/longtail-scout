'use strict';
const { count, num, nonnegative, timestamp, authority, txns } = require('../coingecko/normalize');

const bands = ['0–29', '30–59', '60–79', '80–100'];
const labels = ['Few observed signals', 'Elevated signals', 'High signal score', 'Very high signal score'];
const bandIndex = score => score < 30 ? 0 : score < 60 ? 1 : score < 80 ? 2 : 3;
function verdictFor(score, coverage) {
  if (!coverage) throw new TypeError('coverage required');
  if (!coverage.assessed) return 'Not assessed — no usable checks';
  const label = labels[bandIndex(score)];
  if (coverage.complete) return label;
  return score < 30 ? 'Incomplete coverage — inconclusive' : `${label} — incomplete coverage`;
}

// Structural validation only. This cannot establish the truth of an observation.
function validateFlag(flag) {
  const fail = field => { throw new Error(`rule "${flag?.rule}" produced an invalid flag: ${field}`); };
  const text = s => typeof s === 'string' && s.trim().length > 0;
  for (const key of ['rule', 'summary']) if (!text(flag?.[key])) fail(key);
  if (!Number.isFinite(flag.points) || flag.points <= 0) fail('points');
  const ev = flag.evidence;
  for (const key of ['metric', 'source', 'snapshotId', 'fetchedAt']) if (!text(ev?.[key])) fail(key);
  for (const key of ['value', 'threshold']) if (!text(ev[key]) && !Number.isFinite(ev[key])) fail(key);
  return flag;
}

function washReason(total, t) {
  if (total === null) return 'trades_missing';
  if (total < 300) return 'low_flow';
  if (t.uniqueTraders == null) return 'unique_missing';
  if (!Number.isSafeInteger(t.uniqueTraders) || t.uniqueTraders < 1 || t.uniqueTraders > total) return 'unique_invalid';
  return t.uniqueBasis === 'fixture_distinct' ? null : 'unique_unverified';
}
function deriveFacts(ctx) {
  const token = ctx.token.data, holders = ctx.holders.data, pool = ctx.pool.data;
  const t = pool.txnsH1 ?? txns();
  const buys = count(t.buys), sells = count(t.sells);
  const totalH1 = buys === null || sells === null ? null : count(buys + sells);
  const created = Date.parse(timestamp(pool.createdAt));
  const now = ctx.now instanceof Date ? ctx.now.getTime() : Date.parse(timestamp(ctx.now));
  return {
    mintAuthority: token.mintAuthority ?? authority(), freezeAuthority: token.freezeAuthority ?? authority(),
    top1Pct: nonnegative(holders.top1Pct), top10Pct: nonnegative(holders.top10Pct), holderReason: holders.reason ?? null,
    txnsH1: t, totalH1, uniqueRatioH1: washReason(totalH1, t) ? null : t.uniqueTraders / totalH1,
    priceChangeH1Pct: num(pool.priceChangeH1Pct), ageMinutes: now >= created ? (now - created) / 60000 : null,
  };
}

function rule(id, label, endpoint, metric, threshold, evaluate) {
  return { id, label, run(ctx, facts = deriveFacts(ctx)) {
    const { value, points = 0, detail, reason = null, extra } = evaluate(facts, ctx);
    const status = reason === 'low_flow' ? 'insufficient' : reason ? 'unknown' : points ? 'flagged' : 'clear';
    const { source, snapshotId, fetchedAt } = ctx[endpoint].meta;
    return { rule: id, status, reason, points, summary: detail ? `${label} ${detail}` : label,
      evidence: { metric, value: reason ? null : value, threshold, source, snapshotId, fetchedAt, ...extra } };
  } };
}
function authorityRule(type, points) {
  return rule(`${type}_authority_live`, type === 'mint' ? 'Mint authority' : 'Freeze authority', 'token',
    `${type}_authority`, `active +${points}, absent clear`, facts => {
      const { state, raw } = facts[`${type}Authority`];
      if (state === 'unknown') return { reason: 'authority_unknown' };
      return { value: raw, points: state === 'active' ? points : 0, detail: state === 'active' ? 'Reported active' : 'Reported no' };
    });
}
function measured(value, reason, points, detail) {
  return value === null ? { reason } : { value, points, detail };
}
const RULES = [
  authorityRule('mint', 25), authorityRule('freeze', 20),
  rule('thin_liquidity', 'Thin liquidity', 'pool', 'reserve_in_usd', 'USD <5000 +20, <25000 +12, <75000 +5', (_, ctx) => {
    const v = nonnegative(ctx.pool.data.reserveUsd);
    return measured(v, 'reserve_missing', v < 5000 ? 20 : v < 25000 ? 12 : v < 75000 ? 5 : 0, `$${v}`);
  }),
  rule('holder_concentration_top10', 'Top 10 share', 'holders', 'top10_holder_share_pct', '>60% +20, >45% +12, >35% +5',
    ({ top10Pct: v, holderReason }) => measured(v, holderReason ?? 'holders_missing', v > 60 ? 20 : v > 45 ? 12 : v > 35 ? 5 : 0, `${v}%`)),
  rule('single_holder_dominance', 'Largest holder', 'holders', 'top1_holder_share_pct', '>25% +10',
    ({ top1Pct: v, holderReason }) => measured(v, holderReason ?? 'holders_missing', v > 25 ? 10 : 0, `${v}%`)),
  rule('wash_trading_signal', 'Trader concentration', 'pool', 'unique_trader_ratio_h1',
    'Heuristic: ≥300 trades in 1h, eligible distinct/trades <0.08 +15, <0.15 +7',
    ({ txnsH1, totalH1, uniqueRatioH1: value }) => {
      const uniqueTraders = txnsH1.uniqueTraders ?? null;
      const extra = { totalH1, uniqueTraders };
      if (value === null) return { reason: washReason(totalH1, txnsH1), extra };
      return { value, extra, points: value < 0.08 ? 15 : value < 0.15 ? 7 : 0,
        detail: `${uniqueTraders} distinct / ${totalH1} trades (${Number((value * 100).toFixed(2))}%) · heuristic` };
    }),
  rule('price_spike_h1', '1h price rise', 'pool', 'price_change_h1_pct', '>300% +10, >150% +5',
    ({ priceChangeH1Pct: v }) => measured(v, 'change_missing', v > 300 ? 10 : v > 150 ? 5 : 0, `${v}%`)),
  rule('pool_age_infancy', 'New pool', 'pool', 'pool_age_minutes', '<60 minutes +5',
    ({ ageMinutes: v }) => measured(v, 'age_unknown', v < 60 ? 5 : 0, `${Number(v?.toFixed(2))} min`)),
];

function scoreToken(ctx, extraRules = []) {
  const facts = deriveFacts(ctx);
  const checks = RULES.map(r => r.run(ctx, facts));
  for (const r of extraRules) {
    const flag = r.run(ctx);
    checks.push(flag === null ? { rule: r.id, status: 'clear', reason: null, points: 0, summary: r.id, evidence: null }
      : { ...validateFlag(flag), status: 'flagged', reason: null });
  }
  const flags = checks.filter(c => c.status === 'flagged').map(validateFlag);
  const unassessed = checks.filter(c => c.status === 'unknown' || c.status === 'insufficient')
    .map(({ rule, status, reason }) => ({ rule, status, reason }));
  const total = checks.length;
  const coverage = { assessed: total - unassessed.length, total, complete: !unassessed.length, unassessed };
  const score = Math.min(100, flags.reduce((sum, f) => sum + f.points, 0));
  return { score, band: bands[bandIndex(score)], verdict: verdictFor(score, coverage), flags, checks, coverage, facts };
}
module.exports = { RULES, deriveFacts, scoreToken, validateFlag, verdictFor, bands };
