# Native test manifest

**DOC-02 | December 12, 2026 | released source `e29da8cceb7f4d9ab7af3e31590b46da569cb589` (MG-HUB-2 released and closed; tree `19c71efe7be6461d2492efeece498852e96d4da1`) | generated reference, read-only extraction.**

Every entry of `tests/headless/current-regressions.json` by profile. `current` is the release gate (`run_current_regressions.py --profile current`); hosted Pages run 49055901791 recorded 255/255 PASS on this exact commit (retained release evidence, not rerun for DOC-02). Other profiles are not part of the gate. Evidence text is the manifest's own description, truncated to 240 characters.

Manifest metadata: `{"accepted_game": "ee39e0986718ce33fb84018a2c108249f793e3f8", "base_master": "ee39e0986718ce33fb84018a2c108249f793e3f8", "candidate_parent": "38c4db35d1214644a0b1f5eb7ade3868c2df9e67", "coverage_notes": ["95 required script entries, including runner contract; imported suites are not unique feature counts.", "Legacy comparisons require exact original inputs and remain separately registered; not silent skips.", "Doorway-jamb geometry and both fast-reserve suites are required. Main-loop identity in floor-context check uses the intentional fast-reserve parent; other valid historical source assertions remain exact."], "excluded_from_current": [{"blocked_reason": "requires immutable Candidate 36 export via SST_BASELINE_36; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.", "declared_prerequisite": "requires immutable Candidate 36 export via SST_BASELINE_36", "id": "tcareer37_economy", "original_source": "734bc879ed6b92222989e2dc479f8fb507655135"}, {"blocked_reason": "historical Candidate 34 equivalence contract; later accepted gameplay differs; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.", "declared_prerequisite": "historical Candidate 34 equivalence contract; later accepted gameplay differs", "id": "tfeedback35_equivalence", "original_source": "734bc879ed6b92222989e2dc479f8fb507655135"}, {"blocked_reason": "requires declared historical parent via SST_PROJECT_BASE; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.", "declared_prerequisite": "requires declared historical parent via SST_PROJECT_BASE", "id": "tproperty_projects", "original_source": "734bc879ed6b92222989e2dc479f8fb507655135"}, {"blocked_reason": "historical Candidate 33 equivalence contract; later accepted gameplay differs; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.", "declared_prerequisite": "historical Candidate 33 equivalence contract; later accepted gameplay differs", "id": "treporting34_equivalence", "original_source": "734bc879ed6b92222989e2dc479f8fb507655135"}, {"blocked_reason": "requires declared historical parent via SST_OPERATION_BASE; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.", "declared_prerequisite": "requires declared historical parent via SST_OPERATION_BASE", "id": "trescue_operation", "original_source": "734bc879ed6b92222989e2dc479f8fb507655135"}, {"blocked_reason": "historical Candidate 35 exact-economy contract; later accepted gameplay differs; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.", "declared_prerequisite": "historical Candidate 35 exact-economy contract; later accepted gameplay differs", "id": "tthreefloor_parity", "original_source": "734bc879ed6b92222989e2dc479f8fb507655135"}, {"blocked_reason": "requires parent a63d1f5 checkout argument; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.", "declared_prerequisite": "requires parent a63d1f5 checkout argument", "id": "ttraffic_30day", "original_source": "734bc879ed6b92222989e2dc479f8fb507655135"}, {"blocked_reason": "requires production fixture SST_FIXTURE_06; not substitute another company; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.", "declared_prerequisite": "requires production fixture SST_FIXTURE_06; not substitute another company", "id": "tui38", "original_source": "734bc879ed6b92222989e2dc479f8fb507655135"}, {"blocked_reason": "requires declared historical parent via SST_WORK_BASE; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.", "declared_prerequisite": "requires declared historical parent via SST_WORK_BASE", "id": "tworking_yard", "original_source": "734bc879ed6b92222989e2dc479f8fb507655135"}, {"blocked_reason": "requires declared historical parent via SST_YARD_BASE; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.", "declared_prerequisite": "requires declared historical parent via SST_YARD_BASE", "id": "tyard_loop", "original_source": "734bc879ed6b92222989e2dc479f8fb507655135"}, {"blocked_reason": "Invocation missing required immutable parent argument; no valid financing-parity result. No arbitrary parent substituted.; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.", "declared_prerequisite": "Invocation missing required immutable parent argument; no valid financing-parity result. No arbitrary parent substituted.", "id": "tfinancing_layout", "original_source": "734bc879ed6b92222989e2dc479f8fb507655135"}, {"blocked_reason": "historical simulation reconstruction from d84fb59171152e670a5d3d2940830310fd7cc1d9, which is not present in the repository or any fetched branch; preserved verbatim in tests/headless/tfloor_context_sim_d84fb59.mjs. No substitute or fetch.", "declared_prerequisite": "requires immutable object d84fb59171152e670a5d3d2940830310fd7cc1d9", "id": "tfloor_context_sim_d84fb59", "original_source": "tests/headless/tfloor_context.mjs"}], "maintenance_source": "0526ab8c1e256e851f22bb59ca626f74b65338fd", "version": 1}`

## Profile `current`: 255 entries

