'use strict';

const { noFlags } = require('../presentation');

// This optional utility checks number occurrence only. It cannot check attribution or meaning.

function collectNumbers(value, out = new Set()) {
  if (typeof value === 'number') {
    out.add(String(value));
    out.add(String(Math.round(value)));
    if (Number.isInteger(value)) out.add(value.toLocaleString('en-US'));
  } else if (typeof value === 'string') {
    for (const m of value.matchAll(/\d+(?:\.\d+)?/g)) out.add(m[0]);
  } else if (Array.isArray(value)) {
    value.forEach((v) => collectNumbers(v, out));
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((v) => collectNumbers(v, out));
  }
  return out;
}

function verifyNumbers(text, evidence) {
  const allowed = collectNumbers(evidence);
  const found = text.match(/\d[\d,]*(?:\.\d+)?%?/g) || [];
  const bad = found.filter((tok) => {
    const clean = tok.replace(/%$/, '').replace(/,/g, '');
    return !allowed.has(clean) && !allowed.has(tok.replace(/%$/, ''));
  });
  return { ok: bad.length === 0, invented: bad };
}

function mockNarrateBrief(brief) {
  const { screened, tokens, complete, holdersMissing, lowFlow, authorityUnknown } = brief.stats;
  if (!screened) return 'No pools in this scan.';
  return `Screened ${screened} pools across ${tokens} tokens. ${complete} ${complete === 1 ? 'pool has' : 'pools have'} all eight checks assessed. ` +
    `Coverage gaps by pool — holder data ${holdersMissing} · under 300 trades in 1h ${lowFlow} · unknown authority ${authorityUnknown}.`;
}

function mockNarrateReport(report) {
  const n = report.flags.length, { assessed } = report.coverage;
  if (!n) return noFlags(report);
  return `${n} ${n === 1 ? 'flag' : 'flags'} across ${assessed} assessed ${assessed === 1 ? 'check' : 'checks'}.`;
}

class LlmClient {
  constructor(config) {
    this.config = config;
  }

  async _openAiCompatible(system, userJson) {
    const res = await fetch(`${this.config.llmBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        ...(this.config.llmApiKey ? { authorization: `Bearer ${this.config.llmApiKey}` } : {}),
      },
      body: JSON.stringify({
        model: this.config.llmModel,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: userJson },
        ],
        temperature: 0.2,
      }),
    });
    if (!res.ok) throw new Error(`LLM HTTP ${res.status}`);
    const json = await res.json();
    return json.choices[0].message.content.trim();
  }

  // Returns { text, source: 'llm' | 'template', inventedNumbers?: [] }
  async narrate(kind, evidence, mockFn) {
    if (this.config.llmProvider !== 'openai-compatible') {
      return { text: mockFn(evidence), source: 'template' };
    }
    try {
      const text = await this._openAiCompatible(
        'You phrase structured risk evidence as short, plain prose. Use ONLY numbers that appear in the JSON you are given. Never invent, round differently, or add numbers.',
        JSON.stringify(evidence)
      );
      const check = verifyNumbers(text, evidence);
      if (!check.ok) {
        return { text: mockFn(evidence), source: 'template', inventedNumbers: check.invented };
      }
      return { text, source: 'llm' };
    } catch {
      return { text: mockFn(evidence), source: 'template' };
    }
  }

  async narrateBrief(brief) {
    return { text: mockNarrateBrief(brief), source: 'template' };
  }

  async narrateReport(report) {
    return { text: mockNarrateReport(report), source: 'template' };
  }
}

module.exports = { LlmClient, verifyNumbers, collectNumbers, mockNarrateBrief, mockNarrateReport };
