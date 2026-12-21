# Decisions, constraints and HOLD register
**Ownership documentation reconciliation | December 20, 2026 | gameplay baseline `e61b16db6c2b93391275836e05f29f2d8faf71cd` | tree `ba91d683532f84bf24753a28f76abc0963ab8641` | documentation-only, not integrated.**

## How this register was built and maintained
DOC-01 revision 1 lacked an authoritative HOLD register. Revision 2 compiled one from every source DOC-01 could read: the repository's orientation documents at cef8ccb (archived verbatim in [`history/repo-orientation-cef8ccb-20261210/`](history/repo-orientation-cef8ccb-20261210/README.md)), the GP-09 and GP-10 continuation starters, the project's working memory index and unit pages (assistant-written working notes, used as leads and checked against source where possible), and Git ancestry. **No item is cleared by this document itself.** DOC-02 adds dated annotations for later owner decisions and released scope; it does not clear unrelated items. The December 10 closures recorded here are Eddie's own: see "Owner authorization of December 10, 2026" below. Where a later integration changed an item's state, both facts are recorded and the disposition stays with Eddie. Items whose source is only an assistant's note are marked "record: project notes".

## Governing decisions (in force)
| Decision | Source |
|---|---|
| SST RT v4.1 adopted Dec 20, 2026; supersedes v4 and previous revisions; protected ENM unchanged | Owner adoption; canonical RT v4.1 PDF/text |
| $0 budget unless explicitly changed | RT v4.1 |
| No push, merge, deploy, publication, spending, external message or acceptance change without explicit authorization | RT v4.1 |
| Manual Pause, current-version save/load, designated saves, fixtures and evidence protected; pre-release saves disposable | RT v4.1 |
| Each physical-device waiver applies only to the release it names (for example GP-09 and GP-10) | Release records |
| Roadmap: prior closed work stays closed; post-DOC-02 MG-HUB/VA/HC/Time/Flow/Ownership work is integrated; final readiness is not authorized | Owner decisions and retained release records through `e29da8c` |
| Construction principle (Nov 26): regulate validity, not layouts; five rule categories | record: project notes |
| Customers reach the office and public parking without entering the secured yard (Nov 26) | record: project notes; SL-1 implemented in `2603974` |
| Unit lights and cameras are universal in every mode (Nov 24) | record: project notes; UL-1 in master |
| Old-save compatibility checks not required for disposable progress (Nov 19); RT v4 restates this | record: project notes; RT v4 |
| American spelling in reports and game text (Dec 4) | record: project notes |
| Open-topped unit rooms are the accepted miniature style (GP-10) | GP-10 record |
| Master Blueprint Option B accepted; AM-01 Draft 0.2 accepted specification | Repository docs (CURRENT-STATUS, PROJECT-OVERVIEW at cef8ccb) |
| Scenario design authority delegated to ChatGPT; Scenario Rev 2.2 approved baseline (Nov 20) | record: project notes |
| Cedar Creek keeps the $2,150 cash goal; $550 rent goal rejected (Nov 21) | record: project notes; matches source (`cedarCash` v=2150) |
| All 25 Activity Hub IDs are preserved; six live activities are milestone M1, not a Version 1.0 ceiling; activities integrate organically around genuine simulation jobs | MG-REVIEW roadmap and owner direction |
| Premium Miniature direction and original black fencing preserved; integrated artistic development may occur within authorized objectives, no unrelated cosmetic cycle | Eddie, MG-HUB-1 and MG-HUB-2 acceptance records |
| GP-11 and GP-12 physical iPhone testing was waived for those releases only; MG-HUB-1 six physical iPhone Safari checks were owner-reported successful; MG-HUB-2 has general owner observations only and no per-step PASS marks | Retained release records E-06 through E-09 |
| PX-REVIEW is completed and closed against `df40703`, with reported executable evaluation and both 750-unit ambitions attained; raw report/outputs were unavailable to DOC-02 and broader acceptance remains separate | Owner-relayed disposition; evidence limitation recorded in RECOVERY-INDEX |

