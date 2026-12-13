'use strict';
const assert = require('node:assert/strict');
const { MockCoinGeckoClient } = require('../src/coingecko/mock');
const { Scout } = require('../src/scout');
const { scoreToken } = require('../src/rules/engine');
const { LlmClient } = require('../src/llm/client');
const { makeBrief, makeReport } = require('../src/cli');
const { buildBrief, briefToMarkdown, briefToHtml } = require('../src/brief');
const { reportToMarkdown, reportToHtml } = require('../src/report');
const { buildRiskCard, buildActionGetResponse, buildActionPostResponse } = require('../src/blink');
const { modeCopy, reasonText } = require('../src/presentation');
const banned = /cleanest|worth a look|worth a second look|no major rule|no rule fired|killed|likely trap|classic wash|healthy|worst offender|worst of the day/i;

async function run() {
  const client = new MockCoinGeckoClient();
  const llm = new LlmClient({ llmProvider: 'openai-compatible' });
  let calls = 0, lists = 0;
  llm._openAiCompatible = async () => { calls++; return 'Worst of the day'; };
  const list = client.listNewPools.bind(client);
  client.listNewPools = async () => { lists++; return list(); };
  const ctx = { client, scout: new Scout(client), llm };
  const brief = await makeBrief(ctx);
  assert.equal(lists, 1);
  const asOf = '2026-12-04T06:00:00Z';
  assert.equal(brief.asOf, asOf);
  assert.equal(brief.date, '2026-12-04');
  assert.equal(brief.run.network, 'solana');
  assert.equal(brief.run.mode, 'fixture');
  assert.equal(brief.run.discovery.fetchedAt, asOf);
  assert.ok(brief.scored.every(r => r.sources.discovery === brief.run.discovery && r.asOf === asOf));
  assert.equal(brief.narrative, 'Screened 6 pools across 6 tokens. 1 pool has all eight checks assessed. Coverage gaps by pool — holder data 0 · under 300 trades in 1h 3 · unknown authority 5.');
  const [mcat, ndawg,,, qfi, brew] = brief.scored;
  const report = await makeReport(ctx, mcat.tokenAddress);
  assert.equal(report.narrative, '6 flags across 8 assessed checks.');
  assert.equal(report.sources.discovery.source, '/onchain/pools/megafilter');
  assert.equal(reasonText('low_flow', brew.facts), '180 trades in 1h · minimum 300');
  assert.equal(buildBrief([mcat, { ...ndawg, symbol: mcat.symbol },mcat], '', brief.run).stats.tokens, 2);
  const empty = buildBrief([], '', brief.run);
  assert.deepEqual(empty.stats, { screened: 0, tokens: 0, bands: [0,0,0,0], complete: 0, partial: 0, unassessed: 0, holdersMissing: 0, lowFlow: 0, authorityUnknown: 0 });
  assert.deepEqual(await llm.narrateBrief(empty), { text: 'No pools in this scan.', source: 'template' });
  assert.throws(() => buildBrief([], '', { ...brief.run, mode: 'other' }), /Unknown mode/);
  assert.throws(() => buildRiskCard({ ...brew, mode: undefined }), /Unknown mode/);
  const part = { data: {}, meta: mcat.sources.pool };
  const none = { ...brew, ...scoreToken({ pool: part, holders: part, token: part, now: asOf }), reserveUsd: null, priceUsd: null, volumeUsdH24: null, createdAt: null };
  const complete = { ...brew, ...scoreToken({ now: asOf,
    token: { ...part, data: { mintAuthority: { state: 'absent', raw: 'no' }, freezeAuthority: { state: 'absent', raw: 'no' } } },
    holders: { ...part, data: { top1Pct: 5, top10Pct: 20 } },
    pool: { ...part, data: { ...brew, priceChangeH1Pct: 0, txnsH1: brief.scored[2].facts.txnsH1 } } }) };
  assert.equal(complete.coverage.complete, true);
  const gaps = buildBrief([none], '', brief.run).stats;
  assert.deepEqual([gaps.bands, gaps.unassessed, gaps.authorityUnknown, gaps.holdersMissing], [[0,0,0,0],1,1,1]);
  const modes = { fixture: 'OFFLINE FIXTURE DEMO — NOT LIVE MARKET DATA', replay: 'HISTORICAL SNAPSHOT REPLAY — NOT CURRENT MARKET DATA', live: 'COINGECKO API SCAN — POINT-IN-TIME OBSERVATIONS' };
  for (const [mode,banner] of Object.entries(modes)) {
    const suffix = mode === 'replay' ? ' · Saved CoinGecko responses' : '';
    const line = kind => mode === 'fixture' ? `Fixture as of ${asOf} · Synthetic tokens, addresses and figures` : `${kind} fetched ${asOf}${suffix}`;
    const run = { ...brief.run, mode };
    assert.deepEqual(modeCopy(run, 'brief'), { banner, line: line('Discovery') });
    for (const text of [briefToMarkdown({ ...brief, run }), briefToHtml({ ...brief, run })]) {
      assert.doesNotMatch(text, banned);
      assert.ok(text.includes(banner) && text.includes(line('Discovery')) && text.includes('No flags among assessed checks. Other checks remain unresolved.'));
    }
    for (const [row, expected] of [[none,'No checks could be assessed.'], [complete,'No thresholds crossed across all eight checks.'],
      [brew,'No flags among assessed checks. Other checks remain unresolved.'], [ndawg,'6 flags across 6 assessed checks.'], [qfi,'1 flag across 5 assessed checks.'], [mcat,report.narrative]]) {
      const { text, source } = await llm.narrateReport(row);
      assert.deepEqual([text,source], [expected,'template']);
      const r = { ...row, mode, narrative: text };
      const card = buildRiskCard(r), get = buildActionGetResponse(r, 'http://localhost'), post = buildActionPostResponse(r);
      assert.deepEqual([card.mode,card.asOf,card.coverage,card.score], [mode,asOf,r.coverage,r.score]);
      assert.deepEqual(Object.keys(post), ['message']);
      assert.doesNotMatch(JSON.stringify([card,get,post]), banned);
      for (const s of [card.description,get.description,post.message,reportToMarkdown(r),reportToHtml(r)]) {
        assert.doesNotMatch(s,banned);
        for (const v of [banner,line('Pool'),row.verdict,`${row.coverage.assessed}/8 checks assessed`,row === none ? '—' : `${row.score}/100`]) assert.ok(s.includes(v), v);
        if (!row.flags.length) assert.ok(s.includes(expected));
        if (row === none) {
          assert.match(s, /Unknown/);
          assert.doesNotMatch(s, /0\/100|\$null/);
        }
      }
    }
  }
  assert.equal(calls, 0);
  console.log('PASS mode, timestamps, stats, coverage copy and cards, zero provider calls');
}
run().catch(err => { console.error(err); process.exitCode = 1; });
