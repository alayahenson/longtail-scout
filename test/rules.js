'use strict';
const assert = require('node:assert/strict');
const { RULES, scoreToken, validateFlag, verdictFor } = require('../src/rules/engine');
const { authority } = require('../src/coingecko/normalize');
const now = '2026-12-04T06:00:00Z';
const part = data => ({ data, meta: { source: '/test', snapshotId: 'fixture:test', fetchedAt: now } });
const ctx = (pool = {}, holders = {}, token = {}) => ({ now, pool: part(pool), holders: part(holders), token: part(token) });
const score = (...args) => scoreToken(ctx(...args));
assert.equal(new Set(RULES.map(r => r.id)).size, 8);
const empty = score();
assert.deepEqual([empty.score, empty.coverage.assessed, empty.coverage.total, empty.verdict], [0,0,8,'Not assessed — no usable checks']);
assert.ok(empty.checks.every(c => c.status === 'unknown' && c.points === 0 && c.evidence.value === null));
assert.deepEqual(empty.coverage.unassessed.map(c => c.rule), RULES.map(r => r.id));
const flow = { buys: 150, sells: 150, buyers: 20, sellers: 20, uniqueTraders: 21, uniqueBasis: 'fixture_distinct' };
const full = score({ reserveUsd: 75000, priceChangeH1Pct: 150, createdAt: '2026-12-04T05:00:00Z',
  txnsH1: { ...flow, buyers: 30, sellers: 30, uniqueTraders: 45 } }, { top1Pct: 25, top10Pct: 35 },
  { mintAuthority: authority('no'), freezeAuthority: authority('no') });
assert.deepEqual([full.score,full.coverage.assessed,full.flags.length,full.verdict], [0,8,0,'Few observed signals']);
assert.ok(full.checks.every(c => c.status === 'clear' && c.reason === null));
assert.equal(score({ reserveUsd: 75000 }).verdict, 'Incomplete coverage — inconclusive');
for (const [v, status, points] of [['yes','flagged',[25,20]],['no','clear',[0,0]],[null,'unknown',[0,0]]]) {
  const pair = score({}, {}, { mintAuthority: authority(v), freezeAuthority: authority(v) }).checks.slice(0,2);
  assert.deepEqual(pair.map(c => c.points), points);
  assert.ok(pair.every(c => c.status === status && c.evidence.value === v));
}
for (const [reserveUsd, points] of [[null,0],[0,20],[4999,20],[5000,12],[24999,12],[25000,5],[74999,5],[75000,0]]) assert.equal(score({ reserveUsd }).score, points);
for (const [top10Pct, points] of [[35,0],[35.1,5],[45,5],[45.1,12],[60,12],[60.1,20]]) assert.equal(score({}, { top10Pct }).score, points);
const partial = score({}, { top1Pct: 25.1, reason: 'holders_partial' });
assert.deepEqual([partial.score,partial.coverage.assessed,partial.checks[3].reason], [10,1,'holders_partial']);
for (const [priceChangeH1Pct, points] of [[150,0],[151,5],[300,5],[301,10]]) assert.equal(score({ priceChangeH1Pct }).score, points);
for (const createdAt of [null,'bad','2026-12-04T06:00:01Z']) assert.equal(score({ createdAt }).checks[7].reason, 'age_unknown');
for (const age of [0,59.99,60]) {
  const r = score({ createdAt: new Date(Date.parse(now) - age * 60000).toISOString() });
  assert.deepEqual([r.score,r.checks[7].evidence.value], [age < 60 ? 5 : 0,age]);
}
const wash = fields => score({ txnsH1: { ...flow, ...fields } });
for (const [fields, reason] of [[{ buys: null },'trades_missing'], [{ buys: Number.MAX_SAFE_INTEGER },'trades_missing'],
  [{ buys: 149, uniqueBasis: 'unverified' },'low_flow'], [{ buys: 0, sells: 0 },'low_flow'], [{ uniqueTraders: null },'unique_missing'],
  [{ uniqueTraders: 0 },'unique_invalid'], [{ uniqueTraders: 301 },'unique_invalid'], [{ uniqueBasis: 'unverified' },'unique_unverified']]) {
  const r = wash(fields), c = r.checks[5];
  assert.deepEqual([r.score,c.reason,c.status,r.facts.uniqueRatioH1,c.evidence.value], [0,reason,reason === 'low_flow' ? 'insufficient' : 'unknown',null,null]);
}
for (const [uniqueTraders, points] of [[21,15],[24,7],[45,0]]) {
  const r = wash({ uniqueTraders, buyers: uniqueTraders === 45 ? 30 : 20 });
  assert.deepEqual([r.score,r.facts.uniqueRatioH1,r.checks[5].evidence.value], [points,uniqueTraders / 300,uniqueTraders / 300]);
}
assert.throws(() => verdictFor(0), /coverage/);
for (const [i, label] of ['Few observed signals','Elevated signals','High signal score','Very high signal score'].entries()) {
  for (const n of [[0,29],[30,59],[60,79],[80,100]][i]) {
    assert.equal(verdictFor(n,{ assessed: 8, complete: true }), label);
    assert.equal(verdictFor(n,{ assessed: 1, complete: false }), i ? `${label} — incomplete coverage` : 'Incomplete coverage — inconclusive');
  }
}
const flag = wash({}).flags[0];
for (const bad of [{ points: Infinity },{ points: NaN },{ summary: ' ' },{ rule: '' }]) assert.throws(() => validateFlag({ ...flag,...bad }), /invalid flag/);
for (const bad of [{ value: Infinity },{ value: null },{ value: NaN },{ source: ' ' },{ fetchedAt: null },{ threshold: '' }]) {
  assert.throws(() => validateFlag({ ...flag,evidence: { ...flag.evidence,...bad } }), /invalid flag/);
}
assert.equal(scoreToken(ctx(), [{ id: 'extra', run: () => null }]).coverage.total, 9);
console.log('PASS rule boundaries, coverage, evidence and distinct trader eligibility');
