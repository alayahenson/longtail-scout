'use strict';

// ---------------------------------------------------------------------------
// LLM seam. The LLM's ONLY job is to turn structured evidence into readable
// prose. It never supplies a number:
//  - the mock provider (default, offline) formats text from the evidence
//    object itself, so every number in its output is copied from data;
//  - the openai-compatible provider is prompted with the evidence JSON and
//    its output is passed through verifyNumbers(): any number in the prose
//    that does not appear in the evidence is treated as a hallucination and
//    the text is discarded in favour of the deterministic mock phrasing.
// ---------------------------------------------------------------------------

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
  const worst = brief.scored[0];
  const lines = [];
  lines.push(
    `Screened ${brief.stats.screened} new Solana pools. ` +
    `${brief.stats.killed} scored 60 or higher and were killed, ${brief.stats.caution} need caution, ` +
    `${brief.stats.worthALook} look worth a second look.`
  );
  if (worst) {
    const topFlags = worst.flags.slice(0, 2).map((f) => f.summary).join(' ');
    lines.push(`Worst of the day: ${worst.symbol} at ${worst.score}/100 (${worst.verdict}). ${topFlags}`);
  }
  const pick = brief.scored.filter((s) => s.score < 30).pop();
  if (pick) lines.push(`Cleanest newcomer: ${pick.symbol} at ${pick.score}/100 — no major rule fired.`);
  return lines.join(' ');
}

function mockNarrateReport(report) {
  const flagText = report.flags.length
    ? report.flags.map((f) => f.summary).join(' ')
    : 'No risk rule fired on the current data.';
  return `${report.symbol} scores ${report.score}/100 (${report.verdict}). ${flagText}`;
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

  narrateBrief(brief) {
    return this.narrate('brief', brief, mockNarrateBrief);
  }

  narrateReport(report) {
    return this.narrate('report', report, mockNarrateReport);
  }
}

module.exports = { LlmClient, verifyNumbers, collectNumbers, mockNarrateBrief, mockNarrateReport };
