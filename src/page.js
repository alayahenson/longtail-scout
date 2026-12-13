'use strict';
const { modeCopy, ruleLabels, statusLabels, observed } = require('./presentation');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const md = s => String(s).replace(/[\r\n]+/g,' ').replace(/[\\`*[\]{}|~#!]|(?<!\w)_(?!\s)|_(?!\w)/g,'\\$&').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function code(s) {
  const ticks = '`'.repeat(1 + Math.max(0,...(String(s).match(/`+/g)||[]).map(x=>x.length)));
  return `${ticks} ${s} ${ticks}`;
}
const css = `
*{box-sizing:border-box;min-width:0}
body{margin:0;background:#f3f6fa;color:#14283f;font:16px/1.45 system-ui,sans-serif;font-variant-numeric:tabular-nums}
main{width:calc(100% - 48px);max-width:1080px;margin:24px auto 32px;display:grid;gap:16px;grid-template-columns:minmax(0,1fr)}
main,main *{overflow-wrap:anywhere;white-space:normal}
.mode{border-left:4px solid;padding:14px 18px;font-size:14px}
.mode strong{display:block;font-size:15px;letter-spacing:.05em}
.fixture,.gaps,.chip.incomplete,.mark.unknown{background:#fff1c7;color:#713d06}
.replay,.mid{background:#e3efff;color:#173e78}.live{background:#d8f5ed;color:#07594e}
.panel{background:white;border:1px solid #d7e1eb;padding:20px;border-radius:8px}
.panel.hero{background:transparent;color:#14283f;border:0;border-radius:0;padding:8px 0}
.eyebrow{font-size:14px;font-weight:700;color:#173e78}
h1,h2,h3,p,dl,dd{margin:0}h1{font-size:28px;line-height:1.15;margin:6px 0 10px}h2{font-size:20px;margin-bottom:12px}h3{font-size:16px;margin-bottom:8px}
p+p,footer div+div,.chip{margin-top:6px}.muted,dt,footer,.raw,.trace summary,a{color:#485e74}
footer,.pool,.facts,.inputs,.check,.sources,.muted,.columns,.label{font-size:14px}
.grid,.columns,.pool>summary,.measure{display:grid;gap:16px;grid-template-columns:repeat(2,minmax(0,1fr))}
.bands{grid-template-columns:repeat(4,minmax(0,1fr));margin-bottom:12px}
.band{background:transparent;padding:4px 0;border-radius:0}.band strong{float:right;font-size:18px}
.bar{display:block;height:5px;clear:both;background:#d7e1eb;border-radius:4px}.bar i{display:block;background:#485e74;height:100%;border-radius:4px}
.columns,.pool>summary{grid-template-columns:minmax(0,23fr) minmax(0,12fr) minmax(0,27fr) minmax(0,25fr) minmax(0,13fr);gap:12px}
.columns,.label,dt{color:#485e74;font-weight:600}.columns{padding-bottom:10px}.label,.hide,.pool[open] .show{display:none}
.pool[open] .hide,.cell>small{display:block}.cell>small{font-size:14px;margin-top:4px;color:#485e74}
.pool,.check,.sources{border-top:1px solid #d7e1eb}.pool>summary,.check,.sources{padding:14px 0}
summary{cursor:pointer;font-weight:600}.pool>summary{font-weight:400}.show,.hide,.sources summary{color:#173e78;font-weight:700}
summary:focus-visible,a:focus-visible{outline:3px solid #1965d1;outline-offset:2px}
.chip,.points{display:inline-block;padding:3px 8px;border-radius:6px;font-weight:700;font-size:14px}
.cell:first-child>strong{font-size:16px;line-height:1.3}
.caution,.positions{margin-bottom:8px}.key{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:14px}
.strip{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));width:min(100%,158px);gap:2px;margin-top:4px}
.mark{display:inline-block;text-align:center;font-size:14px;line-height:20px;font-weight:700;border-radius:2px}.key .mark,.result .mark{width:18px}
.mark.insufficient{color:#485e74;background:#f3f6fa;outline:1px dashed currentColor;outline-offset:-1px}
.high,.mark.flagged,[data-status=flagged] .result{color:#9f2442;background:#ffe6ec}.low,.chip.complete,.mark.clear{color:#334961;background:#e8eef5}
.hero.grid{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}.hero .points{font-size:24px;margin-bottom:6px}
.panel.gaps{background:#fff1c7}.gaps ul{padding-left:20px;margin:0}
.hero.grid>p{grid-column:1/-1;font-size:14px}.grid.facts{gap:8px 16px}
@media(min-width:1000px){.grid.facts{grid-template-columns:repeat(4,minmax(0,1fr))}.facts>div:nth-child(-n+2){grid-column:span 2}}
@media(min-width:761px){.inputs{gap:12px;align-items:start}.inputs section:last-child{grid-column:2;grid-row:1/3}}
.inputs section{padding:12px;background:#f3f6fa;border-radius:8px}.inputs dl>div{padding:4px 0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.measure{grid-template-columns:minmax(0,2fr) minmax(0,3fr) minmax(0,4fr) minmax(0,1.6fr);align-items:start}
.result{justify-self:start;font-weight:700;padding:2px 6px;border-radius:4px}.trace{margin-top:4px}.raw,code{display:block;font:13px/1.45 ui-monospace,monospace}.raw{background:#f3f6fa;padding:4px 8px}.trace summary,.sources summary{padding:8px 0}.identity{margin-bottom:14px}
@media(min-width:761px) and (max-width:999px){.columns,.pool>summary{grid-template-columns:minmax(0,22fr) minmax(0,18fr) minmax(0,27fr) minmax(0,17fr) minmax(0,16fr)}}
@media(max-width:760px){main{width:calc(100% - 24px)}.panel{padding:14px}h1{font-size:24px}.grid,.hero.grid,.measure{grid-template-columns:minmax(0,1fr);gap:10px}
.pool>summary{grid-template-columns:minmax(0,1fr);gap:6px;padding:10px 0}.trace summary,.sources summary{padding:12px 0}.bands{grid-template-columns:repeat(2,minmax(0,1fr))}.columns{display:none}.label{display:block}.cell{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:4px 8px}.cell>:not(.label){grid-column:2}.cell>small,.cell .chip{margin:0}.cell>*{justify-self:start}}
`;
const titles = {fixture:'Fixture demo',replay:'Historical replay',live:'API scan'};
const attribution = mode => mode === 'fixture' ? ' Onchain API schema · Synthetic examples in fixtures/.' : ' Onchain API · Snapshot IDs refer to local files excluded from this repository.';
const disclaimer = 'Uncalibrated screening rules. Coverage counts assessed checks. No score guarantees safety. Not financial advice.';
const caption = 'Points cap at 100. Missing checks add no points. A low score can reflect missing data.';
const tone = r => r.score >= 60 ? 'high' : r.score < 30 ? 'low' : 'mid';
function page(run, surface, title, content) {
  const {banner,line} = modeCopy(run,surface);
  const iso = esc(run.asOf);
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${titles[run.mode]} · ${esc(title)}</title><style>${css}</style></head>
<body><main><div class="mode ${run.mode}"><strong>${banner}</strong><span aria-label="${esc(line)}">${esc(line).replace(iso,`<time datetime="${iso}">${iso}</time>`)}</span></div>
${content}
<footer><div><a href="https://www.coingecko.com">CoinGecko</a>${attribution(run.mode)}</div><div>${disclaimer}</div></footer></main></body></html>\n`;
}
function markdown(run,surface,title,content) {
  const {banner,line} = modeCopy(run,surface);
  return `> **${banner}**\n>\n> ${line}\n\n# ${md(title)}\n\nLongTail Scout · Solana\n\n${content}\n\n---\n\n[CoinGecko](https://www.coingecko.com)${attribution(run.mode)}\n\n${disclaimer}\n`;
}
const heading = title => `<div class="eyebrow">LongTail Scout · Solana</div><h1>${esc(title)}</h1>`;
function metadata(m) { return [['source',m.source],['snapshot',m.snapshotId],['fetched UTC',m.fetchedAt]]; }
function trace(r,c) {
  const e = c.evidence;
  const fields = [['rule',c.rule],[e.metric,e.value ?? 'null'],['threshold',e.threshold]];
  if (c.reason) fields.push(['reason',c.reason]);
  if (c.rule==='wash_trading_signal' && !c.reason) fields.push(['distinct / trades',`${e.uniqueTraders} / ${e.totalH1}`]);
  if (c.rule==='pool_age_infancy') fields.push(['created UTC',r.createdAt ?? 'Unknown']);
  return fields.concat(metadata(e));
}
function sources(r) {
  return Object.entries(r.sources).map(([key,m])=>[key+(key==='price' && m.source===r.sources.baseToken.source ? ' (base token fallback)' : ''),metadata(m)]);
}
const raw = fields => fields.map(([k,v])=>`<code class="raw">${esc(k)}: ${esc(v)}</code>`).join('');
const fieldsMd = fields => fields.map(([k,v])=>`- ${md(k)}: ${code(v)}`).join('\n');
const marks = {flagged:'+',clear:'↓',unknown:'?',insufficient:'—'};
const mark = status => `<span class="mark ${esc(status)}" aria-hidden="true">${marks[status]}</span>`;
const result = c => statusLabels[c.status]+(c.points ? ` +${c.points}` : '');
function checks(r) {
  return r.checks.map(c=>`<div class="check" data-rule="${esc(c.rule)}" data-status="${esc(c.status)}"><div class="measure"><strong>${esc(ruleLabels[c.rule])}</strong><span>${esc(observed(r,c))}</span><span class="muted">${esc(c.evidence.threshold)}</span><span class="result">${mark(c.status)} ${result(c)}</span></div><details class="trace"><summary>Source &amp; threshold</summary>${raw(trace(r,c))}</details></div>`).join('\n') +
    `<details class="sources"><summary>All sources</summary>${sources(r).map(([k,f])=>`<strong>${esc(k)}</strong>${raw(f)}`).join('')}</details>`;
}
function checksMd(r) {
  return r.checks.map(c=>`#### ${md(ruleLabels[c.rule])} · ${result(c)}\n\n${md(observed(r,c))}\n\n${fieldsMd(trace(r,c))}`).join('\n\n') +
    '\n\n#### All sources\n\n'+sources(r).map(([k,f])=>`**${md(k)}**\n\n${fieldsMd(f)}`).join('\n\n');
}
module.exports = {esc,md,code,caption,tone,page,markdown,heading,mark,checks,checksMd};
