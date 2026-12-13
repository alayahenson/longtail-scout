'use strict';
const { bands } = require('./rules/engine');
const { modeCopy, ruleLabels, statusLabels, noFlags, coverageLine, money, scoreText } = require('./presentation');
const { esc, md, code, caption, tone, page, markdown, heading, mark, checks, checksMd } = require('./page');

function buildBrief(scored, narrative, run) {
  modeCopy(run, 'brief');
  const stats = {
    screened: scored.length, tokens: new Set(scored.map(s => s.tokenAddress)).size,
    bands: bands.map(b => scored.filter(s => s.coverage.assessed && s.band === b).length),
    complete: scored.filter(s => s.coverage.complete).length,
    partial: scored.filter(s => s.coverage.assessed && !s.coverage.complete).length,
    unassessed: scored.filter(s => !s.coverage.assessed).length,
    holdersMissing: scored.filter(s => s.facts.top1Pct == null || s.facts.top10Pct == null).length,
    lowFlow: scored.filter(s => s.coverage.unassessed.some(c => c.reason === 'low_flow')).length,
    authorityUnknown: scored.filter(s => [s.facts.mintAuthority, s.facts.freezeAuthority].some(a => a.state === 'unknown')).length,
  };
  return { date: new Date(run.asOf).toISOString().slice(0, 10), asOf: run.asOf, run, stats, scored, narrative };
}
const labels = ['Pool','Points','Verdict / coverage','Observed signals','Checks'];
const totals = s => `All checks assessed: ${s.complete} · None assessed: ${s.unassessed}`;
function summaries(scored) {
  const ids = scored.map(({poolAddress:a})=>`${a.slice(0,6)}…${a.slice(-4)}`);
  return scored.map((r,i)=>{
    const id = ids.indexOf(ids[i])===ids.lastIndexOf(ids[i]) ? ids[i] : r.poolAddress;
    const signals = r.flags.slice(0,2).map(f=>ruleLabels[f.rule]);
    if (r.flags.length>2) signals.push(`+${r.flags.length-2} more`);
    return {r,id,why:signals.join(' · ') || noFlags(r)};
  });
}
const key = `<div class="key">${Object.entries(statusLabels).map(([status,label])=>`<span>${mark(status)} ${esc(label)}</span>`).join('')}</div>
<p class="muted positions">Mint · Freeze · Liquidity · Top 10 · Largest holder · Traders · Price · Age</p>`;
function pool({r,id,why}) {
  const description = r.checks.map(c=>`${ruleLabels[c.rule]}: ${statusLabels[c.status]}`).join(', ');
  const states = `<span class="strip" role="img" aria-label="${esc(description)}">${r.checks.map(c=>mark(c.status)).join('')}</span>`;
  const values = [`<strong>${esc(r.symbol)}</strong><small>${esc(r.dex)} · ${esc(id)}</small>`,
    `<strong class="points ${tone(r)}">${scoreText(r)}</strong><small>${money(r.reserveUsd)}</small>`,
    `<strong>${esc(r.verdict)}</strong><span class="chip ${r.coverage.complete?'complete':'incomplete'}">${coverageLine(r.coverage)}</span>${states}`,
    `<span>${esc(why)}</span>`, '<span class="show">Show checks</span><span class="hide">Hide checks</span>'];
  return `<details class="pool" data-pool="${esc(r.poolAddress)}"><summary>${values.map((v,i)=>`<span class="cell"><span class="label">${labels[i]}</span>${v}</span>`).join('')}</summary>
<div class="identity">Pool address<code>${esc(r.poolAddress)}</code>Token address<code>${esc(r.tokenAddress)}</code></div>${checks(r)}</details>`;
}
function briefToHtml({run,date,stats:s,scored,narrative}) {
  const title = `Daily brief · ${date}`;
  const strip = bands.map((b,i)=>`<div class="band">${b}<strong>${s.bands[i]}</strong><span class="bar"><i style="width:${s.screened?100*s.bands[i]/s.screened:0}%"></i></span></div>`).join('');
  const review = scored.length?`${key}<div class="columns">${labels.map(l=>`<span>${l}</span>`).join('')}</div>${summaries(scored).map(pool).join('\n')}`:'';
  return page(run,'brief',title,`<header class="panel hero">${heading(title)}<p>${esc(narrative || 'No pools in this scan.').replace(' Coverage gaps','</p><p>Coverage gaps')}</p></header>
<section class="panel"><h2>Pool review</h2><p class="muted caution">${caption}</p>${review}</section>
<section class="panel"><h2>Observed points</h2><div class="grid bands">${strip}</div><p>All checks assessed: ${s.complete} · Partial: ${s.partial} · None assessed: ${s.unassessed}</p></section>`);
}
function briefToMarkdown({run,date,stats:s,scored,narrative}) {
  const rows = summaries(scored);
  const parts = [md(narrative || 'No pools in this scan.'),'## Observed points',bands.map((b,i)=>`${b}: ${s.bands[i]}`).join(' · '),totals(s),caption,'## Pool review'];
  if (rows.length) parts.push([`| ${labels.join(' | ')} |`,'|---|---|---|---|---|',...rows.map(({r,id,why},i)=>
    `| ${md(r.symbol)} · ${md(r.dex)} · ${md(id)} | ${scoreText(r)} · ${money(r.reserveUsd)} | ${md(r.verdict)} · ${coverageLine(r.coverage)} | ${md(why)} | See ${i+1} |`)].join('\n'));
  rows.forEach(({r},i)=>parts.push(`### ${i+1}. ${md(r.symbol)} · ${scoreText(r)} · ${coverageLine(r.coverage)}`,`Pool address: ${code(r.poolAddress)}\n\nToken address: ${code(r.tokenAddress)}`,checksMd(r)));
  return markdown(run,'brief',`Daily brief · ${date}`,parts.join('\n\n'));
}
module.exports = {buildBrief,briefToHtml,briefToMarkdown};
