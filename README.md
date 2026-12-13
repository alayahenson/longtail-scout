# LongTail Scout — Solana pool screening

LongTail Scout shows which of eight screening rules triggered, which stayed below threshold and which lacked enough evidence. Open a pool in the brief to see every check, its inputs, the threshold and the source response. Separate pools retain their own observations even when they share a symbol.

## Historical replay • 2026-12-07

- [Daily brief in Markdown](out/brief-2026-12-07.md) · [Daily brief in HTML](out/brief-2026-12-07.html)
- [STC report in Markdown](out/report-STC.md) · [STC report in HTML](out/report-STC.html)

The saved CoinGecko responses cover **20 pools across 18 tokens**. All 20 had incomplete coverage. Holder data was unavailable for 20 pools, all 20 had under 300 trades in one hour, and 6 had unknown authority pairs. Liquidity and age triggered on every row. Fourteen pools had 5/8 checks assessed and six had 3/8. Every result was inconclusive, including STC at 25/100 with 3/8 assessed. The report uses a later pool fetch than the brief.

The raw archive is local only. Git ignores `snapshots/`, so a fresh clone supports reading the historical documents but cannot independently replay their inputs. These observations describe the December 7 window only.

## Offline fixture demo • Synthetic data

- Offline fixture demo • Synthetic data — [December 4 brief in Markdown](out/brief-2026-12-04.md) · [HTML](out/brief-2026-12-04.html)
- Offline fixture demo • Synthetic data — [MCAT report in Markdown](out/report-MCAT.md) · [HTML](out/report-MCAT.html)

**Offline fixture demo • Synthetic data** — Daily brief

![Six synthetic pools in the December 4 brief with points and assessed checks](screenshots/brief.png)

**Offline fixture demo • Synthetic data** — Pool report

![MoonCat fixture report with all eight checks assessed and six flagged](screenshots/report.png)

## Run offline

Use Node.js 18 or later. There are no npm dependencies. The demo reads synthetic tokens, addresses, figures and distinct counts from `fixtures/`. The process reads environment variables directly. No credentials are needed.

```bash
export DATA_MODE=mock LLM_PROVIDER=mock npm_config_offline=true TZ=UTC
npm test
npm run brief
npm run report -- MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9
npm run blink-card -- MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9
```

`npm test` runs offline without a browser or snapshots. The brief and report commands write HTML and Markdown to `out/`. A report uses the first matching base token in discovery, falling back to the first pool returned by the token-pools lookup. It requires pool data. Mock mode can report only fixture tokens. `npm start` serves `/brief`, `/report?token=…` and the Actions routes.

For the browser tests, set `CHROME_BIN` to an installed Chromium executable. This checkout used the following path. The disk test reads the four saved HTML documents without the archive. The capture command repeats the tests and replaces both fixture PNGs.

```bash
export CHROME_BIN="$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome"
npm run test:visual
npm run screenshots
```

The following commands require the ignored local archive. Keep the mock exports above. The first checks the census and provenance in memory, the second regenerates four historical documents, and the third compares all eight documents with fresh generation and checks the documentation and screenshot hashes.

```bash
DATA_MODE=mock LLM_PROVIDER=mock npm run test:replay
npm run replay
npm run test:artifacts
```

## How CoinGecko API is used

The externally configured `DATA_MODE=live` adapter uses a separate connector helper. The offline replay uses the same normalization code on saved [CoinGecko](https://www.coingecko.com) Onchain API responses. Live endpoints and credentials were outside the offline verification scope.

| GET endpoint | Purpose |
|---|---|
| `/onchain/pools/megafilter` | Discover Solana pools created within the configured 0–24 hour window. |
| `/onchain/networks/{network}/tokens/{address}/pools` | Find a report pool if discovery has no match. |
| `/onchain/networks/{network}/tokens/{address}/info` | Read authority metadata and GT score. |
| `/onchain/networks/{network}/tokens/{address}` | Read base attributes including supply, market cap and fallback price. |
| `/onchain/networks/{network}/tokens/{address}/top_holders` | Read ranked ownership shares. |
| `/onchain/networks/{network}/pools/{pool_address}` | Read reserve, activity, price changes, volume and creation time. |
| `/simple/token_price/{network}` | Look up USD price. A successful response without a usable quote triggers the base token fallback. If both lack a price, it stays unknown. |

## How Solana is used

CoinGecko supplies observations for network `solana`. The scout makes no direct RPC calls. The read-only Solana Actions card exposes `GET /actions.json` for routing and `GET /api/actions/risk-card?token=…` for metadata. POST returns a message only. The app creates no transactions, requests no signatures and moves no funds.

## Reading points and coverage

These uncalibrated heuristics take the first matching tier in each row. Flagged and below-trigger checks count as assessed. Unknown or insufficient inputs add no points. The sum caps at 100 without rescaling for missing checks.

| Check | Trigger and points |
|---|---|
| Mint authority | Reported active +25 |
| Freeze authority | Reported active +20 |
| Thin liquidity | USD reserve <5,000 +20, <25,000 +12, <75,000 +5 |
| Top 10 share | >60% +20, >45% +12, >35% +5 |
| Largest holder | >25% +10 |
| Trader concentration | At least 300 trades in 1h and eligible distinct/trades ratio <0.08 +15, <0.15 +7 |
| 1h price rise | >300% +10, >150% +5 |
| New pool | Age at pool fetch <60 minutes +5 |

For authorities, explicit `yes` means active and `no` means reported absent. Nulls and unsupported responses remain unknown. The fixture adapter recognizes its specific active authority addresses. Largest share requires valid rank 1 and the top ten require ranks 1 through 10. Invalid holder data supplies neither measure.

Only fixture distinct counts from 1 through the total trade count qualify for ratio scoring. The API field `unique_traders` has an unverified definition. Buyers and sellers can overlap and are never added to estimate distinct wallets. This heuristic establishes no intent.

With complete coverage, 0–29 means **Few observed signals**, 30–59 **Elevated signals**, 60–79 **High signal score**, and 80–100 **Very high signal score**. Partial results below 30 read **Incomplete coverage — inconclusive**. Higher partial scores append **— incomplete coverage**. With zero assessed checks the display shows **—** and **Not assessed — no usable checks**, outside the band counts. Zero points with assessed checks means no assessed threshold triggered. A low positive score includes at least one flag.

`validateFlag()` checks required structure only. Public summaries use deterministic templates. The isolated `verifyNumbers()` utility checks number occurrence, including substrings in addresses and dates. It cannot validate attribution, meaning or factual support.

## Project layout

```text
src/coingecko/       fixture and live adapters, pure normalize.js
src/rules/           scoring, coverage and structural validation
src/scout.js         pool discovery and evidence assembly
src/presentation.js  shared wording and number formats
src/page.js          page layout and evidence helpers
src/brief.js         daily brief in Markdown and HTML
src/report.js        pool report in Markdown and HTML
src/llm/             templates and isolated number guard
src/blink.js         read-only card
src/cli.js           builders and commands
src/server.js        HTTP routes
scripts/replay.js    offline archive validation and replay
fixtures/            synthetic data
snapshots/           ignored local responses
test/                normalize, rules, copy, selfcheck, render, replay, visual, artifacts
out/                 generated documents
screenshots/         fixture captures
```

Local Git history starts with a project import dated 2026-12-14. It does not establish when development began. See [the verification record](SUBMISSION-READINESS.md) for test scope and open questions.

No score guarantees safety. Not financial advice.
