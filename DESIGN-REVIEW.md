# LongTail Scout design review

**Verdict — I would hold the design for one more pass.** The evidence is credible enough to demonstrate. The presentation still reads as a generic analytics template. A judge sees a date, a navy panel and four point bands before seeing how well any pool was assessed. The README opens with a much stronger idea. It promises to distinguish a triggered check, a check below threshold and a check the data cannot support (`README.md:1–12`).

**Highest-return change — give each pool a visible row of eight check results immediately below its assessed fraction.** Keep the exact verdict and the native disclosure. On December 7 every summary says “Thin liquidity · New pool”. The first two STC pools have unknown authorities. The third has two assessed authorities below trigger. That difference is the product demo, and it should be visible before a click.

## Review basis

Reviewed `ec8ef28` against `frontend-design` and `better-ui`, using `FIX-PLAN.md:111–148,166–171` and `EXECUTION-NOTES.md:31–51` as the Rounds 3–5 baseline. The rounded panels, typography and page order largely follow that brief. The changes below deliberately revise those presentation choices. All measurements describe the existing pages.

- **Verified offline** with `DATA_MODE=mock LLM_PROVIDER=mock npm_config_offline=true TZ=UTC`. `node test/visual.js --disk` passed 36/36 in Chrome 159.0.8154.6 and caught the deliberate overflow (16,178px in 306px). `node test/artifacts.js` verified all eight generated documents against disk, the archive digest, local links and recorded image hashes.
- **Measured** closed pages using the harness’s isolated browser, 900px viewport height, DPR 1 and `getBoundingClientRect()`. Coordinates below are rounded CSS pixels from the page top. Fresh in-memory fixture captures matched `screenshots/brief.png` (1440×1203) and `screenshots/report.png` (1440×2046) byte for byte. At 360px on all four pages, Tab focused the first disclosure with a 3px blue outline. Enter and Space each opened and closed it.
- **Not verified** by eye. The image reader omitted both images. Fit-width and 100% visual sign-off remain open as recorded in `SUBMISSION-READINESS.md:32–42`. Physical touch devices, assistive technology, other browser engines, live data and the proposed changes were not tested. Judge impact is a design judgment.

## Checklist

| Principle | Verdict | Evidence and judgment |
|---|---|---|
| Distinctive identity | Weak | The five-column pool comparison and eight traceable decisions are specific to Scout. The most prominent shapes are a dark title card and four equal counters, familiar from unrelated dashboards. |
| Palette | Mixed | Mode colors have a clear purpose. Rose flags and slate low scores avoid green safety cues. Amber also means fixture, coverage gap, full coverage and midrange score. |
| Typography | Mixed | System UI, tabular numbers and 13px monospace for raw evidence suit offline analysis. The 32px date heading dominates. Symbols, secondary values, labels and most results share 14px. |
| Layout and surfaces | Mixed | The centered 1080px column and aligned rows help comparison. Uniform 14px panel corners, 20px insets and nested 8px tiles give supporting material the same weight as the work area. Dividers already organize the rows well. |
| Hierarchy | Weak | The brief leads with point distribution. The report makes a judge scroll past addresses and every input before seeing one rule decision. |
| Density | Mixed | Closed traces keep long IDs out of the way. Two short definition lists stretch to the height of a nine-item list. At tablet width even ordinary dollar amounts break across lines. |
| Trust and copy | Strong | Mode and UTC come first. Separate pool IDs survive repeated symbols. Partial scores remain inconclusive where required, unknowns differ from zeros, and the cap, thresholds, sources and limitations are explicit. Preserve the uppercase warning as a deliberate exception. The README discloses the local-only archive and later STC fetch. |
| Mobile behavior | Mixed | Wrapping, visible labels and native disclosures work at 360px. Neither brief shows a complete first pool within 900px. The report hero has only about 7px of headroom under the test limit. |
| Interaction and polish | Strong baseline | Native controls, visible focus, no hover-only facts or motion. Trace controls measure about 26px high. Increase the touch area. No custom icons, content images, overlays or elevated surfaces require additional treatment. |

## Defects in order of judge impact

### 1. The strongest graphic tells the least useful part of the replay

`src/brief.js:8–16,20–28,39–45` computes partial coverage but prints only complete and unassessed totals. `out/brief-2026-12-07.html:37–39` shows 20 in the lowest band, three empty bands and two zero coverage totals. The full 5px bar represents **20 pools in a point range**. All 20 are incomplete. Only the row fractions distinguish the 14 at 5/8 from the six at 3/8. Compare the STC summaries and checks at lines 39–65. The fixture also hides four of MCAT’s six flags behind “+4 more” (`out/brief-2026-12-04.html:39–47`).

**Change** the brief order to overview, pool review, point distribution. Move the existing caution about missing checks above the rows. Expose all eight states in the verdict cell and add the partial count to the distribution. Keep the two named signals and the existing no-flag sentence.

### 2. The report delays the proof behind mostly empty space

