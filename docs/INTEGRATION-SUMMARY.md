# Integration and release history
**DOC-01 revision 2 | December 10, 2026 | source `cef8ccb528fa7be601326750f6fbb499e0bdd482` (GP-10 released; tree `d4e22a9d4b66d4c713b256265fde7cb98e2cbdd8`) | Final candidate for ChatGPT oversight and owner acceptance; not adopted.**

## GP-01 to GP-10 (exact identities observed in DOC-01 r2)
Commit, tree, parent and date below were read with `git log` from a fresh clone; every listed commit is an ancestor of master `cef8ccb`. Review branches were read with `git ls-remote`. Pages runs and their success were read from the Actions API. Gate counts are recorded release evidence (not rerun).

| Unit | Released commit | Tree | Review branch | Pages run (deploy) | Recorded gate |
|---|---|---|---|---|---|
| GP-01 Career balance, construction milestones, acquisition lending | [`8b7a3bc`](https://github.com/EezzyE88/self-storage-tycoon-js/commit/8b7a3bc88f6d17aaf0d43f9e982e63cbb28d64b3) | `4b451c8a` | review/gp01-8b7a3bc | [47868228023](https://github.com/EezzyE88/self-storage-tycoon-js/actions/runs/47868228023) | 237/237 |
| GP-02 Facility development and operating guidance | [`9635be9`](https://github.com/EezzyE88/self-storage-tycoon-js/commit/9635be9232adfe18310d0c2b090c3ae6f431df59) | `aa5044c3` | review/gp02-9635be9 | [47921345115](https://github.com/EezzyE88/self-storage-tycoon-js/actions/runs/47921345115) | 238/238 (GP02 release record, project files) |
| GP-03 Freight scheduling, sustainable portfolio decisions | [`f6590fd`](https://github.com/EezzyE88/self-storage-tycoon-js/commit/f6590fd1f595bd511904da0af57c5f6faf1b8447) | `7486692d` | review/gp03-f6590fd | [47976126981](https://github.com/EezzyE88/self-storage-tycoon-js/actions/runs/47976126981) | 239/239 (as recorded in rev 1) |
| GP-04 Earned portfolio cash for staged growth | [`0a70f64`](https://github.com/EezzyE88/self-storage-tycoon-js/commit/0a70f6479f494940b363f05f3d55a4e41a324c21) | `462f0fc6` | review/gp04-0a70f64 | [48008933167](https://github.com/EezzyE88/self-storage-tycoon-js/actions/runs/48008933167) | 240/240 (as recorded in rev 1) |
| GP-05 Scale career demand, sustainable growth | [`a27aa35`](https://github.com/EezzyE88/self-storage-tycoon-js/commit/a27aa35aea2fa3c2763a0b1bf627e509456863f6) | `8355891a` | review/gp05-a27aa35 | [48023983683](https://github.com/EezzyE88/self-storage-tycoon-js/actions/runs/48023983683) | 241/241 |
| GP-06 + GP-06R1 Portfolio growth plan; reserve-protected batch funding | `93ef97d` → [`258d789`](https://github.com/EezzyE88/self-storage-tycoon-js/commit/258d789140d2657b3c0a4ea7da44ed5033dc25ac) | `3d8e66f7` | review/gp06-93ef97d, review/gp06r1-258d789 | [48164844554](https://github.com/EezzyE88/self-storage-tycoon-js/actions/runs/48164844554) | 243/243 |
| GP-07 + GP-07R1 Seasons and regional weather (weather demand-neutral) | `3f70cae` → `766fafc` → [`a9d738e`](https://github.com/EezzyE88/self-storage-tycoon-js/commit/a9d738eb05c869e6b23c6bb377a8a586a9e3605a) | `0acdab49` | review/gp07-3f70cae, review/gp07r1-a9d738e | [48282619481](https://github.com/EezzyE88/self-storage-tycoon-js/actions/runs/48282619481) | 244/244 |
| GP-08 Daily operations (sold-out advice corrected) | `7a4bc3a` → `7fbb89b` → `a652f07` → [`749dea1`](https://github.com/EezzyE88/self-storage-tycoon-js/commit/749dea191de1f5f6c656b7069f8508a9dfeb749f) | `40323f05` | review/gp08-749dea1 | [48324736334](https://github.com/EezzyE88/self-storage-tycoon-js/actions/runs/48324736334) | 245/245 |
| GP-09 Distinct listings, scenario variety and accessibility | [`4aee584`](https://github.com/EezzyE88/self-storage-tycoon-js/commit/4aee58468db4e61682b4dfd9c35457416b965a20) | `4490b9c5` | review/gp09-4aee584 | [48355163164](https://github.com/EezzyE88/self-storage-tycoon-js/actions/runs/48355163164) | 246/246 |
| GP-10 Immersion, presentation and facility identity | [`cef8ccb`](https://github.com/EezzyE88/self-storage-tycoon-js/commit/cef8ccb528fa7be601326750f6fbb499e0bdd482) | `d4e22a9d` | review/gp10-cef8ccb | [48463152869](https://github.com/EezzyE88/self-storage-tycoon-js/actions/runs/48463152869) | 247/247 |

GP-03 and GP-04 gate counts come from revision 1 (which cites prior release reports not present in the project files); they were not re-derived here. Their Pages runs did succeed (API).

## GP-10 contents (from the diff 4aee584..cef8ccb, 5 files, +308/−31)
`js/render.js` (scenery settings for Ironworks, Campus, Grand Opening, Storm Season, Chain Next Door; default backdrop groves; listing tree species; land-tinted fog; window glow after dark; property name on office board and building sign; OPEN/CLOSED office sign with evening glow), `js/main.js` (2 lines; site name passed to the renderer), `js/showcase.js` (build-completion sparkle), `tests/headless/tgp10_immersion.mjs` (7 groups), `tests/headless/current-regressions.json` (+1 entry). Presentation only: no economy, save format or simulation rule change. Decision recorded: open-topped unit rooms are the accepted miniature style.

## Release chronology before GP-01 (from deployment history)
The Actions API lists 92 "Deploy to GitHub Pages" runs on master from November 1 to December 10, 2026: 89 success, 2 failures (`190dbda`, November 24; fixed by the build/deploy job split `ccc5cf2`) and 1 cancellation (`f0e08a2`, December 5, gate timeout; superseded by `c99f79d`). It also lists 35 older "pages build and deployment" runs from October 1 to November 1. The full table with run links is [reference/DEPLOYMENT-HISTORY.md](reference/DEPLOYMENT-HISTORY.md).

December releases before GP-01, with unit names from project records (commit identities and deploy success observed via API):
| Date (UTC) | Master | Unit (project record) |
|---|---|---|
| Dec 3 | `cdae7e6`, `9b67d76`, `34c244e` | `cdae7e6`: baseline of the PX-02 playability evaluation (unit name not reconciled); `9b67d76`: first deploy containing PX-02A player trust `83acde4`; `34c244e`: PX-02B notice-aware rent |
| Dec 4 | `1cc84cf`, `6b0cf86`, `74519d4`, `f8616de`, `6da1b15`, `4c74e1e` | PX-02B payment plan; CT-01 construction cost; PX-02D1; MI R2; VT-01; PX-02C1 |
| Dec 5 | `c8ecc7e`, `d44a04d`, `c99f79d` | PX-02C2 results; PX-02C3 selection; PX-02D2 portfolio (`f0e08a2` cancelled) |
| Dec 6 | `78b9b16`, `550fbf2` | PX-02D3 + OPS-01; REL-02 |
| Dec 7 | `cb55a1c`, `80a2ef6`, `8b7a3bc` | PX-02D4 + TR-01; PX-02D5; GP-01 |

November: Office Retail A1-A6 and OCS-07A/07B were first deployed with master `59637d4` (run 46242169955, November 29); SL-1 `0d61642` first deployed with `2603974` (run 45925640200, November 26 PT). Earlier November and October history: [commit lineage](reference/COMMIT-LINEAGE.md) and the repository's own `docs/releases/` (556 files) and `docs/history/` (33 files), which this package does not rewrite.

## Retained candidates that are NOT in master
Verified by `git merge-base --is-ancestor` against cef8ccb and, where noted, by `git bundle list-heads` on retained bundles. These are preserved, not released, and not reopened by this documentation.
| Candidate | State | Where preserved |
|---|---|---|
| `25711d4` OCS-07B correction (visible walker) | Not in master; local-only candidate | `reports/ocs07b_correction_25711d4_20261201/` incremental bundle (head verified) |
| `1e7c5ce`, `ae02cf5` MT-01A Maple inherited trouble (+ refinement) | Not in master; gameplay HOLD 5/10 recorded | `reports/mt01a_inherited_trouble_1e7c5ce_20261126/` full bundle; `reports/mt01a_refine_ae02cf5_20261127/` bundle (heads verified) |
| `7986d39` OPS-01B starvation attempt | Rejected by owner Dec 5 | Report + evidence only in `reports/ops01b_starvation_7986d39_20261205/`; no source bundle located |
| `b7a5618`, `eec7354`, `944ce8f`, `d42fc89`, `c6941d9`, `f8a5d05`, `2b680b3` | Older review candidates, not in master | Remote review/thread branches (observed) |

Historical records in the repository and project files remain the authority for each unit's acceptance; this table only reconciles identity and ancestry.
