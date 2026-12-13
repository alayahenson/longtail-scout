'use strict';
const { RULES } = require('./rules/engine');
const { timestamp } = require('./coingecko/normalize');
const ruleLabels = Object.fromEntries(RULES.map(r => [r.id, r.label]));
const statusLabels = { flagged: 'Flagged', clear: 'Below trigger', unknown: 'Unknown', insufficient: 'Not assessed' };
const authorityLabels = { active: 'Reported active', absent: 'Reported no', unknown: 'Unknown' };
const banners = {
  fixture: 'OFFLINE FIXTURE DEMO — NOT LIVE MARKET DATA',
  replay: 'HISTORICAL SNAPSHOT REPLAY — NOT CURRENT MARKET DATA',
  live: 'COINGECKO API SCAN — POINT-IN-TIME OBSERVATIONS',
};
function modeCopy({ mode, asOf }, surface = 'report') {
  if (!Object.hasOwn(banners, mode)) throw new Error(`Unknown mode ${mode}`);
  if (!timestamp(asOf)) throw new Error('Invalid observation time');
  const fetched = `${surface === 'brief' ? 'Discovery' : 'Pool'} fetched ${asOf}`;
  const line = mode === 'fixture' ? `Fixture as of ${asOf} · Synthetic tokens, addresses and figures`
    : mode === 'replay' ? `${fetched} · Saved CoinGecko responses` : fetched;
  return { banner: banners[mode], line };
}
const reasons = {
  authority_unknown: 'Authority status unknown', holders_missing: 'Holder data unavailable',
  holders_invalid: 'Invalid holder data', holders_partial: 'Incomplete holder ranks', reserve_missing: 'Reserve unavailable',
  change_missing: '1h change unavailable', age_unknown: 'Invalid or missing pool time', trades_missing: 'Trade counts unavailable',
  unique_missing: 'Distinct count unavailable', unique_invalid: 'Invalid distinct count', unique_unverified: 'Distinct trader definition unverified',
};
function reasonText(reason, facts) {
  return reason === 'low_flow' ? `${facts.totalH1} trades in 1h · minimum 300` : reasons[reason];
}
const coverageLine = c => `${c.assessed}/${c.total} checks assessed`;
const scoreText = row => row.coverage.assessed ? `${row.score}/100` : '—';
const number = v => v == null ? 'Unknown' : v.toLocaleString('en-US', { maximumFractionDigits: 12 });
const money = v => v == null ? 'Unknown' : `$${number(v)}`;
const price = v => v == null ? 'Unknown' : `$${v}`;
function noFlags({ coverage }) {
  if (!coverage.assessed) return 'No checks could be assessed.';
  return coverage.complete ? 'No thresholds crossed across all eight checks.'
    : 'No flags among assessed checks. Other checks remain unresolved.';
}
module.exports = { ruleLabels, statusLabels, authorityLabels, modeCopy, reasonText, coverageLine, scoreText, number, money, price, noFlags };
