# Recovery and evidence index
**DOC-02 incremental reconciliation | December 12, 2026 | released source `e29da8cceb7f4d9ab7af3e31590b46da569cb589` (MG-HUB-2 released and closed; tree `19c71efe7be6461d2492efeece498852e96d4da1`) | documentation-only successor; no gameplay, acceptance, HOLD, push, merge or deployment change.**

## Current checkpoint
- Repository: https://github.com/EezzyE88/self-storage-tycoon-js (public).
- Master and live Pages were `e29da8cceb7f4d9ab7af3e31590b46da569cb589` when DOC-02 was prepared on December 12, 2026; tree `19c71efe7be6461d2492efeece498852e96d4da1`; parent `7b07b288b4e1827deadcafb911b2f25c7d89eee9`.
- Review branch `review/mghub2t-e29da8c` = `e29da8c`. Prior production and rollback checkpoint `df4070322eb09a5e4eaeb2f836d188fb70a2a216` (also `review/mghub1r1-df40703`).
- Hosted workflow [49055901791](https://github.com/EezzyE88/self-storage-tycoon-js/actions/runs/49055901791): gate 255/255, build and deploy success. Retained evidence records 134/134 served files identical.
- `git archive e29da8c | sha256sum` is recorded in retained release evidence as `f6a4214a93a07881cf3d8d17d6a34c31dbd890392701c7f519a4b872351fb6a6`. DOC-02 did not regenerate the archive from its shallow checkout.

## Recovery paths (in order of preference)
1. **GitHub (normal path):**
   ```
   git clone https://github.com/EezzyE88/self-storage-tycoon-js sst && cd sst
   git checkout e29da8cceb7f4d9ab7af3e31590b46da569cb589
   git rev-parse HEAD 'HEAD^{tree}'   # expect e29da8c… and 19c71ef…
   ```
2. **Review branch:** `review/mghub2t-e29da8c` preserves the same exact commit if master later advances.
3. **Prior production:** checkout `df4070322eb09a5e4eaeb2f836d188fb70a2a216` for MG-HUB-1. Any rollback or push requires Eddie's explicit authorization.
4. **Native gate (optional; not needed for documentation):** `python3 tests/headless/run_current_regressions.py --profile current --output <new empty dir>` from a clean full-history checkout at `e29da8c`; retained hosted evidence records 255/255.

DOC-02 creates no gameplay source backup because it changes no gameplay source. Its own documentation candidate identity, bundle and checksums belong in the DOC-02 completion record and continuation starter, not in a self-referential commit message.

## Earlier recovery artifacts (recorded, not re-verified in DOC-02)
- GP-10: master/live checkpoint was `cef8ccb528fa7be601326750f6fbb499e0bdd482`, tree `d4e22a9d4b66d4c713b256265fde7cb98e2cbdd8`, review branch `review/gp10-cef8ccb`, rollback `4aee584`, archive SHA-256 `1b2738ac51c995e6048e5fbbe682a2b5ea7db3cc431f7838a326c9c49307da0f`. DOC-01 verified its full and incremental bundles; DOC-02 preserves those recorded hashes without rerunning recovery.
- GP-09: full bundle SHA-256 `26292ef4…` (524 commits, `gp09/scenario-depth`) in `reports/gp09_scenario_career_4aee584_20261209/`; incremental from 749dea1 SHA-256 `d2d02a22…` in `reports/gp09_release_4aee584_20261209/`.
- GP-02, GP-07, GP-08: release packages under `reports/gp02_release_9635be9_20261207/`, `reports/gp07_release_a9d738e_20261209/`, `reports/gp08_release_749dea1_20261209/` with their own SHA256SUMS. No GP-03 to GP-06 release package is in the project files (revision 1 cited Library records for GP-05/06). Every released GP commit is reachable from master and is the head of its `review/gpNN-*` branch (observed), so GitHub alone recovers all of them.
- Unreleased candidates (OCS-07B `25711d4`, MT-01A `1e7c5ce`/`ae02cf5`): bundles listed in INTEGRATION-SUMMARY; bundle heads verified with `git bundle list-heads` in r2.

## Evidence supplied for DOC-02
- `SST_Continuation_Starter_MGHUB2_Released_e29da8c_DOC02_281_29.zip`, SHA-256 `f16ab0a5a9a6e28223a8350ed7209ca3f65a64193323126c5a71b8ea40bf49be`, 17 files. DOC-02 verified all 16 listed internal checksums.
- The starter contains unchanged SST RT v4, MG-HUB-2/MG-HUB-1/GP-11/GP-12 release records, MG-REVIEW report and roadmap, the accepted DOC-02 reconciliation inventory, hosted-gate summary, served-byte equality TSV, recovery links and the December 10 decisions/HOLD snapshot.
- It does not contain the original full MG-HUB-2 release ZIP, raw test logs beyond the summaries named above, screenshots/contact sheet, Git bundles/patch, PX-REVIEW raw report/outputs, or the original GP-01 authorization wording for built-50/100. Those records may exist elsewhere; unavailable to DOC-02 does not mean nonexistent.
- Historical DOC-01 package evidence remains cited by E-01 through E-05 below. Repository history archives remain under `docs/history/`.

## Evidence citation register
Definitive treatment of retained evidence outside the repository (rule in [DOCUMENTATION-GOVERNANCE](DOCUMENTATION-GOVERNANCE.md#evidence-links)):
1. Evidence that exists in the repository at the pinned commit is linked by a commit-pinned GitHub URL (for example the GP-07 record, `docs/GP07-SEASONS.md`, blob `b23d96d7`).
2. Evidence that exists only in the DOC-01 package or the project files is never linked by a relative path outside `docs/`. The current docs cite it by an id (E-nn) that links here. Each row keeps the file name, its SHA-256, its package path and its retained project-files location, so it can be found and authenticated with or without the package.
3. Retained starters and packages keep cited files unchanged outside the repository. Citations resolve through this table by file name, SHA-256 and retained package identity; verify recipient access before dependent work.

| Id | Evidence | File | SHA-256 | Package path | Retained location (project files) | Cited by |
|---|---|---|---|---|---|---|
| E-01 | SST RT v4 (governing runtime) | `SST_RT_v4.pdf` | `c4e82e909a9f481771807ed30cdab10946ad5053ea981cf66b7ec0f3aa8fec4d` | `evidence/gp10_starter_cef8ccb/SST_RT_v4.pdf` (also `governance/SST_RT_v4_ADOPTED_20261123.pdf`) | `governance/SST_RT_v4_ADOPTED_20261123.pdf` | TEST-MAINTENANCE |
| E-02 | GP-08 daily operations summary | `GP08-DAILY-OPS.md` | `901565f33f9b182df547b6c82d3d1f910f3140a7fcc3e7910347adf044a090fe` | `evidence/gp10_starter_cef8ccb/GP08-DAILY-OPS.md` | `reports/gp10_release_cef8ccb_20261209/SST_Continuation_Starter_GP10_cef8ccb_20261209.zip` (zip SHA-256 `435be39c…e080`) | MECHANICS |
| E-03 | GP-09 scenario and career summary | `GP09-SCENARIO-CAREER.md` | `c61897d269336909062859ce19fe43baaf8d0bfbf5fad94bf8341002427a7cdd` | `evidence/gp10_starter_cef8ccb/GP09-SCENARIO-CAREER.md` | same GP-10 starter zip | SCENARIOS-AND-FACILITIES |
| E-04 | GP-10 immersion summary | `GP10-IMMERSION.md` | `f52e719f4dc45a6d18ffeb13dae9113ad08abca7d7d98c2989d12bf89cd10fca` | `evidence/gp10_starter_cef8ccb/GP10-IMMERSION.md` | same GP-10 starter zip | MECHANICS |
| E-05 | GP-01, GP-07, GP-08, GP-09 and GP-10 release records and starters (set) | `15 + 11 files` | per-file sums in each starter's `SHA256SUMS_starter_*.txt` (15/15 and 11/11 OK) | `evidence/gp10_starter_cef8ccb/`, `evidence/gp09_starter_4aee584/` | `reports/gp10_release_cef8ccb_20261209/`, `reports/gp09_release_4aee584_20261209/` | ECONOMY-AND-PROGRESSION, RECOVERY-INDEX |
| E-06 | GP-11 release record | `GP11_Release_5cf36bb_RECORD.md` | `12a419d3aa7159307a6c0de71a388a66e58c88f78b780e98ab9618adbd9ac5f8` | DOC-02 starter `history/` | `SST_Continuation_Starter_MGHUB2_Released_e29da8c_DOC02_281_29.zip` | CURRENT-STATUS, INTEGRATION-SUMMARY, DECISIONS-AND-HOLDS |
| E-07 | GP-12 release record | `GP12_Release_23d0b84_RECORD.md` | `c84fa790c29b71ccafea748d163b13e83905a5a50ed1fac5b27f97b0118acddc` | DOC-02 starter `history/` | same DOC-02 starter zip | CURRENT-STATUS, INTEGRATION-SUMMARY, DECISIONS-AND-HOLDS |
| E-08 | MG-HUB-1 release record | `MGHUB1_RELEASE_RECORD_df40703.md` | `6d27fe2033e7758f26acce024637beadab59369c186befaa20d02ec536954efe` | DOC-02 starter `prior/` | same DOC-02 starter zip | CURRENT-STATUS, INTEGRATION-SUMMARY, DECISIONS-AND-HOLDS |
| E-09 | MG-HUB-2 release record | `MGHUB2_RELEASE_RECORD_e29da8c.md` | `f4977bd54a60f93d52b38d1f435785602c0a1e640edb23454c22b4d42f2da13b` | DOC-02 starter root | same DOC-02 starter zip | CURRENT-STATUS, INTEGRATION-SUMMARY, RECOVERY-INDEX |
| E-10 | MG-REVIEW report and roadmap | `MGREVIEW_r2_Report_23d0b84_20261211.md`; `MGREVIEW_r2_Roadmap_FirstObjective_23d0b84_20261211.md` | `67da8327d2399c4a3b830ef06d4e3b2467a430fb68914f0307982c478db3f7b5`; `296366410df1f383c6384559ce64c9df74563b822b5dc91a5108af876ef1c6c9` | DOC-02 starter `history/` | same DOC-02 starter zip | ROADMAP, DECISIONS-AND-HOLDS |
| E-11 | Accepted DOC-02 reconciliation inventory | `DOC-02 reconciliation inventory.md` | `79059d7c3691bc85395465606747ae367a5793e7a54b1f1e9c52f9f5e8e249ef` | DOC-02 starter root | same DOC-02 starter zip | AUDIT-AND-COVERAGE |
| E-12 | MG-HUB-2 hosted-gate summary and served-byte equality | `hosted_gate_summary.txt`; `byte_equality.tsv` | `d8f3651329eb88e5fc5051faab342568cf7204208ae1fc9b8846d0f67cbdda3d`; `adfc8d54aa44b4f980cffd59bdb084fa594d073833c5b3345dff2d0b1ca4d98f` | DOC-02 starter `logs/` | same DOC-02 starter zip | CURRENT-STATUS, TEST-MAINTENANCE |
| E-13 | Recovery links and December 10 HOLD snapshot | `RECOVERY_LINKS.md`; `DECISIONS-AND-HOLDS_708aa0d.md` | `0b02d35cdf5458e9e06319f79a8c83aec618b726c13b81f117b65be56d6c6fba`; `a189b23a38949adee6b64d336e089bce60036c076fd8dc1131b90fe806ed904b` | DOC-02 starter root and `history/` | same DOC-02 starter zip | RECOVERY-INDEX, DECISIONS-AND-HOLDS |

## Unavailable to DOC-02
PX-REVIEW raw report, gameplay evidence and long-career simulation outputs; original GP-01 authorization wording for built-50/100; original full `MGHUB2_RELEASE_e29da8c.zip`; raw MG-HUB-2 logs beyond E-12; screenshots/contact sheet; MG-HUB-2 bundles/patch; any separate Final Production Readiness disposition. MG-HUB-2 per-step physical iPhone results were not reported and therefore do not exist as recorded results. No instrumented physical-device frame-rate measurement was supplied.

## Not included
Personal browser saves (source backups never contain them), the 253 MB GP-10 render set, and GP-10 screenshots remain outside the repository in retained project files.
