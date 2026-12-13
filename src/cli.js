'use strict';

const fs = require('fs');
const path = require('path');
const { loadConfig } = require('./config');
const { createCoinGeckoClient } = require('./coingecko/client');
const { Scout } = require('./scout');
const { LlmClient } = require('./llm/client');
const { buildBrief, briefToMarkdown, briefToHtml } = require('./brief');
const { reportToMarkdown, reportToHtml } = require('./report');
const { buildActionGetResponse, buildRiskCard } = require('./blink');
const { createServer } = require('./server');

const OUT_DIR = path.join(__dirname, '..', 'out');

function makeContext() {
  const config = loadConfig();
  const client = createCoinGeckoClient(config);
  return { config, scout: new Scout(client), llm: new LlmClient(config), client };
}

async function makeBrief(ctx) {
  const { scored, discovery } = await ctx.scout.scanWithMeta();
  const run = { mode: ctx.client.mode, network: ctx.client.network, asOf: discovery.fetchedAt, discovery };
  const draft = buildBrief(scored, '', run);
  const narrative = await ctx.llm.narrateBrief(draft);
  return buildBrief(scored, narrative.text, run);
}

async function makeReport(ctx, address) {
  const scored = await ctx.scout.scoreTokenAddress(address);
  const narrative = await ctx.llm.narrateReport(scored);
  return { ...scored, narrative: narrative.text };
}

async function main() {
  const [cmd, arg] = process.argv.slice(2);
  const ctx = makeContext();
  fs.mkdirSync(OUT_DIR, { recursive: true });

  if (cmd === 'brief') {
    const brief = await makeBrief(ctx);
    fs.writeFileSync(path.join(OUT_DIR, `brief-${brief.date}.md`), briefToMarkdown(brief));
    fs.writeFileSync(path.join(OUT_DIR, `brief-${brief.date}.html`), briefToHtml(brief));
    console.log(briefToMarkdown(brief));
  } else if (cmd === 'report') {
    if (!arg) throw new Error('usage: node src/cli.js report <tokenAddress>');
    const report = await makeReport(ctx, arg);
    fs.writeFileSync(path.join(OUT_DIR, `report-${report.symbol}.md`), reportToMarkdown(report));
    fs.writeFileSync(path.join(OUT_DIR, `report-${report.symbol}.html`), reportToHtml(report));
    console.log(reportToMarkdown(report));
  } else if (cmd === 'blink-card') {
    if (!arg) throw new Error('usage: node src/cli.js blink-card <tokenAddress>');
    const scored = await ctx.scout.scoreTokenAddress(arg);
    console.log(JSON.stringify({ card: buildRiskCard(scored), action: buildActionGetResponse(scored, ctx.config.publicBaseUrl) }, null, 2));
  } else if (cmd === 'serve') {
    const server = createServer({
      ...ctx,
      briefHtml: async () => briefToHtml(await makeBrief(ctx)),
      reportHtmlFor: async (token) => reportToHtml(await makeReport(ctx, token)),
    });
    server.listen(ctx.config.port, () => {
      console.log(`LongTail Scout serving on ${ctx.config.publicBaseUrl} (DATA_MODE=${ctx.config.dataMode})`);
    });
  } else {
    console.log('usage: node src/cli.js <brief|report <tokenAddress>|blink-card <tokenAddress>|serve>');
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { makeBrief, makeReport, makeContext };
