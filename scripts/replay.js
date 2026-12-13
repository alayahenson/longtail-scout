'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { includedMap, normalizePool, normalizeToken, normalizeHolders, selectPrice } = require('../src/coingecko/normalize');
const { Scout } = require('../src/scout');
const { LlmClient } = require('../src/llm/client');
const { makeBrief, makeReport } = require('../src/cli');
const { briefToMarkdown, briefToHtml } = require('../src/brief');
const { reportToMarkdown, reportToHtml } = require('../src/report');

const DIGEST = '65f0c0e31bb8ed0f2549b4a11df9158b71c338ce6f83cd514cadf04dc1265b00';
const TOKEN = 'BgRv7wfZ62C2tHHQeviuiFvj9dKa3sJ5ENFGmPphxQQR';
const POOL = '3BuJY9B1uBsaxNvbwxyw6wtBaFtjTE1pPBcKukWSFXwr';
const networkPath = '/onchain/networks/solana';

function archiveNames() {
  const names = fs.readdirSync('snapshots').filter(n => n.endsWith('.json') &&
    n.slice(0, 24) >= '2026-12-07T00-24-12-855Z' && n.slice(0, 24) <= '2026-12-07T00-25-23-088Z').sort();
  assert.equal(names.length, 128);
  assert.equal(names[0], '2026-12-07T00-24-12-855Z_onchain_pools_megafilter.json');
  assert.equal(names[121], '2026-12-07T00-25-19-911Z_onchain_pools_megafilter.json');
  return names;
}
function digest(names) {
  const hash = createHash('sha256');
  for (const n of names) hash.update(n + '\n').update(fs.readFileSync(path.join('snapshots', n)));
  return hash.digest('hex');
}
function response(name, source) {
  assert.equal(name.slice(24), source.replaceAll('/', '_') + '.json');
  const s = name.slice(0, 24);
  const fetchedAt = s.slice(0, 13) + ':' + s.slice(14, 16) + ':' + s.slice(17, 19) + '.' + s.slice(20, 24);
  assert.equal(new Date(fetchedAt).toISOString(), fetchedAt);
  const data = JSON.parse(fs.readFileSync(path.join('snapshots', name), 'utf8'));
  return { data, meta: { source, fetchedAt, snapshotId: `live:${source}@${fetchedAt}` } };
}
function discovery(name) {
  const { data, meta } = response(name, '/onchain/pools/megafilter');
  const included = includedMap(data);
  const rows = data.data.map(p => {
    const row = normalizePool(p, included);
    assert.equal(p.id, `solana_${row.poolAddress}`);
    assert.equal(p.relationships.base_token.data.id, `solana_${row.tokenAddress}`);
    return row;
  });
  return { data: rows, meta };
}
function buildGroup(names, row) {
  assert.equal(names.length, 6, 'Expected six snapshot members');
  const token = `${networkPath}/tokens/${row.tokenAddress}`;
  function firstThree(source) {
    const matches = names.slice(0, 3).filter(n => n.endsWith(source.replaceAll('/', '_') + '.json'));
    assert.equal(matches.length, 1, `Expected one ${source}`);
    return response(matches[0], source);
  }
  const info = firstThree(`${token}/info`);
  const holders = firstThree(`${token}/top_holders`);
  const pool = firstThree(`${networkPath}/pools/${row.poolAddress}`);
  const base = response(names[3], token);
  const simple = response(names[4], '/simple/token_price/solana');
  const fallback = response(names[5], token);
  assert.deepEqual(simple.data, {});
  for (const r of [info, base, fallback]) {
    assert.equal(r.data.data.attributes.address, row.tokenAddress);
    assert.equal(r.data.data.id, `solana_${row.tokenAddress}`);
  }
  assert.equal(pool.data.data.id, `solana_${row.poolAddress}`);
  assert.equal(pool.data.data.relationships.base_token.data.id, `solana_${row.tokenAddress}`);
  const observed = normalizePool(pool.data.data, includedMap(pool.data));
  assert.equal(observed.poolAddress, row.poolAddress);
  assert.equal(observed.tokenAddress, row.tokenAddress);
  return {
    row, token: { data: normalizeToken(info.data, base.data), meta: info.meta, baseMeta: base.meta },
    holders: { data: normalizeHolders(holders.data), meta: holders.meta },
    pool: { data: observed, meta: pool.meta }, price: selectPrice(row.tokenAddress, simple, fallback),
  };
}