`src/report.js:13–22,28–34` renders facts, inputs, then checks. `src/page.js:38` gives the 2/2/9 input groups equal columns and stretches them. On MCAT at 1440px the two short groups each have **230px** between the bottom of their `dl` and their section edge, versus 12px for activity. The first check begins at y=1190 and its source control at y=1233. At 360px they begin at y=1798 and y=1932. See `out/report-MCAT.html:37–48`. STC adds a necessary gap notice and pushes the first check to y=1358 on desktop (`out/report-STC.html:37–41`).

**Change** the order to hero, conditional gaps, compact facts, checks, inputs. Stack authorities and ownership alongside activity. Keep the first facts group above the fold for capture (`test/visual.js:222–225`).

### 3. Passing the width tests still leaves the first action off screen

`src/page.js:24–31,41` and `src/brief.js:31–36` put five labeled fields in sequence on phones. At 360px the distribution takes 265px. Both first rows start at y=724. The coverage chips end at y=924. “Show checks” starts at y=985 for MCAT and y=965 for STC. The 20-pool closed replay is 6,529px tall. At 768px the five-column grid resumes with just 76px for points and reserve. **16 of 20** replay reserves occupy two lines, including `$3,587.5471` (`out/brief-2026-12-07.html:39`). `overflow-wrap:anywhere` saves the geometry while splitting the number.

**Change** the tablet track widths and phone spacing. Keep every digit, all five labels and the existing wrap fallback. Give the final action a clear, consistent position.

### 4. The same warning treatment marks opposite coverage states

`src/page.js:14–23,34–37,47,61` shares `#fff1c7` on the background and `#713d06` on the text across `.fixture,.gaps,.chip,.mid`. MCAT’s 8/8 and BREW’s 5/8 have identical emphasis (`out/brief-2026-12-04.html:39,84`). The same 14px bold rounded boxes compete with the verdict. The tracked brand line and navy slab give the date more presence than the pool names.

**Change** the coverage styling by completeness, reduce the hero’s visual weight and make symbols the first scanning anchor. Keep the mode palette, timestamp and all score text intact.

## Bounded implementation plan

Limit the next pass to HTML generation in `src/page.js`, `src/brief.js`, `src/report.js`, associated render assertions and normal artifact regeneration. Keep Markdown, scoring, data, `src/presentation.js` wording and `test/visual.js` unchanged. Use the existing system and monospace families. No new dependencies, asset requests, client script or animation.

```text
Brief                                      Report
Mode and UTC                               Mode and UTC
Title and scan summary                     Pool, score, verdict and coverage
Pool review, caution and key               Coverage gaps when present
Pool  Points  Verdict + 8 states  Why  Open   Pool facts
Expanded pool → eight checks and sources   Eight checks and sources
Point bands and coverage totals            Rule inputs
Attribution and limits                     Attribution and limits
```

### A. Make coverage visible in the closed brief

- In `briefToHtml`, move the entire `Observed points` section below `Pool review`. Move its exact `caption` under the review heading. Replace the HTML totals line with `All checks assessed: {complete} · Partial: {partial} · None assessed: {unassessed}` using `s`. Leave the four count formulas and the empty-scan sentence intact. Omit the key and rows for an empty scan.
- In `pool()`, append one phrasing `span` after the existing `.chip` in cell three. Map `r.checks` in the same order as `checks(r)` (`src/page.js:76–79`). Use eight child spans with the following literal marks. Put a single visible key above `.columns` in table order. Below it, print `Mint · Freeze · Liquidity · Top 10 · Largest holder · Traders · Price · Age` once in 14px `#485e74` so sighted readers can identify each position without opening a row. Use the same order for the full labels in the disclosure. Give the strip `role="img"` and an escaped `aria-label` joining each public rule name and `statusLabels[c.status]` with commas. Hide its individual marks from assistive technology. Keep the fraction as plain visible text. No extra controls or `.check` elements.

| Status | Mark and key | Text / background |
|---|---|---|
| `flagged` | `+ Flagged` | `#9f2442` / `#ffe6ec` |
| `clear` | `↓ Below trigger` | `#334961` / `#e8eef5` |
| `unknown` | `? Unknown` | `#713d06` / `#fff1c7` |
| `insufficient` | `— Not assessed` | `#485e74` / `#f3f6fa` with 1px dashed `#485e74` inset border |

- Use `grid-template-columns:repeat(8,minmax(0,1fr))` on a grid span with `width:min(100%,158px)`, 2px gaps, 4px top margin, centered 14px/20px bold marks and 2px corners. Left-align the strip. Set the key to wrapping flex with 4px row and 12px column gaps, 14px text and 8px below the rule names. Use the same marks as `aria-hidden` prefixes beside the existing `.result` text on expanded checks and reports. Keep the status and points together as the current text node.
- **Accept** MCAT `+ + + + + + ↓ ↓` with 100/100 and 8/8. First STC `? ? + ? ? — ↓ +` with 25/100 and 3/8. Third STC `↓ ↓ + ? ? — ↓ +` with 5/8. BREW still reads 0/100, 5/8 and inconclusive. The totals in complete/partial/none order are 1/5/0 and 0/20/0. Each mark agrees with the corresponding expanded row. No green, percentage of safety or implied pass.

### B. Bring the report checks into the first desktop viewport

