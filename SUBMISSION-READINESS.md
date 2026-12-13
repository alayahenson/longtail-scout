# LongTail Scout offline verification

2026-12-14, Beijing time. Visual sign-off remains open. The previous broad HTML and screenshot sign-offs are withdrawn. Their evidence covered generation, string presence and PNG dimensions. The measurements below apply to the regenerated files.

## Local checks

Node v24.22.1 with `DATA_MODE=mock LLM_PROVIDER=mock npm_config_offline=true TZ=UTC`. The primary browser logged “Hatch WebGL domain policy is required for browser startup”. The successful runs used `CHROME_BIN=$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome`, Chrome/159.0.8154.6, a temporary profile and blocked HTTP(S).

| Date | Command and scope | Result | Evidence and limits |
|---|---|---|---|
| 2026-12-14 | `npm test` | VERIFIED · exit 0 | Normalization, scoring boundaries, copy, read-only Actions, fixture builders, escaping, mode and evidence tests. The fixture brief has 48 checks and MCAT has eight. Live mode uses constructed metadata only. |
| 2026-12-14 | `DATA_MODE=mock LLM_PROVIDER=mock npm run test:replay` | VERIFIED · exit 0 | Two matching builds, group validation, 160 brief checks, eight report checks and unchanged 128-file digest. Raw files remain local. |
| 2026-12-14 | `npm run brief`, `npm run report -- "$MCAT"`, `npm run replay` | VERIFIED · exit 0 each | The README fixture address and December 7 archive produced eight documents. |
| 2026-12-14 | `node test/visual.js --generated`, `npm run test:visual` | VERIFIED · exit 0 each | 36/36 geometry cases on each run. Four actual views and two stress views at 360, 768 and 1440px, closed and expanded. No page HTTP(S) requests. Broken wrapping produced 16178px scroll width in a 306px box. The restored layout passed. |
| 2026-12-14 | `npm run screenshots` | VERIFIED · exit 0 | Both fixture pages captured closed at DPR 1 after the geometry checks. Full content, banner top 24px and time bottom 78.75px. Hero bottoms 277.52px and 316.70px. First summary at 598.39px and first facts at 394.70px. |
| 2026-12-14 | `node test/visual.js --disk --preview` | VERIFIED · exit 0 | Six historical images outside Git at 360 and 1440px, covering the closed brief, closed report and first open STC trace. |
| 2026-12-14 | `npm run test:artifacts -- --outputs-only`, `sha256sum` | VERIFIED · exit 0 | Eight byte comparisons against fresh generation, per-row evidence, both PNG headers and ten tracked paths. |
| 2026-12-14 | `npm run test:artifacts` | VERIFIED · exit 0 | All local README links resolved, including eight documents and two embedded PNGs. Both screenshot hashes matched this record. External links were excluded. |
| 2026-12-14 | `git diff --check` | VERIFIED · exit 0 | No reported whitespace errors. |

The December 7 archive SHA-256 is `65f0c0e31bb8ed0f2549b4a11df9158b71c338ce6f83cd514cadf04dc1265b00`. Of 20 pools across 18 tokens, 14 had 5/8 checks assessed and six had 3/8. All lacked holder data and had fewer than 300 trades in one hour. Six had unknown authority pairs. Only liquidity and age triggered. All 20 results were inconclusive. The STC report used the second discovery and the price fallback.

## Capture evidence

| File | Dimensions | PNG SHA-256 |
|---|---|---|
| `screenshots/brief.png` | 1440×1355 | `bb9d5b265b7e63704b52596b32aee6e009df9d67ca0b8fbdee91becdf1b8af4d` |
| `screenshots/report.png` | 1440×1953 | `f2c0f4dab7883254a56e2d470e2f98d4cc5094bd42e1e9d4bcbfa50b9cb2748b` |

**2026-12-14 · VERIFIED by pixel sampling and browser geometry.** The full-size fixture PNGs have 180px gutters on both sides and 34px of canvas at the bottom. Both contain amber `#fff1c7` at the banner and dark pixels on both lines. The historical PNGs contain blue `#e3efff`. Their desktop gutters measure 180px each. At 360px, a single footer pixel gives overall gutters of 11px and 12px, within the 1px tolerance. All eight PNGs have clear outer edges at native size and fit width up to 720px. DOM checks located the exact banner and timestamp above the heading, including `2026-12-04T06:00:00Z` on fixtures. Geometry and pixel sampling cannot establish readability.

### Human inspection

The image viewer omitted both regenerated fixture PNGs. Visual inspection of the A–D captures remains open at fit width and 100%, including the historical previews. Automated measurements are in `EXECUTION-NOTES.md`.

| Date | View and inspection point | Status |
|---|---|---|
| 2026-12-14 | Both fixture banners and timestamps in full, gutters, chrome, folded endpoints, title, chips, footer, letter edges, overlaps and blank tail | UNREVIEWED |
| 2026-12-14 | Brief with six pools and tokens, one complete, bands 2/2/1/1, distinct IDs, DEX and toggles, MCAT 100 with 8/8, BREW 0 with 5/8 inconclusive | UNREVIEWED |
| 2026-12-14 | MoonCat on raydium, 100/100 with 8/8, two active authorities, 34% and 78%, 800 trades, 300 minimum, 32 distinct, 4%, signed change, six flags, two below trigger, folded sources and attribution | UNREVIEWED |
| 2026-12-14 | Historical brief at both widths with blue banner, 20 pools and 18 tokens, holder and flow gaps of 20, six unknown authority pairs and distinct STC and SLURPER pools | UNREVIEWED |
| 2026-12-14 | Historical report at both widths with 25/100 and 3/8, two trades, minimum 300 and readable wrapped source in the open trace | UNREVIEWED |

## Repository and external scope

2026-12-14 · VERIFIED locally. `git rev-parse --is-inside-work-tree` returned true, `git rev-parse --is-shallow-repository` returned false and `git remote` returned no names. `git log --reverse` shows import `272e652`, layout checkpoint `b656de0` and audit `6b8161a`. Local Git history starts with a project import dated 2026-12-14. It does not establish when development began.

`git check-ignore -v` matched `.gitignore:11:snapshots/` for the second December 7 discovery. `git ls-files snapshots/` returned no paths. `git ls-files out screenshots` listed eight documents and two PNGs. Local tracking establishes no public availability.

2026-12-14 · NOT RUN. Live endpoint behavior, API field contracts, real-world calibration, public URL, timeline eligibility, deployment, video and submission remain unverified. This pass made no live calls, accessed no `.env` file and repeated no credential scan. The archive digest supports local reproducibility only.
