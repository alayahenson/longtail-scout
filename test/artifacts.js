'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
const {fixture,render,verify} = require('./render');
const {buildReplay,renderReplay,assertReplay,archiveNames,digest} = require('../scripts/replay');
const stems=['brief-2026-12-04','brief-2026-12-07','report-MCAT','report-STC'];
const outputs=stems.flatMap(s=>['html','md'].map(ext=>`out/${s}.${ext}`));
const images=['screenshots/brief.png','screenshots/report.png'];
const hash=data=>createHash('sha256').update(data).digest('hex');
const archive='65f0c0e31bb8ed0f2549b4a11df9158b71c338ce6f83cd514cadf04dc1265b00';
async function run() {
  assert.equal(digest(archiveNames()),archive);
  const demo=await fixture(), replay=await buildReplay();
  assertReplay(replay);
  const expected={...render(demo),...await renderReplay(replay)},disk={};
  assert.deepEqual(Object.keys(expected).map(n=>'out/'+n).sort(),outputs.slice().sort());
  const tracked=execFileSync('git',['ls-files','out','screenshots','snapshots'],{encoding:'utf8'}).trim().split('\n');
  assert.deepEqual(tracked,[...outputs,...images].sort());
  for(const [name,text] of Object.entries(expected)) {
    const bytes=fs.readFileSync('out/'+name);
    assert.ok(bytes.equals(Buffer.from(text)),`generation mismatch ${name}`);
    disk[name]=bytes.toString();
    assert.doesNotMatch(text,/scores of 60 or more|overflow:\s*hidden|text-overflow:\s*ellipsis/i);
    console.log(name,hash(bytes));
  }
  verify(demo,disk);verify(replay,disk);
  const hashes=images.map(file=>{
    const buf=fs.readFileSync(file);
    assert.equal(buf.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(buf.toString('ascii',12,16),'IHDR');
    assert.equal(buf.readUInt32BE(16),1440);
    assert.ok(buf.readUInt32BE(20)>0);
    console.log(file,1440,buf.readUInt32BE(20),hash(buf));
    return hash(buf);
  });
  assert.equal(digest(archiveNames()),archive);
  console.log('PASS ten tracked artifacts, byte equality for eight documents, evidence, archive digest and PNG headers');
  if(!process.argv.includes('--outputs-only')) docs(hashes);
}
function docs(hashes) {
  const readme=fs.readFileSync('README.md','utf8');
  const record=fs.readFileSync('SUBMISSION-READINESS.md','utf8');
  const links=[],embeds=[];
  for(const [,image,url] of readme.matchAll(/(!?)\[[^\]]*\]\(([^)]+)\)/g)) {
    if(image) embeds.push(url);
    if(/^https?:\/\//.test(url)) continue;
    const file=decodeURIComponent(url.split('#')[0]);
    if(!file) continue;
    const stat=fs.statSync(file);
    assert.ok(stat.isFile() && stat.size>0,file);
    if(!image && file.startsWith('out/')) links.push(file);
  }
  assert.deepEqual(links.sort(),outputs.slice().sort());
  assert.deepEqual(embeds.sort(),images.slice().sort());
  for(const phrase of ['## How CoinGecko API is used','## How Solana is used','Historical replay • 2026-12-07',
    'Offline fixture demo • Synthetic data','archive is local only','20 pools across 18 tokens','All 20 had incomplete coverage',
    'Holder data was unavailable for 20 pools','all 20 had under 300 trades','6 had unknown authority pairs',
    'DATA_MODE=mock LLM_PROVIDER=mock npm run test:replay']) assert.ok(readme.includes(phrase),phrase);
  assert.doesNotMatch(readme,/no Git metadata|built fresh during|a low score means no rule fired|worth a look|caution|high risk|likely trap|guaranteed|guarantees (?:accuracy|factual|correct)|(?:LLM|guard) guarantees/i);
  for(const phrase of [...hashes,'npm test','npm run test:replay','npm run replay','npm run brief','npm run report',
    'npm run screenshots','npm run test:visual','npm run test:artifacts','36/36','Live endpoint behavior','NOT RUN','Human inspection']) assert.ok(record.includes(phrase),phrase);
  console.log('PASS README local links, scope, coverage claims and recorded PNG hashes');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
