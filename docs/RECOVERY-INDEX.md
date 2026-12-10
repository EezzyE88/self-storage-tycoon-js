# Recovery and evidence index
**DOC-01 revision 2 | December 10, 2026 | source `cef8ccb528fa7be601326750f6fbb499e0bdd482` (GP-10 released; tree `d4e22a9d4b66d4c713b256265fde7cb98e2cbdd8`) | Final candidate for ChatGPT oversight and owner acceptance; not adopted.**

## Current checkpoint
- Repository: https://github.com/EezzyE88/self-storage-tycoon-js (public, observed via API Dec 10, 2026).
- Master = live = `cef8ccb528fa7be601326750f6fbb499e0bdd482`; tree `d4e22a9d4b66d4c713b256265fde7cb98e2cbdd8`; parent `4aee58468db4e61682b4dfd9c35457416b965a20`.
- Review branch `review/gp10-cef8ccb` = cef8ccb. Rollback checkpoint `4aee584` (also `review/gp09-4aee584`).
- `git archive cef8ccb | sha256sum` = `1b2738ac51c995e6048e5fbbe682a2b5ea7db3cc431f7838a326c9c49307da0f` (observed in DOC-01 r2 from both the GitHub clone and the full bundle; matches the GP-10 push record).

## Recovery paths (in order of preference)
1. **GitHub (normal path):**
   ```
   git clone https://github.com/EezzyE88/self-storage-tycoon-js sst && cd sst
   git checkout cef8ccb528fa7be601326750f6fbb499e0bdd482
   git rev-parse HEAD 'HEAD^{tree}'   # expect cef8ccb5… and d4e22a9d…
   ```
2. **Incremental bundle (needs 4aee584 present):** project files `reports/gp10_release_cef8ccb_20261209/SST_GP10_cef8ccb_incremental_from_4aee584.zip` (zip SHA-256 `b64f0cb0427778b9a471b1d1885db905a5b2878b35c518cea8a303ba8a21121f`; inner bundle SHA-256 `7ef73c74412b983aa71eca77ccb8e4996d5fb30ddd2637b849828df96edd8baa`).
   ```
   git checkout 4aee58468db4e61682b4dfd9c35457416b965a20
   git bundle verify SST_GP10_cef8ccb_from_4aee584.bundle
   git fetch SST_GP10_cef8ccb_from_4aee584.bundle gp10/immersion:gp10/immersion
   git rev-parse gp10/immersion 'gp10/immersion^{tree}'
   ```
   **Re-verified in DOC-01 r2:** restored to cef8ccb / d4e22a9d in a fresh clone checked out at 4aee584.
3. **Full bundle (no network):** project files `reports/gp10_immersion_cef8ccb_20261209/SST_GP10_cef8ccb_full.bundle` (SHA-256 `a0c75ca29238402818c51ff66c65cb0572c5dc6418bf9a3762c8d6a549424de7`, 22.6 MB; also inside `GP10_FullRecovery_cef8ccb.zip`, zip SHA-256 `c91c22ca7d47e3a836f4735290d9f05a4985e6ef94db6e503224564125bad483`).
   ```
   git clone -b gp10/immersion SST_GP10_cef8ccb_full.bundle sst
   ```
   **Re-verified in DOC-01 r2:** cloned to cef8ccb / d4e22a9d, 525 commits, `git fsck --full` exit 0, archive hash identical to GitHub.
