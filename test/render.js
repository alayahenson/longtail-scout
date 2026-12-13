'use strict';
const assert = require('node:assert/strict');
const {makeContext,makeBrief,makeReport} = require('../src/cli');
const {buildBrief,briefToHtml,briefToMarkdown} = require('../src/brief');
const {reportToHtml,reportToMarkdown} = require('../src/report');
const {modeCopy,reasonText,coverageLine,scoreText,statusLabels,ruleLabels} = require('../src/presentation');
const {esc,code,md} = require('../src/page');
const {scoreToken} = require('../src/rules/engine');
const banned = /cleanest|worth a look|worth a second look|no major rule|no rule fired|killed|likely trap|classic wash|healthy|worst offender|worst of the day|undefined|NaN\b|\$null/i;
async function fixture() {
  const ctx = makeContext();
  assert.equal(ctx.client.mode,'fixture');
  const brief = await makeBrief(ctx);
  return {brief,report:await makeReport(ctx,brief.scored[0].tokenAddress)};
}
function render({brief,report}) {
  return {[`brief-${brief.date}.html`]:briefToHtml(brief),[`brief-${brief.date}.md`]:briefToMarkdown(brief),
    [`report-${report.symbol}.html`]:reportToHtml(report),[`report-${report.symbol}.md`]:reportToMarkdown(report)};
}
function contains(text,...items) { for(const item of items) assert.ok(text.includes(item),`missing ${item}`); }
function verify({brief,report},files) {
  for(const [kind,run,stem,rows] of [['brief',brief.run,`brief-${brief.date}`,brief.scored],['report',report,`report-${report.symbol}`,[report]]]) {
    const html = files[stem+'.html'], markdown = files[stem+'.md'];
    const {banner,line} = modeCopy(run,kind);
    const title = {fixture:'Fixture demo',replay:'Historical replay',live:'API scan'}[run.mode];
    contains(html,`<title>${title}`,`<body><main><div class="mode ${run.mode}"><strong>${banner}`,`<time datetime="${run.asOf}">${run.asOf}</time>`,'href="https://www.coingecko.com"');
    assert.ok(markdown.startsWith(`> **${banner}\n`.trimEnd()+'**\n>\n> '+line+'\n\n# '));
    contains(markdown,'[CoinGecko](https://www.coingecko.com)');
    for(const mode of ['fixture','live','replay']) if(mode!==run.mode) assert.ok(!(html+markdown).includes(modeCopy({...run,mode}).banner));
    assert.doesNotMatch(html+markdown,banned);
    assert.doesNotMatch(html,/<details[^>]*\sopen|<(script|link|img|iframe)\b|url\(|overflow:hidden|nowrap|max-width:1000px/);
    let depth=0;
    for(const part of html.split('<body>')[1].split(/(<\/?details\b[^>]*>)/)) {
      if(part.startsWith('<details')) depth++;
      else if(part==='</details>') depth--;
      else if(!depth) assert.doesNotMatch(part,/\/onchain\/|\/simple\/|snapshot:|fixture:|live:/);
    }
    assert.equal(depth,0);
    const chunks = kind==='brief'?html.split('<details class="pool" data-pool="').slice(1):[html];
    const sections = kind==='brief'?markdown.split('\n### ').slice(1):[markdown];
    assert.equal(chunks.length,rows.length); assert.equal(sections.length,rows.length);
    if(kind==='brief') {
      const s=brief.stats;
      contains(html,`All checks assessed: ${s.complete} · Partial: ${s.partial} · None assessed: ${s.unassessed}`);
      assert.equal(html.split('class="key"').length,2);
      assert.match(html,/<h2>Pool review<\/h2>.*?<h2>Observed points<\/h2>/s);
    } else assert.match(html,/<h2>Pool facts<\/h2>.*?<h2>Checks<\/h2>.*?<h2>Rule inputs<\/h2>/s);
    const marks={flagged:'+',clear:'↓',unknown:'?',insufficient:'—'};
    const symbol=c=>`<span class="mark ${c.status}" aria-hidden="true">${marks[c.status]}</span>`;
    rows.forEach((r,i)=>{
      const h=chunks[i], m=sections[i];
      contains(h,`class="chip ${r.coverage.complete?'complete':'incomplete'}"`);
      if(kind==='brief') {
        assert.ok(h.startsWith(esc(r.poolAddress)+'"'));
        const label=r.checks.map(c=>`${ruleLabels[c.rule]}: ${statusLabels[c.status]}`).join(', ');
        contains(h.split('</summary>')[0],`role="img" aria-label="${esc(label)}">${r.checks.map(symbol).join('')}</span>`);
      }
      contains(h,esc(r.tokenAddress),esc(r.poolAddress),esc(r.verdict),coverageLine(r.coverage),scoreText(r));
      contains(m,code(r.tokenAddress),code(r.poolAddress),coverageLine(r.coverage),scoreText(r));
      const items=h.split('<div class="check" ').slice(1), entries=m.split('\n#### ').slice(1);
      assert.equal(items.length,8); assert.equal(entries.length,9);
      assert.equal(h.split('class="trace"').length,9); assert.equal(h.split('class="sources"').length,2);
      r.checks.forEach((c,j)=>{
        const e=c.evidence, state=statusLabels[c.status]+(c.points?` +${c.points}`:'');
        contains(items[j],`class="result">${symbol(c)} ${state}</span>`,`data-rule="${c.rule}" data-status="${c.status}"`,ruleLabels[c.rule],state,`rule: ${c.rule}`,`${e.metric}: ${esc(e.value)}`,esc(e.threshold),`source: ${esc(e.source)}`,`snapshot: ${esc(e.snapshotId)}`,e.fetchedAt);
        contains(entries[j],ruleLabels[c.rule],state,code(c.rule),`${md(e.metric)}: ${code(e.value)}`,code(e.threshold),`source: ${code(e.source)}`,`snapshot: ${code(e.snapshotId)}`,e.fetchedAt);
        if(c.reason) {contains(items[j],reasonText(c.reason,r.facts),c.reason);contains(entries[j],reasonText(c.reason,r.facts),code(c.reason));}
      });
      for(const s of Object.values(r.sources)) {contains(h.split('class="sources"')[1],esc(s.snapshotId),esc(s.source));contains(entries[8],code(s.snapshotId),code(s.source));}
    });
    if(kind==='report') {
      assert.equal(html.includes('class="panel gaps"'),!report.coverage.complete);
      const text=html.replace(/<[^>]*>/g,' ');
      for(const label of ['Pair','DEX','Created UTC','Age at pool fetch','USD price','Reserve','24h volume','Mint','Freeze','Largest holder','Top 10 share','Buys','Sells','Total','Buyers','Sellers','Reported unique_traders','Eligible ratio','Minimum 300 trades','1h price change']) {contains(text,label);contains(markdown,label);}
      if(report.symbol==='STC') {
        contains(text,'Mint  Unknown','Freeze  Unknown','Largest holder  Unknown','Top 10 share  Unknown','2 trades in 1h · minimum 300','Sells  0','Eligible ratio  Not assessed','1h price change  0%','pump-fun','Unverified definition','base token fallback');
        assert.doesNotMatch(text,/Eligible ratio\s+0%/);
      }
    }
  }
}
async function run() {
  const data=await fixture(), {brief,report}=data;
  for(const mode of ['fixture','replay','live']) {
    const sample=structuredClone(data);
    sample.brief.run.mode=sample.report.mode=mode;
    for(const r of sample.brief.scored) r.mode=mode;
    verify(sample,render(sample));
  }
  for(const text of [reportToHtml(report),reportToMarkdown(report)]) contains(text,'34%','78%','412','388','800','32 distinct','4%','+68.4%','raydium','Fixture distinct','Reported active','0.000412','$3,200','$184,000','168 min');
  const part={data:{},meta:report.sources.pool};
  const none={...report,...scoreToken({token:part,holders:part,pool:part,now:report.asOf}),priceUsd:null,reserveUsd:null,volumeUsdH24:null,createdAt:null,narrative:'No checks could be assessed.'};
  const brew={...brief.scored.at(-1),narrative:'No flags among assessed checks. Other checks remain unresolved.'};
  for(const r of [none,brew]) verify({brief,report:r},render({brief,report:r}));
  assert.doesNotMatch(reportToHtml(none).split('<body>')[1],/\$0|>0%|0\/100/);
  const bad='a|`x```<b>"\'&', changed=structuredClone(report);
  changed.name=changed.symbol=changed.checks[0].evidence.source=bad;
  const collision={...changed,poolAddress:report.poolAddress.slice(0,6)+'DIFFERENT'+report.poolAddress.slice(-4)};
  const pair=buildBrief([changed,collision],'pair',brief.run);
  for(const s of [reportToHtml(changed),briefToHtml(pair)]) {contains(s,'&lt;b&gt;&quot;&#39;&amp;');assert.ok(!s.includes('<b>'));}
  for(const s of [reportToMarkdown(changed),briefToMarkdown(pair)]) contains(s,'a\\|\\`x','```` '+bad+' ````');
  const summary=briefToHtml(pair).split('<summary>').slice(1).map(x=>x.split('</summary>')[0]).join('');
  contains(summary,report.poolAddress,collision.poolAddress);
  const empty=buildBrief([],'No pools in this scan.',brief.run);
  assert.doesNotMatch(briefToHtml(empty),/data-pool=|class="key"|class="positions"/);
  contains(briefToHtml(empty),'No pools in this scan.');
  contains(reportToHtml(none),'Not assessed — no usable checks','0/8');
  console.log('PASS HTML and Markdown modes, checks, facts, escaping, collisions, missing observations');
}
module.exports={verify,fixture,render};
if(require.main===module) run().catch(e=>{console.error(e);process.exitCode=1;});
