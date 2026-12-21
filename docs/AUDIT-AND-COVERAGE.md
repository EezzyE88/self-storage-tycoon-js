# Documentation audit and coverage register

**Ownership documentation reconciliation | December 20, 2026 | gameplay baseline `e61b16db6c2b93391275836e05f29f2d8faf71cd` | tree `ba91d683532f84bf24753a28f76abc0963ab8641` | documentation-only, not integrated.**

## Ownership reconciliation coverage (December 20, 2026)
- Exact `e61b16db6c2b93391275836e05f29f2d8faf71cd` source, 643-commit ancestry, current Activity Hub registry, time constants, Ownership implementation areas, manifest and module import inventory reviewed.
- Current orientation, roadmap, governance, integration/recovery, systems/QA references and current domain supplements reconciled. Prior orientation archived verbatim. Historical numerical tables, seed atlas, detailed save-field index and historical workflow census remain source/date-pinned; not freshly regenerated. Native manifest and commit lineage were regenerated from exact source.
- Retained E-OWN-01/02 archives hashed and current release record inspected. No gameplay, qualification, HOLD or acceptance change. Physical device not tested; bug sweep not evaluated.
- Final pass verified living-document links, archive blob identity, current profile IDs/counts, exact source and documentation-only diff; no regression rerun or deployment.

## Historical DOC-02 coverage addendum (December 12, 2026)
DOC-02 reconciled living documentation against released `e29da8cceb7f4d9ab7af3e31590b46da569cb589` using exact Git ancestry, remote branch identities, the live build stamp, source inspection and the verified continuation starter cited as E-06 through E-13. The DOC-01 audit below is preserved as the historical `cef8ccb` record; its counts and package statements are not current where this addendum or another living document supersedes them.

Recorded DOC-02 coverage at e29da8c (historical):
- Status, handoff, overview, roadmap, integration history, recovery index and decisions/HOLD annotations updated for GP-11, GP-12, MG-HUB-1, MG-HUB-2, PX-REVIEW and DOC-02.
- Game design, systems register, mechanics, economy/progression, numerical specification, scenarios/facilities, technical design, test maintenance and GDD crosswalk updated for released behavior and evidence limits.
- Module inventory regenerated: 127 modules, 31,902 lines, 418 internal import edges.
- Test manifest regenerated: 255 current, 12 historical, 1 stress and 1 observations entry. Hosted gate evidence is recorded, not rerun.
- Commit lineage regenerated: 539 reachable commits, 370 first-parent commits, 58 merges.
- Deployment history incrementally reconciled to 132 API-reported runs, adding DOC-01 integration, GP-11, GP-12, MG-HUB-1 and MG-HUB-2.
- Save/state schema and scenario atlas source pins and later-play additions reconciled; their DOC-01 start-state observations are labelled historical where not regenerated.
- GP-01 built-50/100 annotation added without rewriting PX-02D5. Original GP-01 authorization wording was unavailable.
- PX-REVIEW disposition recorded without raw report/outputs. MG-HUB-2 physical-device evidence recorded without invented per-step results.
- Historical archives, dated candidate/specification records and release history preserved. DOC-02 changes documentation only.

## DOC-01 audit preserved
Revision 1 (December 9, GP-09 baseline `4aee584`) worked through a read-only GitHub connector: no clone (DNS failure), no live recheck, no bundle verification, GP-10 unknown. Revision 2 had a working clone and API access, so it re-based every current document on released GP-10 `cef8ccb` and closed the gaps that needed source access. Revision 1 is retained unchanged in `previous-draft/`.

## Evidence used in revision 2 (all observed December 10, 2026, 1:24-1:31 AM PT unless marked recorded)
| Evidence | Result |
|---|---|
| Fresh `git clone` of the repository | HEAD `cef8ccb528fa…`, tree `d4e22a9d4b66…`, parent `4aee58468db4…`; 525 commits |
| `git ls-remote origin master` and GitHub commits API | both `cef8ccb528fa…` / tree `d4e22a9d4b66…` |
| Live Pages `js/build-stamp.js` | sha `cef8ccb528fa7be601326750f6fbb499e0bdd482` |
| Repository visibility (API) | public, default branch `master` |
| Exact tree inventory | 2,092 entries = 1,948 blobs + 144 directories (rev 1 at 4aee584: 2,091 / 1,947 / 144; the +1 is `tests/headless/tgp10_immersion.mjs`) |
| SST RT v4 PDF | SHA-256 `c4e82e909a9f…ec4d` = project-instruction value |
| Revision 1 package | 42/42 internal checksums OK; upload SHA-256 `c7c1c42c…e729` |
| GP-10 release package | 6/6 checksums OK; GP-10 immersion package 12/12 OK (including the 253 MB render set) |
| GP-10 full bundle | clones to cef8ccb/d4e22a9d, 525 commits, `fsck --full` exit 0, `git archive` SHA-256 `1b2738ac…` = GitHub clone |
| GP-10 incremental bundle | verifies and fetches to cef8ccb/d4e22a9d on a fresh clone at 4aee584 |
| Actions API | 127 workflow runs (92 master "Deploy to GitHub Pages": 89 success, 2 failure, 1 cancelled; 35 legacy "pages build and deployment") |
| Recorded, not rerun | GP-10 gate 247/247, served 128/128, live smoke 18/18; earlier GP release evidence |

