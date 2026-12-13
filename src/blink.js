'use strict';

// ---------------------------------------------------------------------------
// Read-only Solana risk card as a Solana Actions (Blink) endpoint.
//
// This Blink is informational only: it renders the Scout's risk scorecard
// for a token address. It NEVER builds, returns, or asks anyone to sign a
// transaction — the POST handler answers with a plain message, and no
// `transaction` field exists anywhere in its payloads. No wallet connection,
// no signing, no funds move. That is deliberate: the track brief counts
// "Actions or Blinks" as Solana integration, and a research agent has no
// business asking for signatures.
// ---------------------------------------------------------------------------

function buildRiskCard(scored) {
  return {
    token: scored.symbol,
    tokenAddress: scored.tokenAddress,
    score: scored.score,
    verdict: scored.verdict,
    liquidityUsd: scored.reserveUsd,
    topFlags: scored.flags.slice(0, 3).map((f) => ({
      rule: f.rule,
      points: f.points,
      summary: f.summary,
      evidence: f.evidence,
    })),
    attribution: 'Data: CoinGecko Onchain API',
  };
}

// Solana Actions GET response for the risk-card endpoint.
function buildActionGetResponse(scored, baseUrl) {
  const card = buildRiskCard(scored);
  const flagText = card.topFlags.length
    ? card.topFlags.map((f) => `• ${f.rule.replace(/_/g, ' ')} (+${f.points}): ${f.summary}`).join('\n')
    : 'No risk rule fired on the current data.';
  return {
    type: 'action',
    icon: `${baseUrl}/icon.png`,
    title: `LongTail Scout — ${card.token} risk card`,
    label: 'View risk card',
    description:
      `Risk score: ${card.score}/100 — ${card.verdict}\n` +
      `Liquidity: $${card.liquidityUsd.toLocaleString('en-US')}\n${flagText}\n` +
      `Read-only research card. No transaction, no signing. ${card.attribution}.`,
    links: {
      actions: [
        { label: `Risk: ${card.score}/100`, href: `${baseUrl}/api/actions/risk-card?token=${card.tokenAddress}` },
      ],
    },
  };
}

// POST answers with a message only — by design there is no transaction.
function buildActionPostResponse(scored) {
  const card = buildRiskCard(scored);
  return {
    message:
      `${card.token} risk card: ${card.score}/100 (${card.verdict}). ` +
      `This is a read-only research card from LongTail Scout — no transaction was created and nothing needs signing.`,
  };
}

// actions.json ruleset mapping the Blink URL onto the API path.
function buildActionsJson() {
  return {
    rules: [
      { pathPattern: '/blink/risk-card', apiPath: '/api/actions/risk-card' },
      { pathPattern: '/blink/risk-card/**', apiPath: '/api/actions/risk-card' },
    ],
  };
}

module.exports = { buildRiskCard, buildActionGetResponse, buildActionPostResponse, buildActionsJson };
