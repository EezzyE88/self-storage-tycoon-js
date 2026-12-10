# Current project status
**DOC-01 revision 2 | December 10, 2026 | source `cef8ccb528fa7be601326750f6fbb499e0bdd482` (GP-10 released; tree `d4e22a9d4b66d4c713b256265fde7cb98e2cbdd8`) | Final candidate for ChatGPT oversight and owner acceptance; not adopted.**

## Source and release (observed December 10, 2026, 1:28 AM PT)
- Sole repository: [EezzyE88/self-storage-tycoon-js](https://github.com/EezzyE88/self-storage-tycoon-js) (public; default branch `master`).
- **Master = live = `cef8ccb528fa7be601326750f6fbb499e0bdd482`**, tree `d4e22a9d4b66d4c713b256265fde7cb98e2cbdd8`, sole parent `4aee58468db4e61682b4dfd9c35457416b965a20` (GP-09). Observed three ways in DOC-01 r2: fresh `git clone` (HEAD, tree, parent), `git ls-remote origin master`, and the GitHub commits API. The live Pages build stamp (`js/build-stamp.js` served from the Pages site) reads `cef8ccb528fa7be601326750f6fbb499e0bdd482`.
- History: 525 commits reachable from master (356 on the first-parent line, 58 merges). See [commit lineage](reference/COMMIT-LINEAGE.md).
- Release of GP-10 (recorded, not rerun): Eddie accepted and authorized at 7:16 PM PT on December 9; fast-forward push 7:17:01 PM PT; [Pages run 48463152869](https://github.com/EezzyE88/self-storage-tycoon-js/actions/runs/48463152869) gate 247/247, build and deploy success (deploy completed 7:23:38 PM PT); 128/128 served files identical to a clean build; live smoke 18/18 at 375×667 and 390×844 (Chromium touch emulation). Physical iPhone Safari waived for that release only. The run's success conclusion was re-read from the Actions API in DOC-01 r2.
- Rollback checkpoint: `4aee584` (`git revert cef8ccb` gives tree `4490b9c5…`, rehearsed in the GP-10 release record).
- Review branch: `review/gp10-cef8ccb` (= cef8ccb).

## Closed work
GP-01 through GP-10 are released and closed. All earlier released units (foundations, PX-02 series, CT-01, MI R2, VT-01, REL-02, OPS-01, TR-01 and others) are closed; see [integration history](INTEGRATION-SUMMARY.md) and [deployment history](reference/DEPLOYMENT-HISTORY.md). Closing a unit does not establish whole-game completion or beta/release readiness.

## Active objective
None. GP-11 (New Player Experience & Gameplay Pacing) is next on Eddie's provisional roadmap but **not authorized and not started**. DOC-01 is documentation-only and changes no source, branch, deployment or acceptance.

## Governance
SST RT v4, adopted November 23, 2026, governs unchanged (7 pages, SHA-256 `c4e82e909a9f481771807ed30cdab10946ad5053ea981cf66b7ec0f3aa8fec4d`, re-verified in DOC-01 r2). Budget $0. No push, merge, deploy, publication, spending, external message or acceptance change without Eddie's explicit authorization. Physical-device waivers are release-specific.

**Discrepancy recorded:** the repository's own orientation files (README and six docs) all predate RT v4: the README and four docs were last changed on November 14, 2026 (commit `0a42618`) and name "SST Project Runtime v3 revision 6"; INTEGRATION-SUMMARY (November 9, `8c639a4`) and TEST-MAINTENANCE (October 24, `6d7b51e`) are older still. RT v4 supersedes them. This package does not edit the repository; APPLY.md describes archiving those files verbatim (copies with matching Git blob ids are in [`history/repo-orientation-cef8ccb-20261210/`](history/repo-orientation-cef8ccb-20261210/README.md)) and replacing them at an authorized checkpoint.

## Known residual gameplay observations (recorded, not new assignments)
- Acquired properties slowly lose tenants; staff wages can make payback multi-year (GP-09 record).
- Go Vertical and Climate Boom have no mid-run events; most recorded Climate runs finish around Day 37 (GP-09 record).
- Sandbox can go idle once full (GP-09 record).
- Natural human experience of seasons, daily operations, acquisitions and late-career pacing is not established by scripted evidence.
- GP-10 performance (SwiftShader CPU raster, emulated): median frame time +2.6% overall, Ironworks +14%, Campus +8-12%; triangles −37%; draw calls 478 → 475. Accepted by Eddie as a limitation of the GP-10 release. No physical-device frame timing exists.
- A short hidden-celebration hold (about 3.6 s plus 0.45 s) at 375×667 recorded in GP-09; not a release blocker.

See [decisions and HOLDs](DECISIONS-AND-HOLDS.md) for dispositions. On December 10, 2026 (2:23 AM PT) Eddie closed two HOLDs as superseded: the November 24 scenario-replacement HOLD and the November 27-28 Office Retail / OCS-07 release HOLD. Their original records are preserved; every other HOLD is unchanged.