## Tree surfaces at cef8ccb
| Surface | Blobs | | Surface | Blobs |
|---|---:|---|---|---:|
| docs top-level | 22 | | js | 121 |
| docs/candidates | 8 | | tests/browser | 12 |
| docs/checkpoints | 10 | | tests/browser-qa | 35 |
| docs/design | 8 | | tests/fixtures | 35 |
| docs/history | 33 | | tests/fs01, tests/fs02 | 3 + 3 |
| docs/qa | 653 | | tests/headless | 370 |
| docs/releases | 556 | | tests/performance | 7 |
| docs/reviews | 49 | | tests/run-headless.mjs, tests/stress | 1 + 3 |
| docs/validation | 4 | | tools | 4 |
| other root/infra | 11 | | **Total** | **1,948** |

## Requirement-by-requirement status (every outstanding item in revision 1)
| # | Revision 1 requirement or gap | Revision 2 status | Where / evidence |
|---:|---|---|---|
| 1 | Runtime: keep original bytes, no change | **Complete** | Hash re-verified; copy in `governance/` and both starters; no edit |
| 2 | Orientation: archive the six original texts (and README) verbatim before replacement | **Complete** | [`history/repo-orientation-cef8ccb-20261210/`](history/repo-orientation-cef8ccb-20261210-INDEX.md) (index); all 7 Git blob ids match cef8ccb; unchanged since 4aee584 |
| 3 | Orientation: replace six stale current headings | **Complete (in package)** | Current docs rewritten for cef8ccb; repository edit only through APPLY.md |
| 4 | GDD: full clause-level comparison | **Complete at section level (63/63); §9 at sub-clause level** | GDD-CROSSWALK: 50 implemented, 4 partial, 9 process |
| 5 | GDD: binary match of Library copy to repository PDF | **Superseded; Library-copy equality not completable** | Repository PDF read directly (SHA-256 `5155d001…`); the Library copy is not in project files |
| 6 | Technical design: full import graph | **Complete** | MODULE-INVENTORY: 121 modules, 398 internal edges, exports, importers |
| 7 | Technical design: serialized schema | **Complete for envelope and top-level keys; nested schemas not enumerated** | reference/SAVE-STATE-SCHEMA |
| 8 | Technical design: all simulation functions | **Partial by design** | Exports per module and all 57 `Sim.act_*` actions listed; function-level semantics are a code review, not documentation reconciliation |
| 9 | Mechanics: effective pricing, upgrade and action paths | **Complete for construction, office, gates, vertical, rush, cost index, unit attachments, loans and collections; partial for retail pricing and scenario overrides** | NUMERICAL-SPEC effective formulas; MECHANICS action catalogue |
| 10 | Numerical: complete effective-quote and stochastic model | **Effective quotes: complete for the paths in #9. Stochastic demand/conversion model: not re-derived** | NUMERICAL-SPEC "Remaining numerical limits" |
| 11 | Scenarios: kit thresholds, Harborview fail rules | **Complete** | reference/SCENARIO-ATLAS (exact `PLAYABLE_SCENARIOS` definitions) |
| 12 | Scenarios: demos and parcel atlas | **Complete for public scenarios and demo list; Designer sites excluded** | SCENARIO-ATLAS (built via production catalogue at seed 12345); SCENARIOS-AND-FACILITIES demo list |
| 13 | History: full commit lineage | **Complete** | reference/COMMIT-LINEAGE (525 commits) |
| 14 | History: earlier acceptance reports individually audited | **Reconciled by identity and deployment, not re-read one by one** | reference/DEPLOYMENT-HISTORY; INTEGRATION-SUMMARY (ancestry of named candidates; first-deploy runs) |
| 15 | HOLDs: complete authoritative register | **Complete.** The two items that needed Eddie were closed by him as superseded on Dec 10, 2026, 2:23 AM PT (H-1, H-2); original records preserved; all other HOLDs unchanged | DECISIONS-AND-HOLDS: "Owner authorization of December 10, 2026" and change log |
| 16 | QA: test manifest and raw logs | **Manifest complete; raw historical logs not re-certified** | reference/TEST-MANIFEST (247/12/1/1); run metadata in DEPLOYMENT-HISTORY |
| 17 | Recovery: bundles re-verified | **Complete for GP-10 (full + incremental)**; earlier bundles recorded only | RECOVERY-INDEX |
| 18 | Recovery: recipient access | **Repository: public (verified). Package: attached to the thread and offered on a download page. ChatGPT's access: depends on Eddie forwarding; not verifiable from here** | DOC01 verification report |
| 19 | GP-10 status | **Complete** | Released and closed; all current docs re-based |
| 20 | Direct live-site verification | **Complete (identity only)** | Live stamp cef8ccb; no new gameplay test (not required for documentation) |
| 21 | Integration plan must check GP-10 or later changes | **Complete** | Diff 4aee584..cef8ccb: 5 files; docs updated accordingly |

