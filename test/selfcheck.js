'use strict';

// Self-checks. Run: npm test
// These run fully offline against the recorded fixtures (DATA_MODE=mock).

process.env.DATA_MODE = 'mock';
process.env.LLM_PROVIDER = 'mock';

const assert = require('assert');
const { scoreToken, validateFlag } = require('../src/rules/engine');
const { Scout } = require('../src/scout');
const { verifyNumbers } = require('../src/llm/client');
const { makeBrief, makeReport, makeContext } = require('../src/cli');
const { briefToMarkdown } = require('../src/brief');
const { reportToMarkdown } = require('../src/report');
const { buildActionGetResponse, buildActionPostResponse } = require('../src/blink');

const MCAT = 'MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9';
const BREW = 'BREWp9oI2uY5tR8eW1qA4sD7fG0hJ3kL6mN9pQ2';

function minimalCtx() {
  const meta = { source: '/test', snapshotId: 'test:1' };
  return {
    token: { data: { address: 'X', symbol: 'X', mintAuthority: null, freezeAuthority: null }, meta },
    holders: { data: [{ rank: 1, pct: 5 }], meta },
    pool: {
      data: {
        reserveUsd: 500000, priceChangeH1Pct: 1, createdAt: new Date(Date.now() - 86400000).toISOString(),
        txnsH1: { buys: 10, sells: 10, buyers: 9, sellers: 9 },
      },
      meta,
    },
    now: new Date(),
  };
}

async function run() {
  const ctx = makeContext();

  // 1. End-to-end mock scan: the trap scores like a trap, the clean one doesn't.
  const mcat = await ctx.scout.scoreTokenAddress(MCAT);
  assert.strictEqual(mcat.score, 100, `MCAT should cap at 100, got ${mcat.score}`);
  assert.ok(mcat.flags.length >= 6, 'MCAT should trip at least 6 rules');
  const brew = await ctx.scout.scoreTokenAddress(BREW);
  assert.strictEqual(brew.score, 0, `BREW should score 0, got ${brew.score}`);
  console.log(`PASS scoring: MCAT=${mcat.score} (${mcat.verdict}), BREW=${brew.score} (${brew.verdict})`);

  // 1b. A token outside the discovery window can still use the token-pools route.
  const fallbackClient = Object.create(ctx.client);
  fallbackClient.listNewPools = async () => ({ data: [], meta: { source: 'test', snapshotId: 'test:empty' } });
  const fallback = await new Scout(fallbackClient).scoreTokenAddress(MCAT);
  assert.strictEqual(fallback.score, 100);
  console.log('PASS token-pool fallback: token report finds fixture pool when absent from new-pool discovery');

  // 2. Every flag on every scored pool carries complete evidence.
  const scored = await ctx.scout.scanNewPools();
  assert.strictEqual(scored.length, 6);
  for (const s of scored) {
    for (const f of s.flags) {
      validateFlag(f); // throws if evidence is incomplete
      assert.ok(f.evidence.source.includes('/onchain/'), 'evidence must name the CoinGecko endpoint');
      assert.ok(f.evidence.snapshotId.length > 0, 'evidence must carry a snapshot id');
    }
  }
  console.log('PASS evidence: every flag on all 6 pools carries metric/value/threshold/source/snapshotId');

  // 3. THE core guarantee: a score cannot be produced from an unevidenced flag.
  const badRule = { id: 'cheater', run: () => ({ rule: 'cheater', points: 50, summary: 'trust me' }) };
  assert.throws(() => scoreToken(minimalCtx(), [badRule]), /invalid flag/, 'scorer must reject a flag with no evidence');
  const badRule2 = { id: 'half', run: () => ({ rule: 'half', points: 10, summary: 'x', evidence: { metric: 'm', value: 1 } }) };
  assert.throws(() => scoreToken(minimalCtx(), [badRule2]), /invalid flag/, 'scorer must reject partial evidence');
  console.log('PASS no-evidence-no-score: scorer throws on missing and on partial evidence');

  // 4. Number guard: prose containing a number absent from the evidence is rejected.
  const evidence = { score: 100, reserveUsd: 3200 };
  assert.strictEqual(verifyNumbers('Score is 100 with $3200 liquidity.', evidence).ok, true);
  const forged = verifyNumbers('Score is 100 and volume hit $9,999,999 overnight.', evidence);
  assert.strictEqual(forged.ok, false);
  assert.ok(forged.invented.length >= 1);
  console.log('PASS number guard: fabricated figures are detected and rejected');

  // 5. Brief + report generation, with attribution and evidence rendered.
  const brief = await makeBrief(ctx);
  const briefMd = briefToMarkdown(brief);
  assert.ok(briefMd.includes('CoinGecko'), 'brief must attribute CoinGecko');
  assert.ok(briefMd.includes('snapshot:'), 'brief must show snapshot provenance');
  assert.deepStrictEqual(
    { screened: brief.stats.screened, killed: brief.stats.killed, caution: brief.stats.caution, worthALook: brief.stats.worthALook },
    { screened: 6, killed: 2, caution: 2, worthALook: 2 }
  );
  const report = await makeReport(ctx, MCAT);
  const reportMd = reportToMarkdown(report);
  assert.ok(reportMd.includes('mint_authority'), 'report must render rule evidence');
  console.log(`PASS generation: brief stats ${JSON.stringify(brief.stats)}; report renders full evidence trail`);

  // 6. Blink card is read-only: no transaction field anywhere, POST is message-only.
  const action = buildActionGetResponse(mcat, 'http://localhost:8787');
  const post = buildActionPostResponse(mcat);
  assert.ok(!/"transaction"\s*:/.test(JSON.stringify(action)), 'GET payload must not contain a transaction field');
  assert.ok(!('transaction' in post) && typeof post.message === 'string', 'POST must be message-only');
  console.log('PASS blink: read-only card, no transaction field in GET or POST payloads');

  console.log('\nALL CHECKS PASSED');
}

run().catch((err) => {
  console.error('SELF-CHECK FAILED:', err);
  process.exit(1);
});
