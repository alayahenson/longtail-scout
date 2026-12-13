# FIX-PLAN.md execution — Rounds 1–5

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

## Round 3, step 5

Resumed at b9a4795 with a clean tree, Node v24.22.1, 139 local JSON files and the installed Chromium. Baseline `npm test` exited 0. Used the approved step 5 specification for both formats. With the mock exports above, `npm test && npm run test:replay` exited 0 after the changes. Verified mode order, facts, status, escaping and per-pool evidence for 48 fixture and 160 historical brief checks plus eight per report. The digest matched step 4. The approved script definition stays unchanged, with the explicit environment command due in the README.

## Round 4, step 6

`node test/visual.js --generated` initially failed before CDP startup. `/opt/meta-chromium/chrome` logged “Hatch WebGL domain policy is required for browser startup”. Used the plan's installed fallback `export CHROME_BIN=$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome` for all successful runs. The first fallback run exposed a 15px scrollbar and nonzero layout boxes inside closed disclosures. The harness hides browser scrollbars and uses Chromium checkVisibility plus rectangles for hidden descendants. CSS clipping remains forbidden.

`node test/visual.js --generated && npm test && npm run test:replay` exited 0 on Chrome/159.0.8154.6. All 36 generated geometry cases passed. The deliberate 360px defect measured 16178px scroll vs 306px client on CODE.raw, and restoration passed. No page network attempts or generated file writes.

## Round 5, step 7

`npm test && npm run test:replay`, `npm run brief`, `npm run report -- "$MCAT"`, `npm run replay`, `npm run test:visual`, `npm run screenshots`, `node test/visual.js --disk --preview`, `npm run test:artifacts -- --outputs-only` and `sha256sum` on the ten paths all exited 0. MCAT used the address in FIX-PLAN.md. Disk checks repeated 36/36 and the control. Eight files matched regeneration byte for byte and the archive digest was unchanged. The PNGs were 1440×1203 and 1440×2046, both with 180px side gutters, banner y=24, timestamp bottom y=78.75 and 34px bottom background. The six historical previews are outside Git at `../longtail-review-ePSH0x/`.

Programmatic inspection used the installed Python image reader separately from the Node suite. At full size and fit width (up to 720px), all eight PNGs had background at the outer edges. Fixture banner pixels were #fff1c7 and historical #e3efff with text pixels in each sampled line. A strict symmetry probe on the 360px historical brief found a single pixel in the 12th column at the footer. All three 360px images measured 11/12px overall margins, within the 1px geometry tolerance. Desktop previews measured 180/180px. The image reader returned “model does not support images” for the fixture captures. Human inspection at both scales, including historical trace readability, is UNREVIEWED. Visual sign-off withheld.

## Round 5, step 8

At 2026-12-14T02:17:54+08:00 the work-tree and shallow probes returned true and false respectively. `git log --reverse` started at 272e652. `git remote` and `git ls-files snapshots/` returned no entries. `git check-ignore -v` matched `.gitignore:11:snapshots/`. `git ls-files out screenshots` listed ten paths. Corrected README and readiness scope, including the exact replay environment, incomplete census and visual review limits. `npm run test:artifacts && node test/visual.js --generated` exited 0. Local links, all document bytes, hashes and 36/36 generated geometry cases with control passed. The harness prefers the working installed fallback when CHROME_BIN is unset. No dependencies added, live access, publication or Git writes.

Final sequence at 2026-12-14T02:21:42+08:00 with the mock and fallback browser exports above. `npm test && npm run test:replay && npm run test:visual && npm run test:artifacts && git diff --check` exited 0. The browser repeated 36/36 and caught the intentional overflow. `git status --short` and `git diff --stat` showed the planned changes, including four new source/test files in status. `git ls-files snapshots/` was empty. Only the separate visual inspection remains unreviewed within the planned offline scope.

## DESIGN-REVIEW.md A–D · 2026-12-14 UTC+8

`git status --short` was clean at `b1030f5`. `node -v` returned v24.22.1 and `ls snapshots` found the local December 7 archive. Using `export DATA_MODE=mock LLM_PROVIDER=mock npm_config_offline=true TZ=UTC` and the harness’s isolated Chromium profile. Following the reviewed layout and palette with unchanged Markdown and scoring. Both geometry runs require 36/36 with overflow detection and restoration.

Before regeneration, `npm test && npm run test:replay && node test/visual.js --generated` exited 0. Render tests checked the eight marks and their accessible labels against each check, order of sections, coverage states, empty scan and collisions. Two identical replay builds passed provenance checks. Chrome 159.0.8154.6 passed 36/36, detected 16178px in 306px and rechecked clean after restoring wrapping.

`npm run brief`, `npm run report -- MCATx7kQ2pVn9sLdR4wZmH6tYbN3cF8aJ5eP1qS9`, `npm run replay`, `npm run test:visual`, `npm run screenshots` and `node test/visual.js --disk --preview` all exited 0. All three disk runs passed 36/36 with the same detected and restored control. Captures produced two fixture PNGs and six historical previews outside Git. The reader omitted image content on both fixture reads because this model lacks image support. Fit-width and 100% visual inspection of fixtures and historical views remain unreviewed.

An inline Node probe using the visual harness in memory initially ran from `test/` and missed `out/`. Rerunning from the repo root with `pages(false)` measured all four disk views at 360, 768 and 1440px with a 900px viewport. `test/visual.js` stayed unchanged.

- A. MCAT `++++++↓↓`, first STC `??+??—↓+`, third STC `↓↓+??—↓+`. The repeated STC and SLURPER rows had distinct displayed pool IDs. Complete/partial/none totals were 1/5/0 and 0/20/0.
- B. First desktop trace controls ended at y=677.58 on MCAT and 846.14 on STC. Both had nine facts and 12px below each input list. First mobile trace targets measured 44.30px on all pages. Opening the first trace produced no raw line overflow at any width.
- C. Both first closed summaries ended at y=868.17 on mobile. All 20 replay reserves occupied one line at 768px.
- D. Tab produced a 3px blue outline throughout. Headings measured 24px on phones and 28px elsewhere. `python3` with installed Pillow sampled eight captures. Fixture and replay banners retained amber and blue respectively. Bottom canvas measured 33–38px.

Final offline run after regeneration and the readiness update, all exit 0

- `npm test` passed all suites including render assertions.
- `DATA_MODE=mock LLM_PROVIDER=mock npm run test:replay` passed both builds, census and provenance.
- `npm run test:visual` passed 36/36 with overflow detected at 16178px in 306px and clean restoration.
- `npm run test:artifacts` verified all ten tracked artifacts, eight byte matches, archive digest, local links and both recorded PNG hashes.
- `git diff --check` reported no whitespace issues.