## New findings recorded in revision 2
1. The repository's README and six orientation docs all predate RT v4 (November 23): the README and four docs were last changed November 14 (`0a42618`) and name "SST Project Runtime v3 revision 6"; INTEGRATION-SUMMARY was last changed November 9 (`8c639a4`) and TEST-MAINTENANCE October 24 (`6d7b51e`). (Corrected in the final candidate: the r2 draft said all seven were last changed November 14.) Fix only through an authorized documentation integration.
2. Office Retail A1-A6 and OCS-07A/07B are in master (first deployed November 29, run 46242169955) although project notes from November 27-28 record a "release HOLD". Resolved: Eddie closed that HOLD as superseded on December 10, 2026 (H-2).
3. The October stale build label is no longer in source; the exact-SHA Pages stamp is live.
4. `regulations.js` is imported by no other module (observation for a future code review; not a defect claim).
5. An older project note gives a "$5 CI budget"; RT v4's $0 governs.

Summary of rows 1-21 in the final candidate: 9 complete, 8 complete with a stated limit, 4 partial or not completable (#5, #8, #10, #18). Row 15 moved from "complete with limit" to "complete" after the Dec 10 HOLD closures.

## Final candidate items (Eddie's instruction of December 10, 2026, 2:23 AM PT)
| # | Requirement | Status | Where / evidence |
|---:|---|---|---|
| F1 | Close the November 24 scenario-replacement HOLD as superseded; preserve the original record; document the authorization | **Complete** | DECISIONS-AND-HOLDS row + H-1; CURRENT-STATUS, HANDOFF, README note it |
| F2 | Close the November 27-28 Office Retail / OCS-07 release HOLD as superseded; same conditions | **Complete** | DECISIONS-AND-HOLDS row + H-2; OCS-07B correction `25711d4` kept open as a separate item |
| F3 | Retain all unrelated HOLDs unchanged | **Complete** | Diff of DECISIONS-AND-HOLDS against the r2 draft: only those two rows, one sentence of the method note, the wording correction of the "orientation documents" finding row and the two new sections changed; every other row is byte-identical (verification report) |
| F4 | APPLY.md: complete `docs/history/` archival destination | **Complete** | APPLY.md "Complete file map" (33 paths) and steps 4-6; dated archive index `docs/history/repo-orientation-cef8ccb-20261210-INDEX.md`; integration rehearsed on a scratch clone (verification report) |
| F5 | Definitive treatment for package-only evidence links, preserving traceability | **Complete** | Rule in DOCUMENTATION-GOVERNANCE "Evidence links"; RECOVERY-INDEX "Evidence citation register" (E-01 to E-05 with SHA-256 and retained locations); 5 `../evidence/` links and 1 path mention replaced; 0 links leave `docs/` except commit-pinned URLs |
| F6 | Update affected docs, audit register, verification report and continuation materials | **Complete** | This register; final verification report; starter rebuilt; header of all 19 docs marks the final candidate |
| F7 | LIGHT verification without repeating verified work | **Complete** | Verification report: identity re-checked by ls-remote and live stamp only; bundles, rev 1 and starters not re-verified (unchanged and recorded) |
| F8 | Preserve the eight-part Master Compendium structure | **Not completable as written; nothing changed** | No definition of an eight-part Master Compendium exists in any file DOC-01 could read (this package, rev 1, both starters, project files, repository at cef8ccb, project notes). DOC-01 kept the r2 structure unchanged and did not invent one. Eddie or ChatGPT to supply the structure |
| F9 | Keep recovery bundles separate | **Complete** | No bundle in the package or starter; recovery uses the GP-10 release artifacts cited in SOURCE-REFERENCES-AND-RECOVERY |

Correction made in the final candidate: the r2 draft said the README and six orientation docs were all last changed November 14 (`0a42618`). Exact `git log` shows five were (README and four docs); INTEGRATION-SUMMARY was last changed November 9 (`8c639a4`) and TEST-MAINTENANCE October 24 (`6d7b51e`). All seven still predate RT v4. Fixed in CURRENT-STATUS, DECISIONS-AND-HOLDS, this register and the archive index.

## What this register does not claim
No gameplay was tested, no source was changed, nothing was pushed, merged or deployed, and no acceptance changed. Generated references are extractions from exact source, not certifications of behavior. The revision 2 final candidate is ready for ChatGPT oversight review and owner acceptance; it becomes repository documentation only if Eddie authorizes integration.