## December 20 owner authority additions
- Four-minute operating day; experiential player-driven design; optional participation and visible consequences.
- Qualified preservation pushes and conditional fast-forward integration/deployment within explicitly authorized development objectives are permitted when no material release HOLD remains. Final gameplay acceptance, beta designation, Version 1.0 and expenditure require separate explicit authorization.
- This documentation reconciliation is isolated and authorizes neither game changes nor advancing master/deployment; Grok continues his independent bug sweep.
- All December 10 dispositions and other HOLDs remain unchanged. No HOLD is cleared by these annotations.

## HOLD, PARKED, DEFERRED and unresolved items
| Item | Recorded state | Later evidence (observed) | Disposition in this register |
|---|---|---|---|
| Broader beta / full-game release acceptance | HOLD (repository docs; every release record) | Individual GP releases do not establish it | **HOLD, in force** |
| OT-01 (Outgrown / second-property planning) | Planning HOLD (repository docs) | No clearance found | **HOLD, in force** |
| AG-01 D1 unopened-parcel eligibility | Unresolved (repository docs) | No resolution found | **Unresolved, in force** |
| Unexplained $100 difference | PARKED by Eddie (repository docs) | No recurrence recorded | **PARKED** |
| Dark-hallway warning wording | DEFERRED (record: project notes, Nov 4) | Not reconciled against current text | **DEFERRED** |
| Activity Hub scope | MG-01 began as a baseline/proof of concept; MG-REVIEW later established the 25-ID roadmap | MG-HUB-1 released the Hub, first-person layer and MG-10 at `df40703`; MG-HUB-2 released immersive MG-01 and the capped reputation reward at `e29da8c`; later activities are integrated; see current source-aligned registry in OWNERSHIP-SYSTEMS.md | **Earlier released scope preserved; later activity scope recorded without clearing unrelated HOLDs** |
| Four other office-inside-gate scenario replacements (Go Vertical, Climate Boom, Ironworks, Campus) | HOLD after Harborview went first (Nov 24, record: project notes). Original record preserved unchanged | Go Vertical and Climate Boom now route to `redevelopment-buildout.js`; GP-10 gave Ironworks/Campus new scenery | **Closed as superseded** by Eddie's explicit authorization, December 10, 2026, 2:23 AM PT (H-1 below) |
| Office Retail Stage A and OCS-07A/07B "release HOLD" (Nov 27-28) | Release HOLD (record: project notes). Original record preserved unchanged | A1-A6 (`cd6b859`) and 07A/07B (`151da2e`, `3ff9e5f`) are ancestors of master, first deployed in `59637d4` on Nov 29 (observed) | **Closed as superseded** by Eddie's explicit authorization, December 10, 2026, 2:23 AM PT (H-2 below). The OCS-07B correction `25711d4` is a separate item and stays open |
| OCS-07B correction `25711d4` | Local candidate; walker-pace question unanswered (Dec 1) | Not in master (observed) | **Open candidate, preserved** |
| MT-01A `1e7c5ce` / `ae02cf5` | Independent gameplay HOLD 5/10 (Nov 27) | Not in master (observed) | **HOLD, in force** |
| "Owner hours as operating budget" recommendation | Not implemented, awaiting Eddie (Nov 27) | GP-08 added Team load and Manager rounds; recommendation itself not recorded as decided | **Open recommendation** |
| Traffic redesign | Deferred (Dec 5); TR-01 self-recovery released Dec 7 | — | **DEFERRED** |
| OPS-01B `7986d39` | Rejected by Eddie (Dec 5) | No source bundle located | **Closed (rejected)** |
| Act IV amber-unit correction spec Rev 1 | Design-qualified, not implementation-authorized (Nov 22) | Not reconciled against current Act IV | **Open, not authorized** |
| SC-01 Scenario-to-Career, CP-01 competitive response | Feasibility REVISE (Nov 22) | Not reconciled | **Open** |
| Light preview reports "Correct" for any F2 spot | OPEN (record: project notes) | Not re-tested | **Open observation** |
| Stale hardcoded build label (`v62-career-camera-clearance-20261023`) | Open in repository docs (Oct 30) | String not present in `js/` at cef8ccb; exact-SHA Pages stamp verified live | **Resolved in source** (documentary finding) |
| Coastal scenario; draft PR #2 | Rejected / excluded (repository docs) | — | **Closed (rejected)** |
| Historical physical-device checks (six unrun cases, Nov 9) | Not run | Later waivers are release-specific; not passes | **Recorded gap; not rerun automatically** |
| Unit 7 Rev 1 Act IV planning (D3 Option 2, P1 inspection-only, Beat 14 S2) | Planning decisions (Nov 9) | Later Act IV work integrated; per-decision reconciliation not done | **Recorded** |
| Repository orientation documents predate RT v4 (README and four docs name v3 Rev 6) | Stale at DOC-01; last changed Oct 24 to Nov 14 | DOC-01 integrated at `708aa0d`; DOC-02 reconciles living references against `e29da8c` | **Resolved as a current-state documentation finding**; historical archives preserved |
| Project note "CI budget $5, stop usage Yes" | Older project note | RT v4 sets $0 unless changed; Pages workflow runs on a public repository | **Discrepancy disclosed**; RT v4.1 governs |

