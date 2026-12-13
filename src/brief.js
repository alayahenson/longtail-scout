'use strict';

// Daily brief generator: Markdown + static HTML.
const { bands } = require('./rules/engine');
const { modeCopy, ruleLabels, noFlags, coverageLine, money, scoreText } = require('./presentation');

const ATTRIBUTION_MD = 'Data: CoinGecko Onchain API (https://www.coingecko.com)';
const ATTRIBUTION_HTML = 'Data provided by <a href="https://www.coingecko.com">CoinGecko</a> Onchain API';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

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

function whyText(s) {
  return s.flags.slice(0, 2).map(f => ruleLabels[f.rule]).join('; ') || noFlags(s);
}

function briefToMarkdown(brief) {
  const { banner, line } = modeCopy(brief.run, 'brief');
  const lines = [banner, line, ''];
  lines.push(`# LongTail Scout — Daily Brief ${brief.date}`);
  lines.push('');
  lines.push(brief.narrative);
  lines.push('');
  lines.push('| Token | Score | Verdict | Liquidity | Why |');
  lines.push('|---|---|---|---|---|');
  for (const s of brief.scored) {
    lines.push(`| ${s.symbol} | ${scoreText(s)} | ${s.verdict} · ${coverageLine(s.coverage)} | ${money(s.reserveUsd)} | ${whyText(s)} |`);
  }
  lines.push('');
  lines.push('## Flag evidence for scores of 60 or more');
  for (const s of brief.scored.filter((x) => x.score >= 60)) {
    lines.push('');
    lines.push(`### ${s.symbol} — ${scoreText(s)} (${s.verdict} · ${coverageLine(s.coverage)})`);
    for (const f of s.flags) {
      lines.push(`- **${f.rule}** (+${f.points}): ${f.summary} Evidence: \`${f.evidence.metric} = ${f.evidence.value}\` (threshold: ${f.evidence.threshold}; source: ${f.evidence.source}; snapshot: ${f.evidence.snapshotId})`);
    }
  }
  lines.push('');
  lines.push('---');
  lines.push(ATTRIBUTION_MD);
  return lines.join('\n');
}

function briefToHtml(brief) {
  const { banner, line } = modeCopy(brief.run, 'brief');
  const rows = brief.scored.map((s) => {
    return `<tr><td>${esc(s.symbol)}</td><td><strong>${scoreText(s)}</strong></td><td>${esc(s.verdict)} · ${coverageLine(s.coverage)}</td><td>${money(s.reserveUsd)}</td><td>${esc(whyText(s))}</td></tr>`;
  }).join('\n');
  const evidence = brief.scored.filter((s) => s.score >= 60).map((s) => {
    const flags = s.flags.map((f) => `<li><strong>${esc(f.rule)}</strong> (+${f.points}): ${esc(f.summary)}<br><code>${esc(f.evidence.metric)} = ${esc(f.evidence.value)}</code> (threshold: ${esc(f.evidence.threshold)}; source: ${esc(f.evidence.source)}; snapshot: ${esc(f.evidence.snapshotId)})</li>`).join('\n');
    return `<section><h2>${esc(s.symbol)} — ${scoreText(s)} (${esc(s.verdict)} · ${coverageLine(s.coverage)})</h2><ul>${flags}</ul></section>`;
  }).join('\n');
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>LongTail Scout — Daily Brief ${brief.date}</title>
<style>body{font:16px/1.55 system-ui,sans-serif;max-width:1000px;margin:2.5rem auto;padding:0 1.25rem;color:#18314b;background:#f3f6fa}h1,h2{line-height:1.2;color:#102a43}h1{margin:0 0 1rem}p{margin:1rem 0}table{border-collapse:separate;border-spacing:0;width:100%;background:#fff;border:1px solid #d9e2ec;border-radius:12px;overflow:hidden;box-shadow:0 8px 24px #102a4310}td,th{border-bottom:1px solid #e5ebf2;padding:.7rem .8rem;text-align:left;vertical-align:top}th{background:#102a43;color:#fff;font-size:.9rem}tr:last-child td{border-bottom:0}tr:nth-child(even) td{background:#f8fafc}section{margin-top:1.5rem;padding:1rem 1.25rem;background:#fff;border:1px solid #d9e2ec;border-radius:12px}section li{margin:.85rem 0}ul{padding-left:1.35rem}li,td,p{overflow-wrap:anywhere}code{overflow-wrap:anywhere;background:#eef2f7;padding:.1rem .25rem;border-radius:4px}footer{margin-top:2rem;padding-top:1rem;border-top:1px solid #d9e2ec;color:#64748b;font-size:.9rem}strong{color:#0f766e}</style></head>
<body><p>${esc(banner)}<br>${esc(line)}</p><h1>LongTail Scout — Daily Brief ${brief.date}</h1>
<p>${esc(brief.narrative)}</p>
<table><tr><th>Token</th><th>Score</th><th>Verdict</th><th>Liquidity</th><th>Why</th></tr>
${rows}
</table>
<h2>Flag evidence for scores of 60 or more</h2>
${evidence}
<footer>${ATTRIBUTION_HTML}. Each listed flag includes its metric, threshold, endpoint, and snapshot id.</footer>
</body></html>`;
}

module.exports = { buildBrief, briefToMarkdown, briefToHtml, ATTRIBUTION_MD, ATTRIBUTION_HTML };
