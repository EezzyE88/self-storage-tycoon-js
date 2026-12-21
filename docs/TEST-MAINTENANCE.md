# Quality assurance, regression and release procedures

**Ownership documentation reconciliation | December 20, 2026 | gameplay baseline `e61b16db6c2b93391275836e05f29f2d8faf71cd` | tree `ba91d683532f84bf24753a28f76abc0963ab8641` | documentation-only, not integrated.**

## Authority
Read canonical adopted SST RT v4.1 (E-RT-41 in [RECOVERY-INDEX](RECOVERY-INDEX.md)), especially risk-based verification and extraordinary owner testing. This is a navigation aid, not replacement policy. Historical test contract from [original TEST-MAINTENANCE](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/docs/TEST-MAINTENANCE.md) refers to 95 entries and an older candidate; preserve it in history. Current recorded gate: **274/274 on e61b16d** (hosted Pages run 50712748837; E-OWN-02). The active manifest has 274 current entries, 12 historical, one stress and one observation. See [reference/TEST-MANIFEST.md](reference/TEST-MANIFEST.md) for the read-only inventory; the exact JSON is authoritative.

## Levels
- LIGHT: low-risk wording, layout, documentation or isolated change; exact source, diff, focused check, affected visual check if relevant.
- STANDARD: ordinary gameplay/logic, isolated successor, focused/native regression and real rendered-browser check. Reuse unaffected evidence.
- RELEASE: consequential save, finance, broad integration or release; stronger scope-appropriate checks, exact hosted/source identity, save/reload, mobile evidence and independent review where warranted. Physical-device risk-triggered, not automatic.
For this documentation reconciliation, validate exact source identity, documentation-only diff, relative links, stale current-state searches, checksums and the continuation starter. No full native gate rerun is required for documentation-only reconciliation when retained hosted evidence covers the exact released checkpoint. Future authorized repository integration is a separate event and may trigger the hosted gate.

## Native procedure
```
git checkout e61b16db6c2b93391275836e05f29f2d8faf71cd
git rev-parse 'HEAD^{tree}'
# expect ba91d683532f84bf24753a28f76abc0963ab8641
python3 tests/headless/run_current_regressions.py --profile current --output /tmp/sst-current-qa-new
```
Use clean committed checkout, full Git history, unique empty output, required historical fixtures. Current hosted setup uses Node 22 and Python 3.13. Runner reads declared completion markers, logs and prerequisite identities; consult current manifest/runner for exact contract. Preserve `tests/headless/protected-files.json` and all fixture objects. Never edit a test just to obtain a pass or relabel a missing prerequisite. Registered counts are entries, not unique features. `stress`, `observations`, `historical` are separate profiles; historical missing input BLOCKED, observation not PASS. `tests/run-headless.mjs` is historical discovery, not the release gate.

## Current retained qualification
Exact e61b16d gate 274/274, zero failures/errors/timeouts/skips, Pages build and deploy passed, six checked served files matched; prior controlled phone smoke applies to game-identical test-only successor. Original 7c86f9f gate failed two geometry assertions and one exact completion count; explicit seven-component checks and unchanged comparison of every retained mesh corrected the test expectations. Current tests are not rerun for documentation. Grok’s separate bug sweep has no verified outcome yet.

## Evidence labels
Observed: directly inspected current result/identity. Recorded: retained report, not rerun. Owner-reported: owner observation, not independently confirmed. Inferred: analysis, not verification. PASS/FAIL/BLOCKED/NOT RUN only for actually covered cases. Record setup failures separately. CPU render tests, DOM tests, Chromium touch, physical Safari and player experience are different evidence types. Use relevant 375×667 and 390×844 checks for mobile changes. Protect Pause, current-version save/load, financial integrity, designated saves and fixtures. No routine owner testing; all four RT v4.1 extraordinary conditions must hold.

## Existing source and evidence map
- `tests/headless/current-regressions.json` and `run_current_regressions.py`; protection and runner-contract tests.
- `tgp01.mjs` through `tgp10_immersion.mjs`, plus `tgp11_management.mjs`, `tgp12_refinement.mjs`, `tmghub1_hub.mjs`, `tmghub2_moveout.mjs`, `tmghub2r_reward.mjs`, `tmghub2s_elig.mjs`, `tmghub2t_lease.mjs` and `tmghub2t_shim.mjs`.
- `tests/browser`, `tests/browser-qa`, `tests/performance`, `tests/stress`, `tests/fixtures`, `docs/qa`, `docs/releases` retained at exact source.
- GP-11 recorded hosted 248/248 and 130/130 served files; GP-12 recorded hosted 249/249 and 130/130 served files. Physical iPhone testing was waived for each of those releases only.
- MG-HUB-1 recorded hosted 250/250 and 133/133 served files; Eddie reported all six physical iPhone Safari checks successful.
- MG-HUB-2 recorded hosted 255/255 and 134/134 served files. Eddie supplied general physical-device observations only; no per-step iPhone PASS marks exist. Emulated smoke is not physical-device proof.
- GP-10 recorded local+hosted 247/247, tgp10 7/7, rendered 14/14, before/after renders 120/120, live smoke 18/18; 128/128 served files matched. GP-10 physical waiver applies only to that release.
- GP-09 recorded local+hosted 246/246, focused 8/8, rendered 28/28, live smoke 30/30; 128/128 served files matched.
- GP-08 245/245, GP-06R1 243/243, GP-05 241/241 recorded; earlier release evidence remains source-specific.

## Authorized release sequence (not authorized here)
Confirm accepted candidate exact SHA/tree/ancestry, intended target and rollback; validate candidate evidence and recovery, ensure owner authorization; push/merge only as authorized; monitor exact hosted gate, build and deploy; verify live stamp and clean-build served bytes; focused production smoke on relevant state; preserve logs and recovery. `pages.yml` gate→build→deploy; documentation-only master push also triggers Pages. No deployment action or acceptance decision in DOC-02.

## Maintenance
Do not automatically rerun old device checks or GP gates for documentation. Historical shims isolate recorded fixtures, not live mechanics: GP-01 demand, GP-07 seasons and GP-08 daily ops. Review actual manifest and allowlists before any future modification. The full manifest content is listed (not rerun) in reference/TEST-MANIFEST.md. Raw historical logs are not re-certified; hosted run metadata for all 132 workflow runs reported at DOC-02 preparation is in reference/DEPLOYMENT-HISTORY.md.
