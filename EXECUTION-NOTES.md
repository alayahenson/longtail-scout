# FIX-PLAN.md execution — Rounds 1 and 2

Offline test environment `DATA_MODE=mock LLM_PROVIDER=mock npm_config_offline=true TZ=UTC`.

## Baseline

`node --version` v24.22.1. `test -x /opt/meta-chromium/chrome` succeeded. `git status --short` empty. `git ls-files out screenshots` showed eight documents and two PNGs. `git ls-files snapshots/` empty. `find snapshots -maxdepth 1 -type f -name '*.json' | wc -l` returned 139.

`npm test` exited 0 on the original selfcheck suite. MCAT 100 and BREW 0, legacy verdicts and stats.

## Round 1, step 1

Extracted pure normalizers, updated both adapters and marked synthetic fixture counts. `node test/normalize.js` exited 0. Invalid inputs, observed zeros, fallback metadata, authority states, holder ranks, unverified API counts and MCAT 34%/78% with 32 distinct passed. Integrated tests deferred to step 2 as planned.

## Round 1, step 2

`node test/normalize.js && node test/rules.js && npm test` exited 0. Eight rules, threshold equality, unknown coverage, wash eligibility, evidence, fallback, numeric guard and read-only Actions passed. Fixture results (score, assessed of eight, flags) were MCAT (100 capped from 110, 8, 6), NDAWG (77, 6, 6), PRKT (54, 7, 4), WSHK (32, 6, 3), QFI (5, 5, 1), BREW (0, 5, 0). Legacy stats still present pending step 3.

## Round 2, step 3

`node test/copy.js && npm test` exited 0. All three mode strings, discovery and pool provenance, fallback source, empty and partial results, no-flag copy, nullable money and Actions passed. Provider stub calls stayed at zero. Fixture bands [2,2,1,1], complete 1, partial 5, unassessed 0, missing holders 0, low flow 3, unknown authority 5. Applied the same wording and null handling in the existing report renderers to keep score displays consistent. No layout changes.

## Round 2, step 4

`npm run test:replay && npm test && git diff --check` exited 0. `git status --short --untracked-files=all` showed source, fixture, test, script, package and notes changes only. The two in-memory builds matched. Swapped and incomplete groups were rejected. The 128-file SHA-256 before and after was `65f0c0e31bb8ed0f2549b4a11df9158b71c338ce6f83cd514cadf04dc1265b00`.

The census passed for 20 pools and 18 tokens including four STC and three SLURPER rows. Fourteen pools had 5/8 checks assessed and six had 3/8. All 20 lacked holder measurements and had insufficient flow. All were inconclusive with liquidity and age flags only. Eighteen scored 25, one scored 17 and one scored 10. The separate STC report scored 25 with 3/8 checks assessed and used the fallback price fetched at 2026-12-07T00:25:23.088Z.

No blocked steps. Replay testing covered structured results only. No output regeneration, visual work, live calls, helper execution, `.env` access, dependency changes or commits.