| # | Id | Min PASS lines | Timeout s | Evidence |
|---:|---|---:|---:|---|
| 1 | `tmghub2_moveout` | 11 | 600 | Native Sim: the MG-HUB-2 Immersive Move-Out Turnaround plan is read-only and deterministic from the real unit and move-out (size, access, climate, days vacant, tenancy length, facility cleanliness), never the sim RNG; leftovers to throw out… |
| 2 | `tmghub2r_reward` | 7 | 600 | Native Sim: MG-HUB-2R capped reputation reward with the owner-approved values: +0.03 cleanliness experience for a genuine move-out turnaround the Owner personally completes (mg01Finish), partial up to and never above 0.95, at most +0.06 in … |
| 3 | `tmghub2s_elig` | 7 | 600 | Native Sim: MG-HUB-2S bounded eligibility review of the MG-HUB-2R reward: a same-day renovation (split or climate) that replaces a genuine move-out job is renovation-generated and earns nothing; tenancy comes only from the unit's own lease … |
| 4 | `tmghub2t_lease` | 6 | 600 | Native Sim: MG-HUB-2T lease-start tenancy for the move-out reward: the lease's own start day is recorded on its lease_closed event at close, so tenants already renting at game start qualify after a month; each unit of a multiple-unit custom… |
| 5 | `tmghub2t_shim` | 4 | 600 | Native Sim against an export of master df40703: with the MG-HUB-2T legacy shim off, the only differences from df40703 over three 60-day scripted runs (Owner, Porter, an auction close) are events[].start on non-auction lease_closed records; … |
| 6 | `tmghub1_hub` | 13 | 600 | Native Sim: the Activity Hub registry holds all 25 D-03 catalogue IDs in order (MG-01 and MG-10 live); MG-10 Cart Roundup claims only genuine, available stray-cart jobs with Owner hours and a route, never in the tutorial or a lesson; the cl… |
| 7 | `tgp12_refinement` | 10 | 900 | Native Sim: management decisions can be set aside (Not now) for a 30-day review interval, return early on material change (a new size sells out or the measure doubles) and can be brought back; acting on one (rent review, building units, cre… |
| 8 | `tgp11_management` | 12 | 900 | Native Sim: monthly review explains cash in/out, construction and loan flows, available cash and why lease rent changed, recorded and saved; at most three read-only management decisions (rent review, sold-out growth, loan prepayment, upstai… |
| 9 | `tgp10_immersion` | 7 | 600 | CPU renderer scene construction (no rendered/GPU claim): five new scenario settings off the parcel with an open foreground, no shadow draws, bounded batches, deterministic, distinct and derived from the scenario id; default backdrop groves … |
| 10 | `tgp09_scenario_career` | 8 | 900 | Production main.js company in a VM: four ordinary listings offered together at their own prices against the accepted Oak Ridge day price; previews read-only and Pause-safe; each purchase delivers exactly the reviewed tenancy, rent, preparat… |
| 11 | `tgp08_daily_ops` | 10 | 600 | Native Sim: today's priorities are read-only (Pause-safe) and rank access failures, owner decisions, legal collection dates, preparation shoppers asked for, wear before failure (Owner-coverable without a Tech; HVAC/elevator Tech-only, never… |
| 12 | `tgp07_seasons` | 9 | 600 | Native Sim, seasons model and CPU renderer: calendar; established daily rain chain kept outside open-market play and its 17.9% yearly wet share kept in every region; regional kinds stay in the saved wet/dry class; per-size seasonal mix, vis… |
| 13 | `tgp06r1` | 4 | 120 | Multi-property development funding, exact cents and reserves, stale review rejection, paired ledger and save-state reconstruction. |
| 14 | `tgp06` | 4 | 120 | Read-only recurring finance, endgame capacity and bounded routine visits. |
| 15 | `tgp05` | 4 | 120 | Bounded career demand, staffing and access diagnostics, and vacancy planning for separate ambitions. |
| 16 | `tgp04` | 3 | 120 | Reviewed surplus transfers, exact cents and reserves, stale quotes, acquisition funding and separate career ambitions. |
| 17 | `tgp03` | 3 | 120 | Bounded freight pickup, priority and capacity, comparable operating results, recorded principal and reserve review. |
| 18 | `tgp02` | 6 | 360 | Native staged building, refusal, save restoration, affordability and demand, working freight redundancy, paired 185-unit simulations and existing ambitions. Rendered browser evidence separate. |
| 19 | `tgp01` | 5 | 120 | Current career eligibility, thresholds, demand, milestones, loan review, full amortization and state serialization. |
| 20 | `tpx02a_trust` | 9 | 120 | Late own-write and cross-writer conflict, save status, tutorial guidance and map picking |
| 21 | `tbf02_traffic` | 8 | 240 | Exact five-floor standard-gate Day 30 replay, production save load and Pause, mixed departure clearance for two orientations and three widths |
| 22 | `tbf01_designer` | 1 | 240 | Removal review replay, draft recovery, undo, scenario save and game reload |
| 23 | `tbf01_corral` | 1 | 240 | Parcel boundary and legal Cart Corral placement |
| 24 | `tbf01_traffic` | 1 | 240 | Compact head-on turn and seeded demand with standard and split controls |
| 25 | `tbf01_elevator` | 1 | 240 | Occupied elevator rescue, cart and state continuity through faults and reload |
| 26 | `tgate_pricing` | 6 | 120 | Width-specific gate quote, display, charge, stored refunds and scenario affordability |
| 27 | `tfivefloor` | 5 | 180 | Five-floor native construction, phased expansion, cart journeys, elevator capacity and paired economy |
| 28 | `tdesigner` | 19 | 120 | Integrated authoring, isolated saves, construction replay and real matched rent sensitivity |
| 29 | `tsdk01` | 5 | 120 | SDK generators, exact catalogue replay, paid office expansion, gate spans and save parity |
| 30 | `tarchitectural_buildout` | 6 | 400 | Operating buildout openings and funded wins across strategies and seeds |
| 31 | `tredevelopment_yards` | 4 | 240 | Storm and Chain traffic, public access and funded expansion |
| 32 | `tfo1` | 9 | 180 | FO-1 isolated native qualification |
| 33 | `tfo1_traffic` | 9 | 180 | FO-1 isolated native qualification |
| 34 | `tfo1_render` | 8 | 180 | FO-1 isolated native qualification |
| 35 | `tpi03a` | 17 | 180 | Native valuation, company settlement, save and goal paths; UI is stubbed |
| 36 | `tsave_name` | 8 | 180 |  |
| 37 | `tpreservation_chain` | 4 | 180 | immutable Git objects, complete-file inverse checks and negative undeclared-source probes; no gameplay or device qualification |
| 38 | `tfinancial_context` | 14 | 180 | actual current UI review handlers and unchanged engine; historical exact-byte normalization checked separately; no rendered-device claim |
| 39 | `tads` | 10 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 40 | `tambient39` | 9 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 41 | `tart_design` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 42 | `taudio38` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 43 | `tblueprint` | 26 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 44 | `tbplus` | 21 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 45 | `tbplus_payback` | 0 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 46 | `tbplus_scenarios` | 0 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 47 | `tbugs` | 9 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 48 | `tbuildability` | 42 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 49 | `tbuildability_save` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 50 | `tc23_crash_repairs` | 8 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 51 | `tc24_requests` | 53 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 52 | `tc27_availability` | 8 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 53 | `tc29_climate_bubbles` | 10 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 54 | `tcalm` | 5 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 55 | `tcancellation` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 56 | `tcapacity` | 15 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 57 | `tcareer37` | 18 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 58 | `tcareer_hud` | 6 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 59 | `tclock24` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 60 | `tcoach_floor_selection` | 14 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 61 | `tcomeback36` | 19 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 62 | `tcomeback36_save` | 4 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 63 | `tcedar_creek` | 14 | 240 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 64 | `tcedar_creek_save` | 4 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 65 | `tcedar_driveway` | 8 | 180 | native UI methods over a stubbed DOM and renderer; rendered taps are covered by separate Playwright reruns; no physical-device claim |
| 66 | `tcedar_recovery` | 8 | 180 | native UI methods over a stubbed DOM; display-only recovery progress from financialPosition; rendered layout covered by separate Playwright reruns; no physical-device claim |
| 67 | `tcomplaint_capacity` | 11 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 68 | `tcomplaint_hardening` | 33 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 69 | `tcomplaints` | 38 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 70 | `tcontrol_access` | 8 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 71 | `tdelegation` | 13 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 72 | `tdisplay_repair` | 6 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 73 | `tfeedback35` | 16 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 74 | `tfeedback_interactions` | 16 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 75 | `tfin` | 5 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 76 | `tfinal_repairs` | 14 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 77 | `tfinancial_trust` | 9 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 78 | `tfloor_context` | 13 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 79 | `tfloor_view` | 2 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 80 | `tfollowup_repairs` | 8 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 81 | `tgestures` | 13 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 82 | `tguidance_banner` | 7 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 83 | `tinvestment_guidance` | 19 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 84 | `tlayout_hierarchy` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 85 | `tmanagement` | 10 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 86 | `tmenu_touch` | 8 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 87 | `toccupancy_proposal_polish` | 10 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 88 | `topenhouse` | 2 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 89 | `topenhouse_qa` | 7 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 90 | `towner_auto_repairs` | 2 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 91 | `tpause_policy` | 13 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 92 | `tperformance` | 11 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 93 | `tproperty_projects_save` | 5 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 94 | `tproperty_projects_ui` | 9 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 95 | `treporting34` | 16 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 96 | `trescue_operation_save` | 5 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 97 | `treserve_wait` | 7 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 98 | `treserve_wait_action_css` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 99 | `treserve_wait_continuity` | 4 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 100 | `treview_space` | 4 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 101 | `tsandbox` | 20 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 102 | `tsandbox_build_pause` | 16 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 103 | `tsave_recovery` | 14 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 104 | `tsection32` | 9 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 105 | `tsoft_audio` | 33 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 106 | `tstafffirst` | 32 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 107 | `tstaffing_compare` | 11 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 108 | `tstartup_graphics` | 3 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 109 | `tstatus_hierarchy` | 23 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 110 | `tsystems` | 16 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 111 | `tprotected_files` | 3 | 60 | sha256 of save and money source files against announced fingerprints; no behavior or device claim |
| 112 | `tthreefloor` | 12 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 113 | `tthreefloor_hardening` | 15 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 114 | `tthreefloor_journeys` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 115 | `tthreefloor_save` | 19 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 116 | `ttraffic_delegation` | 20 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 117 | `ttraffic_delegation_save` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 118 | `ttutorial_guidance` | 6 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 119 | `tunitnumbering` | 9 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 120 | `tunitnumbering_parity` | 14 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 121 | `tunitnumbering_vertical_legacy` | 5 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 122 | `tvisual30` | 9 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 123 | `tvisual31` | 10 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 124 | `twhole_game_art` | 11 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 125 | `tworking_yard_save` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 126 | `tyard41` | 2 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 127 | `tyard_loop_repairs` | 4 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 128 | `tart_refinement` | 6 | 180 | native current behavior; maintained fixture/assertion mapping in docs/TEST-MAINTENANCE.md |
| 129 | `tcandidate22` | 28 | 180 | native current behavior; maintained fixture/assertion mapping in docs/TEST-MAINTENANCE.md |
| 130 | `tmaple_pricing_stop` | 6 | 180 | native current behavior: real Maple tutorial to Beat 5, stubbed UI states, twin-sim state purity |
| 131 | `trepair_tap_shield` | 6 | 300 | native current behavior: real Maple tutorial to the repair beat, stubbed renderer, real UI.updateBubbles |
| 132 | `thire_section_fold` | 6 | 180 | native resolveStep/guideTarget over a stubbed DOM; rendered taps are covered by separate Playwright reruns |
| 133 | `tsecurity_off_compact` | 5 | 180 | native resolveStep/guideTarget over a stubbed DOM; rendered taps are covered by separate Playwright reruns |
| 134 | `tcampaign_state` | 11 | 300 | native current behavior: id helpers, save migration matrix, real Maple tutorial to graduation with and without the id path, mid-beat save/reload |
| 135 | `treview_hold` | 13 | 300 | native current behavior: hold predicate, frozen expiry/age, cap ordering, save/reload, release at lesson end, tutorial skip and graduation, chapter release with stale retirement, Manager handling, Office decisions row |
| 136 | `tgraduation_pause` | 17 | 300 | native current behavior: graduation entered at 1x/2x/4x, run speeds held at Pause on the card, Finish keeps time paused with no restored speed (sim and production UI popup path), manual Pause, held reviews released only after Finish, reload… |
| 137 | `tact1` | 12 | 300 | native current behavior: real Maple tutorial through Act I, sim tutorial ticks, production UI card/speed/popup paths over a stubbed DOM, save/reload |
| 138 | `tact2` | 18 | 600 | native current behavior: real Maple tutorial through Act II, sim tutorial ticks, production UI jumpSection over a stubbed DOM, save/reload |
| 139 | `tact3` | 23 | 900 | native current behavior: real Maple tutorial Act III beats over sim tutorial ticks with stubbed UI states, save/reload |
| 140 | `tact4` | 15 | 900 | native current behavior: the ordinary Day 18 Act III break replayed from a recorded coach-follow run, sim tutorial ticks with stubbed UI states, real Go Vertical and build actions, save/reload |
| 141 | `tact4_render` | 6 | 900 | production renderTut()/showVertical() markup on the ordinary Day 18 Act III break replay, with the shipped stylesheet rules; browser geometry checked separately (rendered walk) |
| 142 | `tact4b` | 15 | 900 | native current behavior: the ordinary Day 18 Act III break replayed through Beat 13 into Beat 14, sim tutorial ticks with the real collections ladder (billLease) under forced and seeded draws, save/reload, production tutorialText |
| 143 | `tact4c` | 13 | 900 | native current behavior: the ordinary Day 18 Act III break replayed through Beats 13-14 into Beat 15, production renderTut()/showFinancingReview() markup and click path, sim tutorial ticks, save/reload |
| 144 | `tact4_light` | 12 | 900 | native current behavior: the ordinary Day 18 Act III break replayed into Beat 13, real Go Vertical, hallway and light builds, sim tutorial ticks with stubbed UI states, save/reload |
| 145 | `tsuggest_order` | 5 | 600 | native current behavior: real planning and production renderActionBar markup on disposable Maple fixtures, real Act I coach plan and click handlers |
| 146 | `tup_route_quote` | 5 | 900 | native current behavior: upRouteQuote against an independent stepped dry run (actual charges, construction run in game minutes) on the Day 18 break, after Beat 13, mirrored Maple and a post-graduation state |
| 147 | `tlesson_offer_gate` | 17 | 600 | native current behavior: graduated Maple with the Act III climate set built through normal build actions, sim polls/ticks, save/load round trip, production renderTut/onClick over a stubbed DOM (not Safari) |
| 148 | `tsection_menu_ring` | 10 | 180 | native UI methods over a stubbed DOM plus stylesheet source; rendered taps are covered by separate Playwright reruns |
| 149 | `tclimate33` | 19 | 180 | native current behavior; maintained fixture/assertion mapping in docs/TEST-MAINTENANCE.md |
| 150 | `tproperty_ui` | 22 | 180 | native current behavior; maintained fixture/assertion mapping in docs/TEST-MAINTENANCE.md |
| 151 | `treview_repairs` | 14 | 180 | native current behavior; maintained fixture/assertion mapping in docs/TEST-MAINTENANCE.md |
| 152 | `tyard40` | 11 | 180 | native current behavior; maintained fixture/assertion mapping in docs/TEST-MAINTENANCE.md |
| 153 | `tfix` | 11 | 180 | native current behavior; maintained fixture/assertion mapping in docs/TEST-MAINTENANCE.md |
| 154 | `tcurrent_runner` | 1 | 180 | 12 real child-process/aggregate contract tests; not game acceptance |
| 155 | `tdoorway_jambs` | 2 | 180 | production methods and CPU scene graph; no browser or device claim |
| 156 | `treserve_wait_fast` | 9 | 180 | production methods and CPU scene graph; no browser or device claim |
| 157 | `tsandbox_reserve_fast` | 16 | 180 | production methods and CPU scene graph; no browser or device claim |
| 158 | `tplacement_bf` | 75 | 180 | real planning and UI handlers; disposable native fixtures only; rendered phone layouts and physical Safari not established |
| 159 | `tpaused_autosave` | 14 | 180 | production game/UI save paths and localStorage double; no abrupt-browser or physical-device claim |
| 160 | `tdurable_checkpoint` | 17 | 180 | production adapter lifecycle, real game save/replace/clear handlers over a controlled commit model; actual process-kill verification separately required |
| 161 | `tshort_screen_review` | 4 | 60 | actual production review and financialPosition; controlled disposable fixtures; browser geometry checked separately |
| 162 | `tacquisition_affordability` | 4 | 90 | current production offers/UI handlers/acquisition engine; controlled fixtures and stub DOM; browser evidence separate |
| 163 | `tfacility_preview` | 6 | 90 | current production game.buildFacility/facilityPreview/acquire in a VM; controlled fixtures; preview = purchase state, determinism, source nonmutation; rendered checks separate |
| 164 | `tfacility_guidance` | 9 | 90 | current production UI acquisitions row, purchase review and Operator career with main.js game in a VM; stub DOM; rendered checks separate |
| 165 | `tfirst_gate_guidance` | 8 | 90 | actual acquisition, production UI handlers and gate planning with stub DOM; SL-1/FCPR D4 retired the suggested front-row gate preview, so the groups check the retirement, the SL-1 still-needed list and ordinary gate placement; rendered chec… |
| 166 | `tborrowing_settle` | 12 | 180 | version-B native methods and controlled input; no physical-device claim |
| 167 | `ttransaction_safety` | 8 | 180 | production handlers, in-memory companies, exact inverse preservation and financial categories; no rendered-device claim |
| 168 | `tkeypad_cancel_ui` | 8 | 60 | production inspector, click handler, refund confirmation and dispatch with disposable state; no rendered-device claim |
| 169 | `tunfinished_demolition` | 11 | 60 | production planning/dispatch, disposable construction and save fixtures; exact refusal preservation, refunds and references; no rendered-device claim |
| 170 | `tplaceable_contract` | 6 | 180 | native production simulation and UI contract methods with disposable fixtures; no rendered-device claim |
| 171 | `tgate_stage2a` | 16 | 180 | native production migration/save state with disposable legacy and new-format raw/compressed fixtures; no rendered-device claim |
| 172 | `tgate_stage3a` | 11 | 180 | native production routing with disposable synthetic two-/three-gate fixtures and real raw/compressed save codecs; no normal-save, rendered-device or player-placement claim |
| 173 | `tgate_stage3b1` | 12 | 180 | native production customer/gate lifecycle with disposable synthetic two-gate fixtures and real raw/compressed save codecs; no normal-save, live-reroute, player-placement or rendered-device claim |
| 174 | `tgate_stage3b2a` | 11 | 180 | native production customer/gate lifecycle with disposable synthetic two-gate fixtures and real raw/compressed save codecs; no normal-save, serving-handoff, mid-trip reroute, player-placement or rendered-device claim |
| 175 | `tgate_stage4a` | 5 | 180 | native player-build planning/commit, routing/reroute and production save codecs with disposable fixtures; rendered phone and physical Safari qualification separate |
| 176 | `tgate_removal` | 12 | 180 | native production access/removal, save codecs and disposable UI; rendered phone and physical Safari qualification separate |
| 177 | `towner_task_idempotent` | 28 | 180 | native production methods; no physical-device claim |
| 178 | `tbuild_identity` | 54 | 120 | native parser and saveMeta structure; no rendered or physical-device claim |
| 179 | `tpages_stamp` | 37 | 120 | native parser, stamp writer and site assembly; no live Pages deploy or physical-device claim |
| 180 | `tinvestment_progress` | 9 | 180 | native read-only Investment Progress calculation and copy, tutorial card bodies, graduation Pause/transition timing and Business sheet HTML; no rendered or physical-device claim |
| 181 | `tcamera_save` | 7 | 180 | native production saveJSON/prepareLoad/applyLoad/attach in a vm with spies and the real Renderer camera methods; no rendered or physical-device claim |
| 182 | `tifm01a_elevator_access` | 11 | 300 | native Sim (Go Vertical two-floor fixture, instant setup) plus UI prototype methods objSheet/blockingElevator/onEvent; no rendered or physical-device claim |
| 183 | `tifm01a_notice_visibility` | 13 | 180 | UI prototype toast/holdNotice/flushNotice/onEvent with a stub DOM, clock and banner; no rendered or physical-device claim |
| 184 | `tlabel_consistency` | 2 | 120 | native tutorial beat labels and Business sheet HTML; no rendered or physical-device claim |
| 185 | `tscenario_rules_save` | 3 | 180 | native production saveCode/prepareLoad in a vm with real scenarios and goalMet; no rendered or physical-device claim |
| 186 | `tinvestment_checkin` | 8 | 120 | native derived per-property construction group, lease totals, mixed product, demand windows, no state writes |
| 187 | `tinvestment_results_pi01c` | 20 | 180 | native real-Sim record retention (pending orders, pruning, cancellations, surviving completed groups), build, lease, billing, collections, auction, loan, Company Goal credit, cancellation, removal, renovation, vertical fit-out, two properti… |
| 188 | `tsb1_opening_guide` | 18 | 180 | native real-Sim empty-lot Business Sandbox built line (gate), drive, public Parking, public office and units through dispatch; full office position/rotation scans at each stage; production save JSON round trip |
| 189 | `tsb1_correction` | 11 | 180 | native real-Sim empty-lot Business Sandbox through dispatch, including reviewed Parking removals and disconnected/connected pending Parking |
| 190 | `tsecurity_line` | 23 | 600 | native real-Sim empty-lot Business Sandbox through dispatch; routing graphs flood-filled with production vehNbr/pedNbr; 10-day runs |
| 191 | `tsecurity_line_order` | 9 | 600 | native real-Sim through dispatch; 30-day runs |
| 192 | `tsecurity_line_equiv` | 14 | 600 | saves, graph digests and 30-day daily state traces generated from the abaf108 tree by tests/fixtures/sl1/gen_abaf108_equiv.mjs, compared with the current build |
| 193 | `tregulations` | 6 | 600 | sweep of every construction tool over 9 fixtures with production plan()/planCore() |
| 194 | `tpricing_guidance` | 11 | 120 | native reworded saved price advice, stored report immutability, per-size 30-day activity counts, no state/Pause/RNG writes |
| 195 | `trn01_notice` | 19 | 120 | native Sim rent notice, billing, customer response, delinquency/expiry, forecast, save/Pause, account independence |
| 196 | `trn01_save` | 5 | 120 | real game saveJSON, compressed and raw saveCode, prepareLoad/applyLoad with RN-01 notices, legacy optional fields, Pause and exact-once financial batch |
| 197 | `tmg01_moveout` | 11 | 120 | native Sim make-ready jobs, Porter/Owner/vendor/delegation refusal, work report and Owner capacity, economy/RNG/Pause unchanged |
| 198 | `tmg01_save` | 3 | 120 | real game saveJSON, raw and compressed saveCode, prepareLoad/applyLoad, two-property company, legacy save |
| 199 | `tgrowth_review` | 6 | 60 | native Sim and retained Day 91 Maple fixtures |
| 200 | `tcareer_opportunity` | 10 | 120 | native Sim natural graduated Maple demand, real UI Growth card and Explore build, production saveJSON/saveCode/prepareLoad/applyLoad, buildFacility and switchProperty, 10-day state parity |
| 201 | `tplacement_visibility` | 6 | 180 | native Sim natural Career/Comeback evidence, real UI recommendation previews and review render, CPU renderer camera math with stubbed panel measurements |
| 202 | `tuniversal_remove` | 13 | 180 |  |
| 203 | `tremove_successor_d1d2` | 4 | 180 | native Sim builds, production UI pickAt/removalActions/showRemoval/confirmRemoval through the transaction fixture |
| 204 | `tremove_successor_d3` | 4 | 180 | native Sim plan/remove on a 2-floor shell with hallways, production UI replan/removalActions through the transaction fixture |
| 205 | `toffice_fitout` | 5 | 180 | native production renderer scene construction; GPU/Canvas/DOM stubbed; no physical-device claim |
| 206 | `tsupplies_basket` | 9 | 180 | native Sim and UI.officePanelHtml in Node; no renderer, Safari or physical-device claim |
| 207 | `tretail_core` | 15 | 900 | native Sim, retail module, shop UI HTML and production saveCode/prepareLoad in a vm; master 2603974 export for no-shop identity; no rendered, Safari or physical-device claim |
| 208 | `tcap1_office_minutes` | 8 | 900 | native Sim, officePanelState, production saveCode/prepareLoad in a vm; A1 c165ef1 export for attribution; no rendered, Safari or physical-device claim |
| 209 | `tretail_a2` | 13 | 1200 | native Sim, retail and retail-visit modules, shop UI HTML and production saveCode/prepareLoad in a vm; CAP-1 2d765a0 export for no-shop identity; no rendered, Safari or physical-device claim |
| 210 | `tretail_a3` | 9 | 1500 | native Sim, shop floor geometry, production renderer scene graph (GPU/Canvas stubbed), shop UI HTML and click handler, production saveCode/prepareLoad in a vm; A2 13e7030 export for identity; no rendered, Safari or physical-device claim |
| 211 | `tretail_a4` | 9 | 900 | native Sim, retail module, economics views, shop UI HTML and production saveCode/prepareLoad in a vm; protected data.js hash checked; no rendered, Safari or physical-device claim |
| 212 | `tretail_a5` | 8 | 1500 | native Sim, retail module, shop UI HTML and production saveCode/prepareLoad in a vm; no rendered, Safari or physical-device claim |
| 213 | `tretail_a6` | 10 | 1800 | native Sim, retail module, shop UI HTML and production saveCode/prepareLoad in a vm; no rendered, Safari or physical-device claim |
| 214 | `tocs07a_admin_ledger` | 8 | 1200 | native Sim, adminwork module, economics and office panel views, production saveCode/prepareLoad in a vm; accepted A6 cd6b859 export for lockstep identity; protected file hashes checked; no rendered, Safari or physical-device claim |
| 215 | `tocs07c_delegation` | 5 | 120 |  |
| 216 | `tocs07d1_relocation` | 10 | 120 | production game methods in VM and native Sim; rendered and economic comparisons run separately |
| 217 | `tocs07b_presentation` | 4 | 120 |  |
| 218 | `tocs07b_correction` | 3 | 120 |  |
| 219 | `tocs07b_property_walks` | 8 | 1500 | native Sim, walks module, production saveCode/prepareLoad in a vm; accepted 07A 151da2e export for lockstep identity and fault-to-task timing; protected file hashes checked; no rendered, Safari or physical-device claim |
| 220 | `tcomplaint_reload` | 4 | 600 | native Sim and production saveCode/prepareLoad in a vm; no rendered or physical-device claim |
| 221 | `tpx02d5` | 4 | 120 | career advancement and claim state |
| 222 | `tcompany_goals` | 4 | 240 | native simulation and serialized goal state |
| 223 | `tfrontage` | 15 | 300 | native Sim, accessState and production buildFence in Node against a frozen 7e906d8 copy of mapleaccess.js; no Safari or physical-device claim |
| 224 | `tgv01_elevator_goal` | 17 | 180 | native production methods, real two-floor and sweep-v1 dispatchers, production saveCode/prepareLoad in a vm; no rendered or physical-device claim |
| 225 | `tnewscenarios` | 7 | 240 | native headless Sim, production saveCode/prepareLoad in a vm, scenario panel HTML builder; no rendered or physical-device claim |
| 226 | `tgraduation_baseline` | 2 | 240 | native headless: the real 20-beat Maple tutorial completed through ordinary dispatches (tests/headless/gradrun.mjs); state digests recorded on master 8d19cf4 |
| 227 | `tcampus_turnover_cap` | 8 | 240 | native headless Sim: real endLease move-out and auction paths, staff/Owner automation, vendor booking, production saveCode/prepareLoad in a vm; no rendered or physical-device claim |
| 228 | `tscenario_op30` | 8 | 240 | native headless Sim; production game.transfer/game.acquire/prepareLoad/saveCode in a vm; act_loan, act_sbFunds; no rendered or physical-device claim |
| 229 | `tnewscenarios_bugfix` | 7 | 240 | native headless Sim and panel HTML (scenarioRulesHtml/holdLine/rushLine); ui.js scenario_end source check; no rendered or physical-device claim |
| 230 | `tscenario_kit` | 17 | 300 | native production methods and kit actions, production saveCode/prepareLoad in a vm; scripted players on fixed seeds; no rendered or physical-device claim |
| 231 | `tharborview` | 11 | 600 | native headless Sim and kit actions, production saveCode/prepareLoad in a vm, master ccc5cf2 export for old saves and byte-identity; no rendered or physical-device claim |
| 232 | `tunit_upgrades` | 7 | 300 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 233 | `tunit_upgrade_render_save` | 3 | 300 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 234 | `tunit_upgrade_review_fixes` | 5 | 300 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 235 | `tunit_upgrades_modes` | 6 | 900 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 236 | `tunit_lighting_display` | 6 | 1200 | native production methods and Three.js CPU meshes; DOM stubbed; no physical-device claim |
| 237 | `tunit_equipment_mobile` | 4 | 1200 | native production methods; DOM stubbed; production source/CSS text; no rendered or physical-device claim |
| 238 | `tsecurity_integrity` | 8 | 1200 | native production methods; DOM stubbed; production saveCode/prepareLoad in a vm; fd648bf export for theft timing and 10-day identity; no rendered or physical-device claim |
| 239 | `tkit_hvac_feedback` | 5 | 300 | native production methods, production saveCode/prepareLoad in a vm; fixed seeds; no rendered or physical-device claim |
| 240 | `tderived_freshness` | 4 | 300 | native production methods, production saveCode/prepareLoad in a vm; fixed seeds; no rendered or physical-device claim |
| 241 | `tkit_hvac_access` | 4 | 300 | native production methods, production saveCode/prepareLoad in a vm; fixed seeds; no rendered or physical-device claim |
| 242 | `tmobile_panels` | 6 | 900 | native production methods; DOM stubbed; production CSS text; no rendered or physical-device claim |
| 243 | `tct01_construction_price` | 11 | 600 | native production planner, payable and act_build charge; production saveCode/prepareLoad round trip; review table HTML from the production UI with DOM stubbed; 1cc84cf export for quote and charge identity; no rendered or physical-device cla… |
| 244 | `tmi2_corrections` | 11 | 300 | native production attentionItems/stripHtml/fullListHtml/collectionsHtml/dockSummary/onClick over a Maple save with synthetic display set-up; DOM stubbed; no rendered or physical-device claim |
| 245 | `tvt01_upstairs_door` | 8 | 300 | live new-game Maple (secured yard) via gradrun dispatches: Beat 13 wrong-facing 5x10 refused with no charge, coached and rotated placements green, beat completes; pre-correction door-into-wall unit kept, coach recovers to a free spot, save … |
| 246 | `tpx02c1_progression` | 12 | 300 | native production portfolioCareer/syncTier (main.js game object), companyGoals/claimCompanyGoal, sim.milestone, UI onEvent/pollProgress/renderCareerGoal/growthSheet/showCompanyGoals/renderScenario/renderComeback and kitEndHtml with DOM stub… |
| 247 | `tpx02c1_successor` | 3 | 300 | native production portfolioCareer/syncTier (main.js game object), companyGoals/claimCompanyGoal, UI hydrateProgress/pollProgress/renderCareerGoal/growthSheet/showCompanyGoals/onClick with DOM stubbed; no rendered or physical-device claim |
| 248 | `tpx02c2_results` | 12 | 300 | native production catalogueScenario/newGame/saveJSON/prepareLoad/applyLoad (main.js game object), Sim batch and poll capture, ensureScenarioResult/SCORE/recordScenarioResult, scenarioEndHtml and UI showScenarioEnd/closeModal/renderScenario … |
| 249 | `tpx02c3_selection` | 9 | 300 | native production scenariocatalog/scenarioselectui renderers, score functions (star-guide drift guard), UI showScenarios/showScenarioDetail/guardNew/showScenarioEnd with DOM stubbed, main.js newGame launches; records read-only; group 9 rech… |
| 250 | `tpx02d2_portfolio` | 20 | 1800 | native main.js company + portfolio.js derivations with UI renderers (DOM stubbed): purchase/transfer/sale reconciliation in cents, read-only render and sort, capital options (hold, restore, repay, acquire now/conditional/locked), excluded m… |
| 251 | `tpx02d3_pricing` | 20 | 900 | native main.js company with UI renderers (DOM stubbed): career-only scope and no default activation, read-only previews, Fill/Balanced/Premium decision matrix and bounded $5 steps, revalidated apply and stale refusal, legacy Manager bands u… |
| 252 | `tops01_reliability` | 6 | 300 | native main.js with UI renderers (DOM stubbed): c99f79d Starter Facility exit deadlock recording recovers by normal driving after the 30-minute stall rule (continuous movement, no teleport/removal), Day-211 company lane-claim standoff recor… |
| 253 | `trel02_designer_gate` | 12 | 300 | native Designer (DOM stubbed) and Sim: Designer Demolish and gate-removal commands journal the exact target without the transient review stamp and replay identically (Menu audit, reload, Undo); a 78b9b16 draft with a stale stamp resumes; li… |
| 254 | `tpx02d4_reinvestment` | 20 | 300 | native main.js game and UI handlers (DOM stubbed) from a public Business starter: development scope (Free Build, scenarios, lessons, tutorials, closed sites excluded), existing evidence thresholds per product and environment, absent product… |
| 255 | `ttr01_traffic_recovery` | 5 | 300 | native Sim from saves recorded on 2ddcf97 (released 550fbf2 locks the same way): the Custom Business Starter Day 93 public-drive lock of four departing cars clears by continuous driving once a car has been held RECOVER_MIN minutes, every ca… |

## Profile `historical`: 12 entries

| # | Id | Min PASS lines | Timeout s | Evidence |
|---:|---|---:|---:|---|
| 1 | `tcareer37_economy` |  |  |  |
| 2 | `tfeedback35_equivalence` |  |  |  |
| 3 | `tproperty_projects` |  |  |  |
| 4 | `treporting34_equivalence` |  |  |  |
| 5 | `trescue_operation` |  |  |  |
| 6 | `tthreefloor_parity` |  |  |  |
| 7 | `ttraffic_30day` |  |  |  |
| 8 | `tui38` |  |  |  |
| 9 | `tworking_yard` |  |  |  |
| 10 | `tyard_loop` |  |  |  |
| 11 | `tfinancing_layout` |  |  |  |
| 12 | `tfloor_context_sim_d84fb59` |  |  |  |

## Profile `stress`: 1 entries

| # | Id | Min PASS lines | Timeout s | Evidence |
|---:|---|---:|---:|---|
| 1 | `tfuzz` | 0 | 300 | 30 seeded native mode runs, 120 days each; not enjoyment/performance evidence |

## Profile `observations`: 1 entries

| # | Id | Min PASS lines | Timeout s | Evidence |
|---:|---|---:|---:|---|
| 1 | `climate-20day-observation` | 0 | 180 | Original seed/operator 20-day window; historical failed expectation remains data, not a required lease guarantee |
