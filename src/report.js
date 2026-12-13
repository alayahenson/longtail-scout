'use strict';
const { ruleLabels, authorityLabels, reasonText, money, price, age, signed, pct, ratio, scoreText, coverageLine } = require('./presentation');
const { esc, md, code, caption, tone, page, markdown, heading, checks, checksMd } = require('./page');

function reportData(r) {
  const f = r.facts, t = f.txnsH1 || {};
  const groups = new Map();
  for (const c of r.coverage.unassessed) {
    if (!groups.has(c.reason)) groups.set(c.reason,[]);
    groups.get(c.reason).push(ruleLabels[c.rule]);
  }
  const gaps = Array.from(groups,([reason,labels])=>`${labels.join(', ')} — ${reasonText(reason,f)}`);
  const facts = {'Token address':r.tokenAddress,'Pool address':r.poolAddress,Pair:r.poolName,DEX:r.dex,
    'Created UTC':r.createdAt && new Date(r.createdAt).toISOString(),'Age at pool fetch':age(f.ageMinutes),
    'USD price':price(r.priceUsd),Reserve:money(r.reserveUsd),'24h volume':money(r.volumeUsdH24)};
  const inputs = {
    Authorities:{Mint:authorityLabels[f.mintAuthority.state],Freeze:authorityLabels[f.freezeAuthority.state]},
    Ownership:{'Largest holder':pct(f.top1Pct),'Top 10 share':pct(f.top10Pct)},
    '1h activity':{Buys:t.buys,Sells:t.sells,Total:f.totalH1,Buyers:t.buyers,Sellers:t.sellers,
      'Reported unique_traders':`${t.uniqueTraders ?? 'Unknown'} · ${r.mode==='fixture'?'Fixture distinct':'Unverified definition'}`,
      'Eligible ratio':ratio(f.uniqueRatioH1),Eligibility:'Minimum 300 trades','1h price change':signed(f.priceChangeH1Pct)}
  };
  return {title:`${r.name} (${r.symbol})`,subtitle:`Pool report · ${r.poolName} · ${r.dex}`,gaps,facts,inputs};
}
function definitions(obj,classes='') {
  return `<dl class="${classes}">${Object.entries(obj).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v ?? 'Unknown')}</dd></div>`).join('')}</dl>`;
}
function reportToHtml(r) {
  const {title,subtitle,gaps,facts,inputs} = reportData(r);
  return page(r,'report',title,`<header class="hero grid panel"><div>${heading(title)}<p>${esc(subtitle)}</p><p>${esc(r.narrative)}</p></div><div><strong class="points ${tone(r)}">${scoreText(r)}</strong><div>${esc(r.verdict)}</div><span class="chip ${r.coverage.complete?'complete':'incomplete'}">${coverageLine(r.coverage)}</span></div><p>${caption}</p></header>
${gaps.length?`<section class="panel gaps"><h2>Coverage gaps</h2><ul>${gaps.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></section>`:''}
<section class="panel"><h2>Pool facts</h2>${definitions(facts,'grid facts')}</section>
<section class="panel"><h2>Checks</h2>${checks(r)}</section>
<section class="panel"><h2>Rule inputs</h2><div class="grid inputs">${Object.entries(inputs).map(([k,v])=>`<section><h3>${k}</h3>${definitions(v)}</section>`).join('')}</div></section>`);
}
const rows = obj => Object.entries(obj).map(([k,v])=>`- **${md(k)}** · ${k.endsWith('address')?code(v):md(v ?? 'Unknown')}`).join('\n');
function reportToMarkdown(r) {
  const {title,subtitle,gaps,facts,inputs} = reportData(r);
  return markdown(r,'report',title,[md(subtitle),`**${scoreText(r)}** · ${md(r.verdict)} · ${coverageLine(r.coverage)}`,md(r.narrative),caption,
    ...(gaps.length?['## Coverage gaps',gaps.map(g=>`- ${md(g)}`).join('\n')]:[]),'## Pool facts',rows(facts),'## Rule inputs',
    ...Object.entries(inputs).map(([k,v])=>`### ${k}\n\n${rows(v)}`),'## Checks',checksMd(r)].join('\n\n'));
}
module.exports = {reportToMarkdown,reportToHtml};
