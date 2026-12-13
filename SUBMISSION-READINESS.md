# Submission Readiness — LongTail Scout

Audit scope: this checkout only. All runs used mock fixtures; no live CoinGecko request was made, no `.env` file was read or created, and no snapshots or `out/` files were deleted. The repository has no Git metadata in this checkout, so tracking/commit status and hackathon-window history cannot be independently verified.

Status meanings: **PASS** = already satisfied and checked; **FIXED** = changed and checked; **MISSING** = still needs attention.

## Checklist

1. **FIXED — Judge setup and one-command token report (bounded by available pool data).** `README.md:7-23` gives Node requirements, offline test/brief commands, and `npm run report -- <address>`. The CLI writes Markdown and HTML (`src/cli.js:44-50`). Token lookup now checks new-pool discovery and falls back to the token-pools endpoint (`src/scout.js:50-58`, `src/coingecko/live.js:187-191`); an offline regression test exercises that fallback with fixture data (`test/selfcheck.js:48-54`). In `mock` mode, only fixture tokens are reportable. In `live` mode, an address still needs CoinGecko pool data; arbitrary invalid/unindexed addresses cannot produce evidence. The new live endpoint path was not tested against the external API.
2. **PASS — Key scan and `.env.example`.** `.env.example:1-12` lists variable names and safe defaults; its LLM key value is empty. `.gitignore:1-4` excludes `.env` and `.env.*` while keeping `.env.example`. A repository scan (170 files, excluding `.env` contents) found **0** `CG-` key-prefix matches, **0** `sk-` key-prefix matches, **0** long-base58 strings of 64+ characters, and **0** private-key armor markers. A broad 64+-hex scan found 21 strings in snapshots; inspection confirmed all are decimal-only numeric strings (no hexadecimal letters), consistent with large numeric API data rather than key material. The only `.env*` path found by metadata listing was `.env.example`; no `.env` content was accessed.
3. **FIXED — CoinGecko endpoint purposes.** `README.md:25-39` names the megafilter, token pools, token info, token, top holders, pool, and simple token-price endpoints and explains each purpose. `src/coingecko/live.js` contains their adapter calls; live calls were not executed under the offline constraint.
4. **PASS — Solana usage described.** `README.md:41-44` explains the Solana network data and read-only Actions/Blink behavior, including that the app does not use RPC directly, request signatures, or return transactions.
5. **PASS — Hackathon-window statement present; proof unavailable here.** `README.md:5` states that the project was built fresh during the December 2026 hackathon window. The same line explicitly avoids treating Git history as proof because this checkout has no `.git` metadata. The captain should supply/verify the timeline evidence before submission.
6. **PASS — CoinGecko attribution.** Attribution is defined in `src/brief.js:8-9`, used in both HTML generators (`src/brief.js:74`, `src/report.js:67`), and present in the freshly generated HTML files. A content check confirmed `CoinGecko` in both `out/brief-2026-12-04.html` and `out/report-MCAT.html`.
7. **PASS — Mock-mode generation and HTML inspection.** Ran `DATA_MODE=mock LLM_PROVIDER=mock npm_config_offline=true npm run brief` and `DATA_MODE=mock LLM_PROVIDER=mock npm_config_offline=true npm run report -- MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9`. Both commands completed and regenerated `out/brief-2026-12-04.{md,html}` and `out/report-MCAT.{md,html}`. The HTML is complete and includes attribution; the brief and report include risk-evidence source/snapshot details. Generated market-data values come from the fixtures. Scores/counts are derived from those values and the documented rule constants; rule thresholds/points are code-defined, not market observations. The fixture as-of date is 2026-12-04, so these examples are not current market data.
8. **FIXED — Real screenshots embedded.** Chromium rendered the regenerated local HTML with background networking disabled and external host resolution blocked. `screenshots/brief.png` (1440×3000) and `screenshots/report.png` (1440×2200) are genuine captures, linked from `README.md:74-76`. No images were fabricated.
9. **FIXED — Public-repo ignore rules and snapshot trade-off made explicit.** `.gitignore:1-11` excludes env files and `node_modules/`; it continues to ignore `snapshots/` with a comment explaining the evidence/review trade-off and requiring the captain's decision. The 139 existing snapshot files were preserved. `out/` is not ignored so generated sample outputs remain available. With no Git repository present, actual ignore matching/status could not be verified through Git.
10. **FIXED — Stale claims, placeholders, and local links checked.** `README.md` no longer contains the `<this repo>` clone placeholder, claim that Git history proves the project timeline, or future-tense screenshot placeholder; it also avoids claiming the generated outputs are committed. All six local README links were checked and exist. External link destinations were not fetched because this audit made no external network requests.

## Files changed and why

- `README.md` — judge setup, endpoint purposes, Solana usage, fixture/live limitations, attribution, sample-output links, screenshots, and corrected unverifiable claims.
- `.env.example` — safe environment-variable names/defaults only; no credential values; explains that the app does not load `.env` automatically.
- `.gitignore` — covers `.env` variants and preserves the example; documents the unresolved snapshots policy.
- `src/scout.js`, `src/coingecko/live.js`, `src/coingecko/mock.js` — add token-specific pool lookup fallback for reports outside the recent-pool discovery list.
- `test/selfcheck.js` — regression coverage for the pool-lookup fallback using fixture data.
- `src/config.js` — remove a duplicate `network` property.
- `src/brief.js`, `src/report.js` — improve generated HTML styling; brief HTML now includes evidence for its highest-risk pools, matching its attribution/evidence claims.
- `out/brief-2026-12-04.md`, `out/brief-2026-12-04.html`, `out/report-MCAT.md`, `out/report-MCAT.html` — regenerated from fixtures in mock mode.
- `screenshots/brief.png`, `screenshots/report.png` — captured from the regenerated local HTML.
- `SUBMISSION-READINESS.md` — this audit report.

No package dependencies were added. Existing files under `snapshots/` and `out/` were not deleted.

## Remaining gaps for the captain

- Publish/confirm the public repository URL; this checkout has no Git metadata or remote from which to establish publication or commit history.
- Decide whether to keep excluding all `snapshots/` or publish a curated evidence subset. The current ignore policy is deliberately not silently changed.
- Verify the hackathon-window build claim with appropriate history/evidence before submitting.
- Provide hosting/deployment, a demo video, and the final submission links/form details.
- If live operation is required for judging, install/configure the external CoinGecko helper and credentials outside the repository, then verify the new token-pools lookup and live response shape in an authorized live environment. Live mode was not tested here.
- Use a valid, CoinGecko-indexed token address for a live report. The checked-in mock identifiers are fixture data, not live-chain claims.

## Test results

- **Before changes:** `DATA_MODE=mock LLM_PROVIDER=mock npm_config_offline=true npm test` — passed; printed `ALL CHECKS PASSED`.
- **After changes:** `DATA_MODE=mock LLM_PROVIDER=mock npm_config_offline=true npm test` — passed, including the token-pool fallback, evidence validation, number guard, generation, and read-only Blink checks; printed `ALL CHECKS PASSED`.
- **Generation:** mock-mode brief and report commands both completed; no external API calls were made.
