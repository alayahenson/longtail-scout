'use strict';

// Per-token due-diligence report generator: Markdown + static HTML.
// Structure mirrors the brief: facts table (all from CoinGecko data), then
// every triggered rule with its full evidence trail, then the narrative.

const { modeCopy, money, price, coverageLine, scoreText, noFlags } = require('./presentation');
const { ATTRIBUTION_MD, ATTRIBUTION_HTML } = require('./brief');

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function reportToMarkdown(r) {
  const { banner, line } = modeCopy(r);
  const lines = [banner, line, ''];
  lines.push(`# Due diligence — ${r.name} (${r.symbol})`);
  lines.push('');
  lines.push(`**Risk score: ${scoreText(r)} — ${r.verdict} · ${coverageLine(r.coverage)}**`);
  lines.push('');
  lines.push(r.narrative || '');
  lines.push('');
  lines.push('| Fact | Value |');
  lines.push('|---|---|');
  lines.push(`| Token | \`${r.tokenAddress}\` |`);
  lines.push(`| Pool | ${r.poolName} on ${r.dex} (\`${r.poolAddress}\`) |`);
  lines.push(`| Pool created | ${r.createdAt ?? 'Unknown'} |`);
  lines.push(`| Price | ${price(r.priceUsd)} |`);
  lines.push(`| Liquidity (pool reserve) | ${money(r.reserveUsd)} |`);
  lines.push(`| 24h volume | ${money(r.volumeUsdH24)} |`);
  lines.push('');
  lines.push('## Rule evidence');
  if (!r.flags.length) lines.push(noFlags(r));
  for (const f of r.flags) {
    lines.push(`- **${f.rule}** (+${f.points} pts): ${f.summary}`);
    lines.push(`  - metric: \`${f.evidence.metric}\` = \`${f.evidence.value}\``);
    lines.push(`  - threshold: ${f.evidence.threshold}`);
    lines.push(`  - source: \`${f.evidence.source}\``);
    lines.push(`  - snapshot: \`${f.evidence.snapshotId}\``);
  }
  lines.push('');
  lines.push('---');
  lines.push(ATTRIBUTION_MD);
  lines.push('Not financial advice. Scores are a transparent rules check over CoinGecko data, not a guarantee of safety.');
  return lines.join('\n');
}

function reportToHtml(r) {
  const { banner, line } = modeCopy(r);
  const flags = r.flags.length
    ? r.flags.map((f) => `<li><strong>${esc(f.rule)}</strong> (+${f.points}): ${esc(f.summary)}<br><code>${esc(f.evidence.metric)} = ${esc(f.evidence.value)}</code> (threshold: ${esc(f.evidence.threshold)}; source: ${esc(f.evidence.source)}; snapshot: ${esc(f.evidence.snapshotId)})</li>`).join('\n')
    : `<li>${noFlags(r)}</li>`;
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Due diligence — ${esc(r.symbol)}</title>
<style>body{font:16px/1.55 system-ui,sans-serif;max-width:1000px;margin:2.5rem auto;padding:0 1.25rem;color:#18314b;background:#f3f6fa}h1,h2{line-height:1.2;color:#102a43}h1{margin:0 0 1rem}p{margin:1rem 0}table{border-collapse:separate;border-spacing:0;background:#fff;border:1px solid #d9e2ec;border-radius:12px;overflow:hidden;box-shadow:0 8px 24px #102a4310}td{border-bottom:1px solid #e5ebf2;padding:.7rem .8rem;vertical-align:top}tr:last-child td{border-bottom:0}td:first-child{font-weight:600;color:#102a43}tr:nth-child(even) td{background:#f8fafc}ul{padding-left:1.35rem}li{margin:.85rem 0}li,td,p{overflow-wrap:anywhere}code{overflow-wrap:anywhere;background:#eef2f7;padding:.1rem .25rem;border-radius:4px}footer{margin-top:2rem;padding-top:1rem;border-top:1px solid #d9e2ec;color:#64748b;font-size:.9rem}strong{color:#0f766e}</style></head>
<body><p>${esc(banner)}<br>${esc(line)}</p><h1>Due diligence — ${esc(r.name)} (${esc(r.symbol)})</h1>
<p><strong>Risk score: ${scoreText(r)} — ${esc(r.verdict)} · ${coverageLine(r.coverage)}</strong></p>
<p>${esc(r.narrative || '')}</p>
<table>
<tr><td>Token</td><td><code>${esc(r.tokenAddress)}</code></td></tr>
<tr><td>Pool</td><td>${esc(r.poolName)} on ${esc(r.dex)}</td></tr>
<tr><td>Pool created</td><td>${esc(r.createdAt ?? 'Unknown')}</td></tr>
<tr><td>Price</td><td>${price(r.priceUsd)}</td></tr>
<tr><td>Liquidity</td><td>${money(r.reserveUsd)}</td></tr>
<tr><td>24h volume</td><td>${money(r.volumeUsdH24)}</td></tr>
</table>
<h2>Rule evidence</h2><ul>
${flags}
</ul>
<footer>${ATTRIBUTION_HTML}. Not financial advice.</footer>
</body></html>`;
}

module.exports = { reportToMarkdown, reportToHtml };
