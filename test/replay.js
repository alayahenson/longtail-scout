'use strict';
const assert = require('node:assert/strict');
const { buildReplay, buildGroup, assertReplay, archiveNames, digest, discovery } = require('../scripts/replay');
const expected = '65f0c0e31bb8ed0f2549b4a11df9158b71c338ce6f83cd514cadf04dc1265b00';

async function run() {
  const names = archiveNames();
  assert.equal(digest(names), expected);
  const first = discovery(names[0]), second = discovery(names[121]);
  assert.deepEqual(first.data.map(p => p.poolAddress), second.data.map(p => p.poolAddress));
  assert.throws(() => buildGroup(names.slice(7, 13), first.data[0]), /Expected one/);
  assert.throws(() => buildGroup(names.slice(1, 6), first.data[0]), /six snapshot members/);
  const replay = await buildReplay();
  assertReplay(replay);
  require('./render').verify(replay, await require('../scripts/replay').renderReplay(replay));
  assert.deepEqual(await buildReplay(), replay);
  const repeated = replay.brief.scored.filter(r => r.symbol === 'SLURPER');
  assert.equal(new Set(repeated.map(r => r.tokenAddress)).size, 1);
  for (const field of ['tokenInfo','holders','pool','baseToken','price']) {
    assert.equal(new Set(repeated.map(r => r.sources[field].fetchedAt)).size, 3);
  }
  for (const row of replay.brief.scored) {
    const i = first.data.findIndex(p => p.poolAddress === row.poolAddress);
    const group = names.slice(1 + 6*i, 7 + 6*i);
    assert.equal(row.tokenAddress, first.data[i].tokenAddress);
    for (const [key, meta] of Object.entries(row.sources)) {
      const filename = meta.fetchedAt.replace(/[:.]/g, '-') + meta.source.replaceAll('/', '_') + '.json';
      assert.equal(meta.snapshotId, `live:${meta.source}@${meta.fetchedAt}`);
      if (key === 'discovery') assert.equal(filename, names[0]);
      else if (key === 'price') assert.equal(filename, group[5]);
      else if (key === 'baseToken') assert.equal(filename, group[3]);
      else assert.ok(group.slice(0, 3).includes(filename));
    }
  }
  assert.equal(digest(archiveNames()), expected);
  console.log('PASS two identical in-memory builds, census, group validation and provenance, archive SHA-256', expected);
}
run().catch(err => { console.error(err); process.exitCode = 1; });