4. **Native gate (optional; not needed for documentation):** `python3 tests/headless/run_current_regressions.py --profile current --output <new empty dir>` with full history (`git fetch --unshallow` if shallow); expect 247/247.
5. **Rollback (only with Eddie's authorization):** `git revert cef8ccb` gives tree `4490b9c5…` = 4aee584.

These artifacts were reused, not regenerated (RT v4: reuse unchanged packages). DOC-01 creates no new source backup because it changes no source.

## Earlier recovery artifacts (recorded, not re-verified in r2)
- GP-09: full bundle SHA-256 `26292ef4…` (524 commits, `gp09/scenario-depth`) in `reports/gp09_scenario_career_4aee584_20261209/`; incremental from 749dea1 SHA-256 `d2d02a22…` in `reports/gp09_release_4aee584_20261209/`.
- GP-02, GP-07, GP-08: release packages under `reports/gp02_release_9635be9_20261207/`, `reports/gp07_release_a9d738e_20261209/`, `reports/gp08_release_749dea1_20261209/` with their own SHA256SUMS. No GP-03 to GP-06 release package is in the project files (revision 1 cited Library records for GP-05/06). Every released GP commit is reachable from master and is the head of its `review/gpNN-*` branch (observed), so GitHub alone recovers all of them.
- Unreleased candidates (OCS-07B `25711d4`, MT-01A `1e7c5ce`/`ae02cf5`): bundles listed in INTEGRATION-SUMMARY; bundle heads verified with `git bundle list-heads` in r2.

## Evidence in this package
- `evidence/gp10_starter_cef8ccb/`: the GP-10 continuation starter contents, unchanged (15 files; all 15 starter checksums verified OK in r2).
- `evidence/gp09_starter_4aee584/`: the GP-09 starter contents carried from revision 1, unchanged (all 11 starter checksums verified OK in r2).
- `docs/history/repo-orientation-cef8ccb-20261210/`: verbatim copies of the repository README and six orientation docs at cef8ccb; each file's Git blob id matches the repository (`git hash-object` = `git rev-parse cef8ccb:<path>`).
- `previous-draft/SST_DOC01_GP09_20261209.zip`: the complete revision 1 package, byte-identical to the upload (SHA-256 `c7c1c42cc34a27da38a511c58539a7bbb41037624fbfbfab4e5137f92c50e729`).
- `governance/SST_RT_v4_ADOPTED_20261123.pdf`: the governing runtime (SHA-256 `c4e82e90…ec4d`).

## Evidence citation register
Definitive treatment of package-only evidence (adopted in the DOC-01 r2 final candidate; rule in [DOCUMENTATION-GOVERNANCE](DOCUMENTATION-GOVERNANCE.md#evidence-links)):
1. Evidence that exists in the repository at the pinned commit is linked by a commit-pinned GitHub URL (for example the GP-07 record, `docs/GP07-SEASONS.md`, blob `b23d96d7`).
2. Evidence that exists only in the DOC-01 package or the project files is never linked by a relative path outside `docs/`. The current docs cite it by an id (E-nn) that links here. Each row keeps the file name, its SHA-256, its package path and its retained project-files location, so it can be found and authenticated with or without the package.
3. The package keeps the cited files unchanged under `evidence/`. On repository integration `evidence/` is not copied (APPLY.md step 7); the citations still resolve through this table.

| Id | Evidence | File | SHA-256 | Package path | Retained location (project files) | Cited by |
|---|---|---|---|---|---|---|
| E-01 | SST RT v4 (governing runtime) | `SST_RT_v4.pdf` | `c4e82e909a9f481771807ed30cdab10946ad5053ea981cf66b7ec0f3aa8fec4d` | `evidence/gp10_starter_cef8ccb/SST_RT_v4.pdf` (also `governance/SST_RT_v4_ADOPTED_20261123.pdf`) | `governance/SST_RT_v4_ADOPTED_20261123.pdf` | TEST-MAINTENANCE |
| E-02 | GP-08 daily operations summary | `GP08-DAILY-OPS.md` | `901565f33f9b182df547b6c82d3d1f910f3140a7fcc3e7910347adf044a090fe` | `evidence/gp10_starter_cef8ccb/GP08-DAILY-OPS.md` | `reports/gp10_release_cef8ccb_20261209/SST_Continuation_Starter_GP10_cef8ccb_20261209.zip` (zip SHA-256 `435be39c…e080`) | MECHANICS |
| E-03 | GP-09 scenario and career summary | `GP09-SCENARIO-CAREER.md` | `c61897d269336909062859ce19fe43baaf8d0bfbf5fad94bf8341002427a7cdd` | `evidence/gp10_starter_cef8ccb/GP09-SCENARIO-CAREER.md` | same GP-10 starter zip | SCENARIOS-AND-FACILITIES |
| E-04 | GP-10 immersion summary | `GP10-IMMERSION.md` | `f52e719f4dc45a6d18ffeb13dae9113ad08abca7d7d98c2989d12bf89cd10fca` | `evidence/gp10_starter_cef8ccb/GP10-IMMERSION.md` | same GP-10 starter zip | MECHANICS |
| E-05 | GP-01, GP-07, GP-08, GP-09 and GP-10 release records and starters (set) | `15 + 11 files` | per-file sums in each starter's `SHA256SUMS_starter_*.txt` (15/15 and 11/11 OK) | `evidence/gp10_starter_cef8ccb/`, `evidence/gp09_starter_4aee584/` | `reports/gp10_release_cef8ccb_20261209/`, `reports/gp09_release_4aee584_20261209/` | ECONOMY-AND-PROGRESSION, RECOVERY-INDEX |

## Not included
Personal browser saves (source backups never contain them), the 253 MB GP-10 render set, and GP-10 screenshots. They remain in the project files under `reports/gp10_immersion_cef8ccb_20261209/`.