- Move the existing `Checks` section before `Rule inputs` in `reportToHtml`. Preserve the grouped `.gaps` immediately after the hero. Keep all nine facts visible. Reduce `.facts` gap from 16px to `8px 16px`. At ≥1000px use four `minmax(0,1fr)` tracks and span each of the first two address entries across two tracks. At 761–999px keep two tracks. At ≤760px keep the existing single column. Set `.hero.grid > p` to `grid-column:1/-1` and `font-size:14px` for the cap caption only.
- At ≥761px change `.inputs` from three equal columns to two `minmax(0,1fr)` columns with 12px gap and `align-items:start`. Place activity in column 2 spanning rows 1–2. Place authorities and ownership in column 1, rows 1 and 2 respectively. Keep the mobile source order and single column. Increase `.trace summary,.sources summary` vertical padding from 3px to 8px, 12px at ≤760px.
- **Accept** at 1440×900 the first `Source & threshold` control ends before y=900 on both reports. The short input groups end 12px below their lists. At 360px trace targets are at least 44px high. STC still shows two trades against a 300 minimum, unknown holder data, measured 0% change and the fallback source. MCAT retains 32 distinct / 800 trades (4%), six flags and two below trigger.

### C. Fit the brief to the device

- At 761–999px change both `.columns` and `.pool>summary` from `23:12:27:25:13` to `22:18:27:17:16` with the existing 12px gaps and `minmax(0,…fr)` tracks. Keep the original proportions above that range.
- At ≤760px keep the single-column summary with labeled values. Change its gap from 10px to 6px, padding from `14px 0` to `10px 0`, and `.cell` tracks from `2fr 3fr` to `minmax(0,1fr) minmax(0,2fr)` with the 8px column gap. Keep `.cell>:not(.label)` in column 2, including the strip. Set the review caption to 14px with 8px bottom margin. Keep the whole summary clickable and the final Show/Hide text visible.
- **Accept** at 360×900 the first closed summary ends by y=900 on both briefs, including the coverage fraction, strip and action. At 768px all 20 saved replay reserves fit one line. Retain full fallback IDs on collisions and multiline wrapping for stress data. No truncation, rounding, forced no-wrap or horizontal scroll.

### D. Simplify the shared surfaces

- Keep canvas `#f3f6fa`, ink `#14283f`, supporting text `#485e74`, rule `#d7e1eb`, action blue `#173e78` and white `#ffffff`. Change `.panel` radius from 14px to 8px. Change `.hero` from navy with white text to transparent with ink text, zero border and zero radius. Use `padding:8px 0` at all widths, overriding the mobile `.panel` rule. Keep the full-width mode warning as the first colored surface.
- Change `.eyebrow` from `#cadeee` and `.06em` tracking to action blue and normal tracking. Keep it at 14px. Set H1 to 28px/1.15 desktop and 24px/1.15 mobile, down from 32/26px. Set `.cell:first-child > strong` to 16px/1.3 bold, up from 14px. Keep 20px section headings and tabular numerals. Make `.band` transparent with 0 radius and `4px 0` padding instead of `10px 14px`. Retain proportional bars.
- Remove `.chip` and `.mid` from the shared amber selector. Use `coverage.complete` in both generators to give complete chips `#334961` on `#e8eef5` and all incomplete chips the current amber. Use `#173e78` on `#e3efff` for `.mid`. Preserve high/low score colors and the three exact banner treatments. Keep `summary:focus-visible` and link outlines unchanged.
- **Accept** full and partial coverage remain distinguishable in text with colors disabled. The 0/8 case shows `—` and `Not assessed — no usable checks`. All mode strings, timestamps, factual zeros, reasons, cautions, source IDs and attribution survive unchanged (`src/presentation.js:5–38`, `src/page.js:44–55,62–79`).

## Regression gate for the next pass

Run with the README mock exports and installed Chromium. Use `npm test`, `npm run test:replay` and `node test/visual.js --generated` before regenerating. With the local archive present, use the two fixture generation commands in `README.md:34–35`, `npm run replay`, `npm run test:visual` and `npm run screenshots`. Record the new PNG dimensions, hashes and inspection status in `SUBMISSION-READINESS.md` before `npm run test:artifacts` (`test/artifacts.js:19–40,61–63`). Never edit generated HTML directly or substitute fixtures for replay.

Require **36/36 plus detected and restored overflow control** on generated and disk runs. Keep centered `main` at `min(1080px, viewport − 48px)` with the 24px subtraction at ≤760px. Preserve `.mode`, `time`, `.hero` bottom <500px on normal pages, `.facts`, five non-overlapping `.cell` elements, 48/160 brief checks, eight per report, closed native details, wrapped raw text and the 20–48px capture footer margin (`test/visual.js:105–170,188–225`). Measure A–D separately. Geometry alone does not test the first action’s position, line breaks in reserves or ease of comparison.

Inspect both fixture PNGs at fit width and 100% and the historical views at 360px and 1440px with a trace open. Check the marks against their labels, the repeated STC and SLURPER identities, focus outlines, readable wrapped sources and unclipped footer. Record unviewed items as unreviewed. This review changed no renderer, test, output or screenshot.
