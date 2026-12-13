'use strict';

// ---------------------------------------------------------------------------
// LongTail Scout rule engine.
//
// Design contract (enforced in code, not just documented):
//  - Rules are deterministic functions of CoinGecko data. No LLM, no vibes.
//  - A rule may only contribute points by returning a flag, and a flag is
//    only accepted if it carries COMPLETE evidence: the metric name, the
//    observed value, the threshold it was compared against, the API endpoint
//    the value came from, and the snapshot id of that response.
//  - validateFlag() throws on any flag with incomplete evidence, so it is
//    impossible for scoreToken() to produce a score from an unevidenced flag.
// ---------------------------------------------------------------------------

function verdictFor(score) {
  if (score >= 80) return 'Likely trap — avoid';
  if (score >= 60) return 'High risk';
  if (score >= 30) return 'Caution';
  return 'Worth a look';
}

function validateFlag(flag) {
  const fail = (why) => {
    throw new Error(`rule "${flag && flag.rule}" produced an invalid flag: ${why}`);
  };
  if (!flag || typeof flag !== 'object') fail('flag is not an object');
  if (!flag.rule) fail('missing rule id');
  if (typeof flag.points !== 'number' || !(flag.points > 0)) fail('points must be a positive number');
  const ev = flag.evidence;
  if (!ev || typeof ev !== 'object') fail('missing evidence object');
  if (!ev.metric) fail('evidence.metric missing');
  if (ev.value === undefined || ev.value === null) fail('evidence.value missing');
  if (ev.threshold === undefined || ev.threshold === null) fail('evidence.threshold missing');
  if (!ev.source) fail('evidence.source (API endpoint) missing');
  if (!ev.snapshotId) fail('evidence.snapshotId missing');
  return flag;
}

function flag(rule, points, summary, evidence) {
  return validateFlag({ rule, points, summary, evidence });
}

// ctx = {
//   token:  { data, meta },   // CoinGecko token info (authorities, price, ...)
//   holders:{ data, meta },   // top holders, data = [{rank, address, pct}]
//   pool:   { data, meta },   // pool stats (reserve, txns, price change, age)
//   now:    Date,
// }
const RULES = [
  {
    id: 'mint_authority_live',
    run(ctx) {
      const t = ctx.token.data;
      if (!t.mintAuthority) return null;
      return flag(this.id, 25,
        'Mint authority is still live — the issuer can print new supply at any time.',
        { metric: 'mint_authority', value: t.mintAuthority, threshold: 'must be null (renounced)', source: ctx.token.meta.source, snapshotId: ctx.token.meta.snapshotId });
    },
  },
  {
    id: 'freeze_authority_live',
    run(ctx) {
      const t = ctx.token.data;
      if (!t.freezeAuthority) return null;
      return flag(this.id, 20,
        'Freeze authority is still live — the issuer can freeze your wallet\'s tokens.',
        { metric: 'freeze_authority', value: t.freezeAuthority, threshold: 'must be null (renounced)', source: ctx.token.meta.source, snapshotId: ctx.token.meta.snapshotId });
    },
  },
  {
    id: 'thin_liquidity',
    run(ctx) {
      const reserve = ctx.pool.data.reserveUsd;
      const tiers = [[5000, 20], [25000, 12], [75000, 5]];
      for (const [limit, points] of tiers) {
        if (reserve < limit) {
          return flag(this.id, points,
            `Pool liquidity is only $${reserve.toLocaleString('en-US')} — thin pools are cheap to manipulate and hard to exit.`,
            { metric: 'reserve_in_usd', value: reserve, threshold: `>= $${tiers[0][0].toLocaleString('en-US')} preferred; points scale up below $${limit.toLocaleString('en-US')}`, source: ctx.pool.meta.source, snapshotId: ctx.pool.meta.snapshotId });
        }
      }
      return null;
    },
  },
  {
    id: 'holder_concentration_top10',
    run(ctx) {
      const top10 = ctx.holders.data.slice(0, 10).reduce((a, h) => a + h.pct, 0);
      const tiers = [[60, 20], [45, 12], [35, 5]];
      for (const [limit, points] of tiers) {
        if (top10 > limit) {
          return flag(this.id, points,
            `Top 10 wallets hold ${top10}% of supply — a coordinated dump needs very few people.`,
            { metric: 'top10_holder_share_pct', value: top10, threshold: `<= ${limit}%`, source: ctx.holders.meta.source, snapshotId: ctx.holders.meta.snapshotId });
        }
      }
      return null;
    },
  },
  {
    id: 'single_holder_dominance',
    run(ctx) {
      const top1 = ctx.holders.data.length ? ctx.holders.data[0].pct : 0;
      if (top1 <= 25) return null;
      return flag(this.id, 10,
        `A single wallet holds ${top1}% of supply.`,
        { metric: 'top1_holder_share_pct', value: top1, threshold: '<= 25%', source: ctx.holders.meta.source, snapshotId: ctx.holders.meta.snapshotId });
    },
  },
  {
    id: 'wash_trading_signal',
    run(ctx) {
      const t = ctx.pool.data.txnsH1;
      const total = t.buys + t.sells;
      const unique = t.buyers + t.sellers;
      if (total < 300) return null; // not enough flow to judge
      const ratio = unique / total;
      const points = ratio < 0.08 ? 15 : ratio < 0.15 ? 7 : 0;
      if (!points) return null;
      return flag(this.id, points,
        `${total} trades in the last hour came from only ${unique} unique wallets (${(ratio * 100).toFixed(1)}% unique) — a classic wash-trading fingerprint.`,
        { metric: 'unique_trader_ratio_h1', value: Number(ratio.toFixed(4)), threshold: '>= 0.15 healthy; < 0.08 strong wash signal', source: ctx.pool.meta.source, snapshotId: ctx.pool.meta.snapshotId });
    },
  },
  {
    id: 'price_spike_h1',
    run(ctx) {
      const change = ctx.pool.data.priceChangeH1Pct;
      const points = change > 300 ? 10 : change > 150 ? 5 : 0;
      if (!points) return null;
      return flag(this.id, points,
        `Price is up ${change}% in one hour — late entries fund early exits at this speed.`,
        { metric: 'price_change_h1_pct', value: change, threshold: '<= 150% per hour', source: ctx.pool.meta.source, snapshotId: ctx.pool.meta.snapshotId });
    },
  },
  {
    id: 'pool_age_infancy',
    run(ctx) {
      const ageMin = (ctx.now - new Date(ctx.pool.data.createdAt)) / 60000;
      if (ageMin >= 60) return null;
      return flag(this.id, 5,
        `Pool is ${Math.round(ageMin)} minutes old — no track record exists yet.`,
        { metric: 'pool_age_minutes', value: Math.round(ageMin), threshold: '>= 60 minutes', source: ctx.pool.meta.source, snapshotId: ctx.pool.meta.snapshotId });
    },
  },
];

function scoreToken(ctx, extraRules = []) {
  const flags = [];
  for (const rule of [...RULES, ...extraRules]) {
    const f = rule.run(ctx);
    if (f) flags.push(validateFlag(f)); // re-validated at the gate, always
  }
  const score = Math.min(100, flags.reduce((a, f) => a + f.points, 0));
  return { score, verdict: verdictFor(score), flags };
}

module.exports = { RULES, scoreToken, validateFlag, verdictFor };