function context(list, groups) {
  let index = 0;
  function current(address, key = 'tokenAddress') {
    const group = groups[index];
    assert.ok(group, 'No matching snapshot group');
    assert.equal(address, group.row[key]);
    return group;
  }
  const client = {
    mode: 'replay', network: 'solana',
    async listNewPools() { return list; },
    async getTokenInfo(address) { return current(address).token; },
    async getTopHolders(address) { return current(address).holders; },
    async getPoolStats(address) { return current(address, 'poolAddress').pool; },
    async getSimplePrice(address) {
      const { price } = current(address);
      index++;
      return price;
    },
  };
  return { client, scout: new Scout(client), llm: new LlmClient({ llmProvider: 'mock' }) };
}
async function buildReplay() {
  assert.equal(process.env.DATA_MODE, 'mock', 'Replay requires DATA_MODE=mock');
  assert.equal(process.env.LLM_PROVIDER, 'mock', 'Replay requires LLM_PROVIDER=mock');
  const names = archiveNames();
  assert.equal(digest(names), DIGEST);
  const first = discovery(names[0]), second = discovery(names[121]);
  assert.equal(first.data.length, 20);
  assert.deepEqual(first.data.map(r => r.poolAddress), second.data.map(r => r.poolAddress));
  const lead = second.data[0];
  assert.equal(lead.tokenAddress, TOKEN);
  assert.equal(lead.poolAddress, POOL);
  const groups = first.data.map((row, i) => buildGroup(names.slice(1 + 6*i, 7 + 6*i), row));
  const single = buildGroup(names.slice(122, 128), lead);
  const brief = await makeBrief(context(first, groups));
  const report = await makeReport(context(second, [single]), TOKEN);
  return { brief, report };
}

function assertReplay({ brief, report }) {
  const rows = brief.scored;
  const count = predicate => rows.filter(predicate).length;
  assert.equal(brief.run.mode, 'replay');
  assert.equal(brief.asOf, '2026-12-07T00:24:12.855Z');
  assert.equal(rows.length, 20);
  assert.equal(new Set(rows.map(r => r.poolAddress)).size, 20);
  assert.equal(new Set(rows.map(r => r.tokenAddress)).size, 18);
  assert.equal(count(r => r.symbol === 'STC'), 4);
  assert.equal(count(r => r.symbol === 'SLURPER'), 3);
  const pair = (r, state, raw) => [r.facts.mintAuthority, r.facts.freezeAuthority].every(a => a.state === state && a.raw === raw);
  assert.equal(count(r => pair(r, 'absent', 'no')), 14);
  assert.equal(count(r => pair(r, 'unknown', null)), 6);
  assert.equal(count(r => r.facts.top1Pct === null && r.facts.top10Pct === null && r.facts.holderReason === 'holders_missing'), 20);
  assert.equal(Math.max(...rows.map(r => r.facts.totalH1)), 65);
  assert.equal(Math.max(...rows.map(r => r.facts.priceChangeH1Pct)), 96.366);
  assert.equal(count(r => r.coverage.assessed === 5), 14);
  assert.equal(count(r => r.coverage.assessed === 3), 6);
  for (const r of rows) {
    assert.equal(r.coverage.total, 8);
    assert.equal(r.verdict, 'Incomplete coverage — inconclusive');
    const wash = r.checks.find(c => c.rule === 'wash_trading_signal');
    assert.deepEqual([wash.status, wash.reason, wash.points, r.facts.uniqueRatioH1], ['insufficient','low_flow',0,null]);
    assert.deepEqual(r.flags.map(f => f.rule), ['thin_liquidity','pool_age_infancy']);
  }
  assert.deepEqual([25,17,10].map(score => count(r => r.score === score)), [18,1,1]);
  const qr = rows.find(r => r.symbol === 'qrBTC');
  assert.deepEqual([qr.score,qr.coverage.assessed,qr.facts.totalH1], [10,3,3]);
  assert.equal(rows.find(r => r.poolAddress === POOL).asOf, '2026-12-07T00:24:13.903Z');
  assert.equal(report.mode, 'replay');
  assert.deepEqual([report.symbol,report.tokenAddress,report.poolAddress], ['STC',TOKEN,POOL]);
  assert.equal(report.sources.discovery.fetchedAt, '2026-12-07T00:25:19.911Z');
  assert.equal(report.asOf, '2026-12-07T00:25:21.290Z');
  assert.equal(report.sources.price.fetchedAt, '2026-12-07T00:25:23.088Z');
  assert.equal(report.sources.price.source, `${networkPath}/tokens/${TOKEN}`);
  const t = report.facts.txnsH1;
  assert.deepEqual([report.score,report.coverage.assessed,report.coverage.total,t.buys,t.sells,t.uniqueTraders,
    t.uniqueBasis,report.facts.priceChangeH1Pct,report.reserveUsd], [25,3,8,2,0,2,'unverified',0,3587.5471]);
}

async function renderReplay(result) {
  const { brief, report } = result ?? await buildReplay();
  return {
    'brief-2026-12-07.html': briefToHtml(brief), 'brief-2026-12-07.md': briefToMarkdown(brief),
    'report-STC.html': reportToHtml(report), 'report-STC.md': reportToMarkdown(report),
  };
}
async function main() {
  const result = await buildReplay();
  assertReplay(result);
  if (process.argv.includes('--write')) {
    const files = await renderReplay(result);
    assert.equal(digest(archiveNames()), DIGEST);
    fs.mkdirSync('out', { recursive: true });
    for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join('out', name), text);
  }
}
if (require.main === module) main().catch(err => { console.error(err); process.exitCode = 1; });
module.exports = { buildReplay, renderReplay, buildGroup, assertReplay, archiveNames, digest, discovery };
