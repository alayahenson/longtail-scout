'use strict';
const { modeCopy, coverageLine, scoreText, price, money, noFlags } = require('./presentation');

// Read-only Solana Actions. No transaction or signing request.
function buildRiskCard(scored) {
  const { mode, asOf, coverage, score, verdict, tokenAddress, priceUsd, reserveUsd } = scored;
  const { banner, line } = modeCopy(scored);
  const topFlags = scored.flags.slice(0, 3).map(({ rule, points, summary, evidence }) => ({ rule, points, summary, evidence }));
  const signals = topFlags.length ? topFlags.map(f => `• ${f.summary} (+${f.points})`).join('\n') : noFlags(scored);
  const description = [banner, line, `${scoreText(scored)} — ${verdict} · ${coverageLine(coverage)}`,
    `Price: ${price(priceUsd)} · Liquidity: ${money(reserveUsd)}`, signals].join('\n');
  return { token: scored.symbol, tokenAddress, score, verdict, coverage, mode, asOf, priceUsd,
    liquidityUsd: reserveUsd, topFlags, description, attribution: 'Data: CoinGecko Onchain API' };
}

function buildActionGetResponse(scored, baseUrl) {
  const card = buildRiskCard(scored);
  return {
    type: 'action', icon: `${baseUrl}/icon.png`, title: `LongTail Scout — ${card.token} risk card`,
    label: 'View risk card', description: `${card.description}\nRead-only research card. No transaction, no signing. ${card.attribution}.`,
    links: { actions: [
      { label: 'View risk card', href: `${baseUrl}/api/actions/risk-card?token=${card.tokenAddress}` },
    ] },
  };
}

function buildActionPostResponse(scored) {
  const card = buildRiskCard(scored);
  return { message: `${card.token} risk card\n${card.description}\nRead-only research card. No transaction, no signing.` };
}

function buildActionsJson() {
  return {
    rules: [
      { pathPattern: '/blink/risk-card', apiPath: '/api/actions/risk-card' },
      { pathPattern: '/blink/risk-card/**', apiPath: '/api/actions/risk-card' },
    ],
  };
}
module.exports = { buildRiskCard, buildActionGetResponse, buildActionPostResponse, buildActionsJson };