## Owner authorization of December 10, 2026
Eddie's message in the DOC-01 thread, sent December 10, 2026 at 2:23 AM PT (10:23:43 UTC), reads in part: "Eddie explicitly authorizes closure of both outstanding HOLDs as superseded: November 24 scenario replacement HOLD. November 27–28 Office Retail and OCS-07 release HOLD. Preserve their original historical records and document the December 10, 2026 owner authorization. Retain all unrelated HOLDs unchanged."

| Ref | HOLD | Original record (unchanged) | Closure |
|---|---|---|---|
| H-1 | November 24, 2026 scenario replacement HOLD: the four other office-inside-gate scenario replacements (Go Vertical, Climate Boom, Ironworks, Campus) wait until Harborview had gone first | Project notes of November 24, 2026 (Harborview site redesign and HV-1/2/3 records); not edited | Closed as superseded, December 10, 2026, by Eddie |
| H-2 | November 27-28, 2026 Office Retail Stage A (A1-A6) and OCS-07A/07B release HOLD | Project notes of November 27-28, 2026 (Retail A1-A6, OCS-07 design, 07A and 07B records); not edited | Closed as superseded, December 10, 2026, by Eddie. The code was already in master from `59637d4` (November 29); this closure records the owner decision and does not change any release or acceptance status |

Scope: only H-1 and H-2. Every other HOLD, PARKED, DEFERRED, open and unresolved item in the table above is unchanged. No gameplay, source, branch, deployment or acceptance status changed.

## Register change log
| Date | Change | Authority |
|---|---|---|
| December 10, 2026 (r2 draft) | Register compiled from retained sources; two HOLDs flagged for owner confirmation | DOC-01 r2 |
| December 10, 2026, 2:23 AM PT | H-1 and H-2 closed as superseded; original records preserved | Eddie, explicit authorization |
| December 12, 2026 | DOC-02 annotations for GP-11, GP-12, MG-HUB-1, MG-HUB-2, PX-REVIEW, Activity Hub scope, physical-device evidence and Visual & Audio Overhaul; no unrelated HOLD cleared | Eddie DOC-02 authorization; retained release evidence |
| December 20, 2026 | RT v4.1 adoption, continuous integration authority, current activity scope, experiential objective and retained HOLDs reconciled against `e61b16d` | Owner instructions and exact source |

## Accepted limitations (not defects to reopen)
GP-10 emulated performance deltas; GP-09 empty-lot placement suggestion not added (FCPR D4) and the short celebration hold at 375×667; GP-08 rare service requests and Manager rounds about 10 actions per year, 90% sold-out threshold tested at Maple only; GP-06R1 both 750 ambitions shown under one managed seed is historical evidence; PX-REVIEW later closed at `df40703` with reported executable evaluation and both ambitions attained, while its raw evidence remains unavailable to DOC-02; GP-07R1 weather does not change customer counts by design.

## Rules for changing this register
Only Eddie clears a HOLD or changes a disposition. A missing test alone is not a new HOLD. Record the date, source and evidence of any change, and keep the earlier state visible.
