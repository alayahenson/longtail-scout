'use strict';

const http = require('http');
const { buildActionGetResponse, buildActionPostResponse, buildActionsJson } = require('./blink');

// Minimal HTTP surface:
//   GET  /actions.json                       Blink ruleset
//   GET  /api/actions/risk-card?token=ADDR   Solana Actions metadata (risk card)
//   POST /api/actions/risk-card?token=ADDR   message-only response (read-only)
//   GET  /brief                              latest daily brief (HTML)
//   GET  /report?token=ADDR                  due-diligence report (HTML)
//   GET  /health
function createServer({ scout, llm, config, briefHtml, reportHtmlFor }) {
  const actionHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, Content-Encoding, Accept-Encoding',
    'X-Action-Version': '2.4',
    'X-Blockchain-Ids': 'solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp',
  };

  return http.createServer(async (req, res) => {
    const url = new URL(req.url, config.publicBaseUrl);
    const send = (status, body, type = 'application/json', extra = {}) => {
      res.writeHead(status, { 'content-type': type, ...extra });
      res.end(typeof body === 'string' ? body : JSON.stringify(body));
    };
    try {
      if (req.method === 'OPTIONS') return send(200, '', 'text/plain', actionHeaders);
      if (url.pathname === '/health') return send(200, { ok: true });
      if (url.pathname === '/actions.json') return send(200, buildActionsJson(), 'application/json', actionHeaders);
      if (url.pathname === '/api/actions/risk-card') {
        const token = url.searchParams.get('token');
        if (!token) return send(400, { error: 'missing ?token=' }, 'application/json', actionHeaders);
        const scored = await scout.scoreTokenAddress(token);
        if (req.method === 'POST') return send(200, buildActionPostResponse(scored), 'application/json', actionHeaders);
        return send(200, buildActionGetResponse(scored, config.publicBaseUrl), 'application/json', actionHeaders);
      }
      if (url.pathname === '/brief') return send(200, await briefHtml(), 'text/html');
      if (url.pathname === '/report') {
        const token = url.searchParams.get('token');
        if (!token) return send(400, 'missing ?token=', 'text/plain');
        return send(200, await reportHtmlFor(token), 'text/html');
      }
      return send(404, { error: 'not found' });
    } catch (err) {
      return send(500, { error: String(err.message || err) });
    }
  });
}

module.exports = { createServer };
