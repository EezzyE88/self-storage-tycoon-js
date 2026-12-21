# Native test manifest

**Consolidation supplement:** The exact bug-fix manifest at [a08fd83](https://github.com/EezzyE88/self-storage-tycoon-js/blob/a08fd83cd95345c8a84fa5bed919d76f65e274d1/tests/headless/current-regressions.json) retains all 274 original entries unchanged and adds three suites (277 total). Historical, stress and observation profiles are unchanged. The original extraction below remains a dated baseline.

| Added suite | Min PASS | Timeout s | Evidence |
|---|---:|---:|---|
| `tbugfix_pass1` | 5 | 30 | Pass 1 bugfix regressions (sandbox goal None highlight, sticky launch bar ordering, title multi-line alignment, phone Desk height) |
| `tbugfix_pass2` | 5 | 30 | Pass 2 bugfix regressions (acq-facility block layout, pricing Manual header dedupe, staffing/pricing singular-plural grammar, requestMode button spacing) |
| `tbugfix_pass3` | 5 | 30 | Pass 3 bugfix regressions (Growth Operational stability pluralization, View a floor & vertical-review close alignment, Menu button stacking/alignment, Desk Locate button flex-shrink/padding) |

**Ownership documentation reconciliation | December 20, 2026 | gameplay baseline `e61b16db6c2b93391275836e05f29f2d8faf71cd` | tree `ba91d683532f84bf24753a28f76abc0963ab8641` | documentation-only, not integrated.**

Read-only extraction of [exact manifest](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/tests/headless/current-regressions.json), SHA-256 `0d36aebc04bc06efc4831653d1072b91a1fd12a7050991c0408e0dc8d118997e`. Counts are manifest entries, not new execution. Gate evidence is E-OWN-02. Exact commands, completion patterns, prerequisites, allowed notes and exclusions remain in source JSON. Earlier DOC-02 extraction remains recoverable in Git.

## Profile `current`: 274 entries

| # | ID | Min PASS | Timeout s | Evidence / blocked reason |
|---:|---|---:|---:|---|
| 1 | `townership_journey` | 4 | 60 | Real built stations, route-aware cart pickup and return, paused reload, bounded stock reroute, comparable recovery ordering and real porter return. |
| 2 | `townership_court` | 2 | 60 | Canopy construction, wet and dry bay choice, occupancy fallback, interior leasing, reload, traffic dirt and equal-priority cleaning order. |
| 3 | `townership_worksite` | 2 | 60 | Read-only staged drive-up construction, waiting precedence, all door directions, physical footprints, normal opening, charge, real lease and save restoration. |
| 4 | `townership_frontage` | 2 | 180 | Existing and ordered drive-aisle bank preview, natural additional-unit request, exact capex, no reservation or altered prospect count, story history and normal opening after reload. |
| 5 | `thygiene` | 2 | 30 | Boot script and CSP digest, font and gesture source contracts. Browser enforcement tested separately. |
| 6 | `townership` | 5 | 90 | GP-CAPITAL-01 controlled Starter decisions, pure quotes, constraints and two-site sale window reconciliation |
| 7 | `tmghub8` | 12 | 600 | Starter lease, rescheduled arrival, quiet daily equivalence, claims, staff coverage, stale terms, rollover, save and Pause, interior turnover and cart, replicated property contention. |
| 8 | `tmghub7` | 12 | 600 | Real starter visitor jobs, layout validation, labor and consent, transfer rollback and billing, reload and cart return, accelerated staff, 14-day unattended comparison to MG-HUB-6. |
| 9 | `tmghub6` | 12 | 600 | Native real starter move-out and rent requests, service priority, single settlement, cancellation, stale terms, Manager delegation, reload and 55 days of unattended pricing vs MG-HUB-5. |
| 10 | `tmghub2_moveout` | 11 | 600 | Native Sim: the MG-HUB-2 Immersive Move-Out Turnaround plan is read-only and deterministic from the real unit and move-out (size, access, climate, days vacant, tenancy length, facility cleanliness), never the sim RNG; leftovers to throw out appear only after a genuine tenant move-out of a still-vacant unit, derived from records the game already saves with no new save fields (auction clean-outs, re-leased, ready and seeded units, and a tampered record, have none); completion settles exactly once through mg01Finish; Leave refunds hours and the job resumes with the same plan; a saved claim is released on load and its token refused; hand-off to staff releases the claim and assigns a free Porter through delegateTask or returns the job to the queue; money, rent, RNG, clock and speed untouched, and only the cleanliness experience may change, by exactly the reported MG-HUB-2R reward; Pause-safe. No rendered claim. |
| 11 | `tmghub2r_reward` | 7 | 600 | Native Sim: MG-HUB-2R capped reputation reward with the owner-approved values: +0.03 cleanliness experience for a genuine move-out turnaround the Owner personally completes (mg01Finish), partial up to and never above 0.95, at most +0.06 in any rolling 30 game days (reopens on day 31), tenancy of at least one month (unknown tenancy gives nothing), exactly once; nothing for Leave, reload, repeat Finish, hand-off, staff or vendor completion, auction clean-outs or seeded jobs; no cash, ledger, rent, RNG or other experience change; the rolling-cap history state.mg01.rw persists across save/load, a save without it loads empty and malformed history is sanitized. No rendered claim. |
| 12 | `tmghub2s_elig` | 7 | 600 | Native Sim: MG-HUB-2S bounded eligibility review of the MG-HUB-2R reward: a same-day renovation (split or climate) that replaces a genuine move-out job is renovation-generated and earns nothing; tenancy comes only from the unit's own lease (its recorded start; MG-HUB-2T) and never from the customer account's since time (aged-out record, multi-unit customer, another lease's record); the rolling-cap history loses no legitimate in-window entry on load (partial amounts, same-day entries, boundary days, 24 small entries, future-dated junk); disposal authority and its wording are unchanged and limited to genuine vacated units. No rendered claim. |
| 13 | `tmghub2t_lease` | 6 | 600 | Native Sim: MG-HUB-2T lease-start tenancy for the move-out reward: the lease's own start day is recorded on its lease_closed event at close, so tenants already renting at game start qualify after a month; each unit of a multiple-unit customer uses its own lease (a new 10-day lease of an old customer does not qualify); under a month, unknown, future or malformed start gives nothing with the plain reason; the customer account since time is never used; the recorded start survives save/load mid-job and after close with settlement still exactly once; approved values, cap, ceiling, renovation exclusion and the unchanged leftovers plan are preserved. No rendered claim. |
| 14 | `tmghub2t_shim` | 4 | 600 | Native Sim against an export of master df40703: with the MG-HUB-2T legacy shim off, the only differences from df40703 over three 60-day scripted runs (Owner, Porter, an auction close) are events[].start on non-auction lease_closed records; with the shim on the full state is byte-identical to df40703; the shim removes nothing else and restores endLease. Justifies the one-line shim import added to 13 historical byte-identity tests. No rendered claim. |
| 15 | `tmghub4_maint` | 15 | 900 | Native Sim, unshimmed (MG-HUB-4 Maintenance Service on): MG-07 roll-up door wear per open/close cycle with rain and heavy-use drivers, jams found only by the unit's own tenant on a routine access visit (hash chance growing with wear, no RNG draw, never in guided play, at most 2 open and one new per 6 days per property); a jammed door turns routine visits away, forces move-ins/outs slowly and costs the tenant 0.02 satisfaction a day up to 0.10; natural routes on fresh games for a door jam (Sandbox / Business / Starter), a worn gate keypad (MG-08), a degraded light (MG-09) and an elevator (freightlift, diagnosis then vendor); the hands-on claim is exclusive, books Owner hours once, settles once through finishTask with no cash, reputation, RNG or clock change and leaves the same state as the normal Owner path; Leave and reload release and refund; finish revalidates power, fault, construction, target and token; unpowered healthy gates, lights and elevators get a power message instead of a useless repair job; the Owner preventive-service loophole is closed (quick service under pressure); capacity, takeover, save round-trip and occupancy changes. No rendered claim. |
| 16 | `tmghub5r3_leasing` | 10 | 900 | Native Sim: MG-HUB-5R3 The Art of Leasing (MG-03 consultation, MG-04 tour and sales conversation) as an Owner takeover of one genuine counter prospect: registry (25 IDs; MG-03/MG-04 live); quoted price rechecked before signing (a changed ask is refused with no draw, requote signs at exactly the quote); one conversion score (Sim.leaseChance) for the counter decision and the consultation, settling penalty kept; suitability (within one size of the need, ready, not leased) at tour, quote and signing; GDD 26 two-bedroom need compared with the offered unit (cramped consequence); takeover before or during the Owner's service holds that service, books counter minutes once, hand-back returns it to normal service; tour precedes quote; exactly-once settlement; save/load mid-flow; Pause. No rendered claim. |
| 17 | `tmghub5r3_r1r2_carryover` | 11 | 900 | Native Sim: every assertion of the inherited MG-HUB-5R1 and MG-HUB-5R2 leasing tests (R1.1-R1.5, R2.1-R2.6) carried over one-to-one against the corrected leasing API (R1.4 follows R2: every genuine prospect counted exactly once). No rendered claim. |
| 18 | `tmghub5r3_identity` | 3 | 900 | Native Sim against an export of released master 5b15471: with the leasing consultation never started, Sandbox/Business/Starter (45 days) and two Maple games (30 days) are byte-identical to 5b15471 in whole saved state every day. No rendered claim. |
| 19 | `tmghub4_shim` | 3 | 900 | Native Sim against an export of master 721c7a4: with the MG-HUB-4 legacy shim on (maintenance changes off) the full state is byte-identical to 721c7a4 after four scripted 120-day runs (Maple 17, 5150 with a Porter, 23; fresh Sandbox / Business / Starter); with it off every run matches 721c7a4 hour by hour, door records aside, until the first MG-HUB-4 event (a door jam on days 67-85); the shim is one exported switch and restores it. Justifies the one-line shim import added to 19 historical byte-identity / fixed-trajectory tests. No rendered claim. |
| 20 | `tgpms01_milestone` | 9 | 600 | native production portfolioCareer/syncTier/saveJSON (main.js game object), recordCareerCrossing/companyGoals, careerrecord.js, UI showPendingCareerMoment/showCareerMoment/showCareerStory/growthSheet/pauseForPopup/resumePopup with DOM stubbed; real sandbox, Free Build, Maple tutorial and Career-mode sims; byte-identical twin runs with and without recognition; no rendered or physical-device claim |
| 21 | `tmghub3_lostkey` | 13 | 600 | Native Sim, unshimmed (lost-key generation on): MG-02 Lost-Key Service requests arise only from a genuine routine access visit of the unit's own tenant (natural route: fresh Sandbox / Business / Starter, Day 5, Unit 1016), never in guided play, one at a time, not the same lease within 90 days, with no RNG draw; overlocked, past-due, ended, moving-out, vacant and mismatched targets are refused; booking makes one 0.5h Owner/Tech job with no vendor or fee; the hands-on claim is exclusive (MG-10 cannot release or finish it), books Owner hours once, settles exactly once through finishTask with no cash, reputation, RNG or clock change and leaves the same lockout state as Send Owner or a Tech; Leave, reload and mid-job request changes release the claim with hours refunded; the sweep withdraws stale jobs; no save field until the first lockout. No rendered claim. |
| 22 | `tmghub3_shim` | 3 | 600 | Native Sim against an export of master 07a62bb: with the MG-HUB-3 legacy shim on (lost-key generation off) the full state is byte-identical to 07a62bb after four scripted runs (Maple 17, 5150 with a Porter, 23 for 60 days; fresh Sandbox / Business / Starter for 45 days); with it off every run matches 07a62bb hour by hour until the first lost-key report; the shim is one exported switch and restores it. Justifies the one-line shim import added to 26 historical byte-identity / fixed-trajectory tests. No rendered claim. |
| 23 | `tmghub1_hub` | 13 | 600 | Native Sim: the Activity Hub registry holds all 25 D-03 catalogue IDs in order (MG-01 and MG-10 live); MG-10 Cart Roundup claims only genuine, available stray-cart jobs with Owner hours and a route, never in the tutorial or a lesson; the claim is exclusive (Send Owner, delegation, vendors and Porters refused) and books the job's hours as Send Owner; leave returns the job and cart unchanged with hours refunded; a saved claim is released on load and when the Owner leaves; completion settles exactly once through finishTask (cart home and repaired, work report) across three seeds, with money, rent, RNG, reputation and the clock untouched; tokens from another property or a finished job are refused; save/reload continues identically; Porter cart recovery and its policy are unchanged; every stray cart and corral is reachable on SST's walk graph with a cart; MG-HUB-1R1 vibration preference defaults on, can be turned off, normalizes stored values and is never saved with a property; a cart job the Owner picked up but has not started can be taken over by hand with hours booked once, while Porter-held and started jobs stay refused. No rendered claim. |
| 24 | `tgp12_refinement` | 10 | 900 | Native Sim: management decisions can be set aside (Not now) for a 30-day review interval, return early on material change (a new size sells out or the measure doubles) and can be brought back; acting on one (rent review, building units, credit repayment, upstairs pricing switch) is recognised and rests it; the monthly report counts only new decisions; lifecycle state saves, reloads and continues identically and works while paused; the reported Go Vertical seed 5150 upstairs-discount second-lift loss now wins under GV-02; the Maple Turnaround card matches its real start. |
| 25 | `tgp11_management` | 12 | 900 | Native Sim: monthly review explains cash in/out, construction and loan flows, available cash and why lease rent changed, recorded and saved; at most three read-only management decisions (rent review, sold-out growth, loan prepayment, upstairs pricing) only when real and suppressed by tutorial, creative and standing policies; Maple settled-demand and scenario market notes; opt-in standing answers for move-out and sizing requests act once per tenant through the existing actions with the default unchanged; upstairs units keep the accepted ground-floor rent and convenience factor by default, with the market's upper-floor discount as a saved opt-in that caps quotes, rent reviews and lease proposals; Cedar access priority instead of preparation; save/reload continues identically. |
| 26 | `tgp10_immersion` | 7 | 600 | CPU renderer scene construction (no rendered/GPU claim): five new scenario settings off the parcel with an open foreground, no shadow draws, bounded batches, deterministic, distinct and derived from the scenario id; default backdrop groves with no far scatter; listing tree species and the Willow creek; land-tinted haze and windows lit only after dark; property name on the office board and building sign; OPEN/CLOSED sign and evening glow from counter hours and opening, read-only; every 4aee584 static mesh and pickable object still built. |
| 27 | `tgp09_scenario_career` | 8 | 900 | Production main.js company in a VM: four ordinary listings offered together at their own prices against the accepted Oak Ridge day price; previews read-only and Pause-safe; each purchase delivers exactly the reviewed tenancy, rent, preparation, repairs and gate condition; out-of-order purchases, owned listings refused, no-site calls keep the accepted order; Oak Ridge, Juniper and catalogue Vertical/Climate starts byte-identical to 749dea1; save/reload continues identically; the Growth decision compares listings without picking one; per-run Vertical/Climate starting conditions; unmet goals never display as their target. |
| 28 | `tgp08_daily_ops` | 10 | 600 | Native Sim: today's priorities are read-only (Pause-safe) and rank access failures, owner decisions, legal collection dates, preparation shoppers asked for, wear before failure (Owner-coverable without a Tech; HVAC/elevator Tech-only, never vendor-escalated), sold-out sizes priced near market, late accounts and idle paid staff, each with one existing action; the Manager's daily round acts only inside its remit at 9 AM and 2 PM, charges its own minutes once per round and stops when its policy is off; tenant service requests arise only from a real fixable fault, answers set job priority and tenant satisfaction, cooldown holds, a Clerk answers routine ones, none in the tutorial; move-out reasons follow the hazard factors without a random draw; team load measures minutes against paid hours; property pulse and company attention carry only failures and legal dates; save/reload continues identically. |
| 29 | `tgp07_seasons` | 9 | 600 | Native Sim, seasons model and CPU renderer: calendar; established daily rain chain kept outside open-market play and its 17.9% yearly wet share kept in every region; regional kinds stay in the saved wet/dry class; per-size seasonal mix, visit curve and climate share preserve annual means; GP-07R1 weather moves no demand: storms leave walk-in, online and visit counts unchanged and only delay arrivals past the storm, with storm stories the next day and no catch-up; open-market saves keep only the storm flags and drop an earlier backlog; save/reload continues identically; tutorial and scenarios unshaped; reasons never saved; presentation never mutates the simulation under Pause; daylight, fog bounds, snow, foliage and umbrellas. |
| 30 | `tgp06r1` | 4 | 120 | Multi-property development funding, exact cents and reserves, stale review rejection, paired ledger and save-state reconstruction. |
| 31 | `tgp06` | 4 | 120 | Read-only recurring finance, endgame capacity and bounded routine visits. |
| 32 | `tgp05` | 4 | 120 | Bounded career demand, staffing and access diagnostics, and vacancy planning for separate ambitions. |
| 33 | `tgp04` | 3 | 120 | Reviewed surplus transfers, exact cents and reserves, stale quotes, acquisition funding and separate career ambitions. |
| 34 | `tgp03` | 3 | 120 | Bounded freight pickup, priority and capacity, comparable operating results, recorded principal and reserve review. |
| 35 | `tgp02` | 6 | 360 | Native staged building, refusal, save restoration, affordability and demand, working freight redundancy, paired 185-unit simulations and existing ambitions. Rendered browser evidence separate. |
| 36 | `tgp01` | 5 | 120 | Current career eligibility, thresholds, demand, milestones, loan review, full amortization and state serialization. |
| 37 | `tpx02a_trust` | 9 | 120 | Late own-write and cross-writer conflict, save status, tutorial guidance and map picking |
| 38 | `tbf02_traffic` | 8 | 240 | Exact five-floor standard-gate Day 30 replay, production save load and Pause, mixed departure clearance for two orientations and three widths |
| 39 | `tbf01_designer` | 1 | 240 | Removal review replay, draft recovery, undo, scenario save and game reload |
| 40 | `tbf01_corral` | 1 | 240 | Parcel boundary and legal Cart Corral placement |
| 41 | `tbf01_traffic` | 1 | 240 | Compact head-on turn and seeded demand with standard and split controls |
| 42 | `tbf01_elevator` | 1 | 240 | Occupied elevator rescue, cart and state continuity through faults and reload |
| 43 | `tgate_pricing` | 6 | 120 | Width-specific gate quote, display, charge, stored refunds and scenario affordability |
| 44 | `tfivefloor` | 5 | 180 | Five-floor native construction, phased expansion, cart journeys, elevator capacity and paired economy |
| 45 | `tdesigner` | 19 | 120 | Integrated authoring, isolated saves, construction replay and real matched rent sensitivity |
| 46 | `tsdk01` | 5 | 120 | SDK generators, exact catalogue replay, paid office expansion, gate spans and save parity |
| 47 | `tarchitectural_buildout` | 6 | 400 | Operating buildout openings and funded wins across strategies and seeds |
| 48 | `tredevelopment_yards` | 4 | 240 | Storm and Chain traffic, public access and funded expansion |
| 49 | `tfo1` | 9 | 180 | FO-1 isolated native qualification |
| 50 | `tfo1_traffic` | 9 | 180 | FO-1 isolated native qualification |
| 51 | `tfo1_render` | 8 | 180 | FO-1 isolated native qualification |
| 52 | `tpi03a` | 17 | 180 | Native valuation, company settlement, save and goal paths; UI is stubbed |
| 53 | `tsave_name` | 8 | 180 | See source manifest |
| 54 | `tpreservation_chain` | 4 | 180 | immutable Git objects, complete-file inverse checks and negative undeclared-source probes; no gameplay or device qualification |
| 55 | `tfinancial_context` | 14 | 180 | actual current UI review handlers and unchanged engine; historical exact-byte normalization checked separately; no rendered-device claim |
| 56 | `tads` | 10 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 57 | `tambient39` | 9 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 58 | `tart_design` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 59 | `taudio38` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 60 | `tblueprint` | 26 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 61 | `tbplus` | 21 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 62 | `tbplus_payback` | 0 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 63 | `tbplus_scenarios` | 0 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 64 | `tbugs` | 9 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 65 | `tbuildability` | 42 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 66 | `tbuildability_save` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 67 | `tc23_crash_repairs` | 8 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 68 | `tc24_requests` | 53 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 69 | `tc27_availability` | 8 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 70 | `tc29_climate_bubbles` | 10 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 71 | `tcalm` | 5 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 72 | `tcancellation` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 73 | `tcapacity` | 15 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 74 | `tcareer37` | 18 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 75 | `tcareer_hud` | 6 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 76 | `tclock24` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 77 | `tcoach_floor_selection` | 14 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 78 | `tcomeback36` | 19 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 79 | `tcomeback36_save` | 4 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 80 | `tcedar_creek` | 14 | 240 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 81 | `tcedar_creek_save` | 4 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 82 | `tcedar_driveway` | 8 | 180 | native UI methods over a stubbed DOM and renderer; rendered taps are covered by separate Playwright reruns; no physical-device claim |
| 83 | `tcedar_recovery` | 8 | 180 | native UI methods over a stubbed DOM; display-only recovery progress from financialPosition; rendered layout covered by separate Playwright reruns; no physical-device claim |
| 84 | `tcomplaint_capacity` | 11 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 85 | `tcomplaint_hardening` | 33 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 86 | `tcomplaints` | 38 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 87 | `tcontrol_access` | 8 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 88 | `tdelegation` | 13 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 89 | `tdisplay_repair` | 6 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 90 | `tfeedback35` | 16 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 91 | `tfeedback_interactions` | 16 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 92 | `tfin` | 5 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 93 | `tfinal_repairs` | 14 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 94 | `tfinancial_trust` | 9 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 95 | `tfloor_context` | 13 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 96 | `tfloor_view` | 2 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 97 | `tfollowup_repairs` | 8 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 98 | `tgestures` | 13 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 99 | `tguidance_banner` | 7 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 100 | `tinvestment_guidance` | 19 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 101 | `tlayout_hierarchy` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 102 | `tmanagement` | 10 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 103 | `tmenu_touch` | 8 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 104 | `toccupancy_proposal_polish` | 10 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 105 | `topenhouse` | 2 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 106 | `topenhouse_qa` | 7 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 107 | `towner_auto_repairs` | 2 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 108 | `tpause_policy` | 13 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 109 | `tperformance` | 11 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 110 | `tproperty_projects_save` | 5 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 111 | `tproperty_projects_ui` | 9 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 112 | `treporting34` | 16 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 113 | `trescue_operation_save` | 5 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 114 | `treserve_wait` | 7 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 115 | `treserve_wait_action_css` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 116 | `treserve_wait_continuity` | 4 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 117 | `treview_space` | 4 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 118 | `tsandbox` | 20 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 119 | `tsandbox_build_pause` | 16 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 120 | `tsave_recovery` | 14 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 121 | `tsection32` | 9 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 122 | `tsoft_audio` | 33 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 123 | `tstafffirst` | 32 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 124 | `tstaffing_compare` | 11 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 125 | `tstartup_graphics` | 3 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 126 | `tstatus_hierarchy` | 23 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 127 | `tsystems` | 16 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 128 | `tprotected_files` | 3 | 60 | sha256 of save and money source files against announced fingerprints; no behavior or device claim |
| 129 | `tthreefloor` | 12 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 130 | `tthreefloor_hardening` | 15 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 131 | `tthreefloor_journeys` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 132 | `tthreefloor_save` | 19 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 133 | `ttraffic_delegation` | 20 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 134 | `ttraffic_delegation_save` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 135 | `ttutorial_guidance` | 6 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 136 | `tunitnumbering` | 9 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 137 | `tunitnumbering_parity` | 14 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 138 | `tunitnumbering_vertical_legacy` | 5 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 139 | `tvisual30` | 9 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 140 | `tvisual31` | 10 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 141 | `twhole_game_art` | 11 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 142 | `tworking_yard_save` | 1 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 143 | `tyard41` | 2 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 144 | `tyard_loop_repairs` | 4 | 180 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 145 | `tart_refinement` | 6 | 180 | native current behavior; maintained fixture/assertion mapping in docs/TEST-MAINTENANCE.md |
| 146 | `tcandidate22` | 28 | 180 | native current behavior; maintained fixture/assertion mapping in docs/TEST-MAINTENANCE.md |
| 147 | `tmaple_pricing_stop` | 6 | 180 | native current behavior: real Maple tutorial to Beat 5, stubbed UI states, twin-sim state purity |
| 148 | `trepair_tap_shield` | 6 | 300 | native current behavior: real Maple tutorial to the repair beat, stubbed renderer, real UI.updateBubbles |
| 149 | `thire_section_fold` | 6 | 180 | native resolveStep/guideTarget over a stubbed DOM; rendered taps are covered by separate Playwright reruns |
| 150 | `tsecurity_off_compact` | 5 | 180 | native resolveStep/guideTarget over a stubbed DOM; rendered taps are covered by separate Playwright reruns |
| 151 | `tcampaign_state` | 11 | 300 | native current behavior: id helpers, save migration matrix, real Maple tutorial to graduation with and without the id path, mid-beat save/reload |
| 152 | `treview_hold` | 13 | 300 | native current behavior: hold predicate, frozen expiry/age, cap ordering, save/reload, release at lesson end, tutorial skip and graduation, chapter release with stale retirement, Manager handling, Office decisions row |
| 153 | `tgraduation_pause` | 17 | 300 | native current behavior: graduation entered at 1x/2x/4x, run speeds held at Pause on the card, Finish keeps time paused with no restored speed (sim and production UI popup path), manual Pause, held reviews released only after Finish, reload on the card, graduated/sentinel saves, skip cleanup, graduation reached with the Operate panel open |
| 154 | `tact1` | 12 | 300 | native current behavior: real Maple tutorial through Act I, sim tutorial ticks, production UI card/speed/popup paths over a stubbed DOM, save/reload |
| 155 | `tact2` | 18 | 600 | native current behavior: real Maple tutorial through Act II, sim tutorial ticks, production UI jumpSection over a stubbed DOM, save/reload |
| 156 | `tact3` | 23 | 900 | native current behavior: real Maple tutorial Act III beats over sim tutorial ticks with stubbed UI states, save/reload |
| 157 | `tact4` | 15 | 900 | native current behavior: the ordinary Day 18 Act III break replayed from a recorded coach-follow run, sim tutorial ticks with stubbed UI states, real Go Vertical and build actions, save/reload |
| 158 | `tact4_render` | 6 | 900 | production renderTut()/showVertical() markup on the ordinary Day 18 Act III break replay, with the shipped stylesheet rules; browser geometry checked separately (rendered walk) |
| 159 | `tact4b` | 15 | 900 | native current behavior: the ordinary Day 18 Act III break replayed through Beat 13 into Beat 14, sim tutorial ticks with the real collections ladder (billLease) under forced and seeded draws, save/reload, production tutorialText |
| 160 | `tact4c` | 13 | 900 | native current behavior: the ordinary Day 18 Act III break replayed through Beats 13-14 into Beat 15, production renderTut()/showFinancingReview() markup and click path, sim tutorial ticks, save/reload |
| 161 | `tact4_light` | 12 | 900 | native current behavior: the ordinary Day 18 Act III break replayed into Beat 13, real Go Vertical, hallway and light builds, sim tutorial ticks with stubbed UI states, save/reload |
| 162 | `tsuggest_order` | 5 | 600 | native current behavior: real planning and production renderActionBar markup on disposable Maple fixtures, real Act I coach plan and click handlers |
| 163 | `tup_route_quote` | 5 | 900 | native current behavior: upRouteQuote against an independent stepped dry run (actual charges, construction run in game minutes) on the Day 18 break, after Beat 13, mirrored Maple and a post-graduation state |
| 164 | `tlesson_offer_gate` | 17 | 600 | native current behavior: graduated Maple with the Act III climate set built through normal build actions, sim polls/ticks, save/load round trip, production renderTut/onClick over a stubbed DOM (not Safari) |
| 165 | `tsection_menu_ring` | 10 | 180 | native UI methods over a stubbed DOM plus stylesheet source; rendered taps are covered by separate Playwright reruns |
| 166 | `tclimate33` | 19 | 180 | native current behavior; maintained fixture/assertion mapping in docs/TEST-MAINTENANCE.md |
| 167 | `tproperty_ui` | 22 | 180 | native current behavior; maintained fixture/assertion mapping in docs/TEST-MAINTENANCE.md |
| 168 | `treview_repairs` | 14 | 180 | native current behavior; maintained fixture/assertion mapping in docs/TEST-MAINTENANCE.md |
| 169 | `tyard40` | 11 | 180 | native current behavior; maintained fixture/assertion mapping in docs/TEST-MAINTENANCE.md |
| 170 | `tfix` | 11 | 180 | native current behavior; maintained fixture/assertion mapping in docs/TEST-MAINTENANCE.md |
| 171 | `tcurrent_runner` | 1 | 180 | 12 real child-process/aggregate contract tests; not game acceptance |
| 172 | `tdoorway_jambs` | 2 | 180 | production methods and CPU scene graph; no browser or device claim |
| 173 | `tva01_presentation` | 3 | 180 | presentation preferences, stubbed WebAudio routing and CPU scene graph isolation; no browser, audio hardware or device claim |
| 174 | `tva01r1_premium` | 4 | 180 | premium geometry builder integrity and presentation-layer source isolation; no browser, performance or device claim |
| 175 | `treserve_wait_fast` | 9 | 180 | production methods and CPU scene graph; no browser or device claim |
| 176 | `tsandbox_reserve_fast` | 16 | 180 | production methods and CPU scene graph; no browser or device claim |
| 177 | `tplacement_bf` | 75 | 180 | real planning and UI handlers; disposable native fixtures only; rendered phone layouts and physical Safari not established |
| 178 | `tpaused_autosave` | 14 | 180 | production game/UI save paths and localStorage double; no abrupt-browser or physical-device claim |
| 179 | `tdurable_checkpoint` | 17 | 180 | production adapter lifecycle, real game save/replace/clear handlers over a controlled commit model; actual process-kill verification separately required |
| 180 | `tshort_screen_review` | 4 | 60 | actual production review and financialPosition; controlled disposable fixtures; browser geometry checked separately |
| 181 | `tacquisition_affordability` | 4 | 90 | current production offers/UI handlers/acquisition engine; controlled fixtures and stub DOM; browser evidence separate |
| 182 | `tfacility_preview` | 6 | 90 | current production game.buildFacility/facilityPreview/acquire in a VM; controlled fixtures; preview = purchase state, determinism, source nonmutation; rendered checks separate |
| 183 | `tfacility_guidance` | 9 | 90 | current production UI acquisitions row, purchase review and Operator career with main.js game in a VM; stub DOM; rendered checks separate |
| 184 | `tfirst_gate_guidance` | 8 | 90 | actual acquisition, production UI handlers and gate planning with stub DOM; SL-1/FCPR D4 retired the suggested front-row gate preview, so the groups check the retirement, the SL-1 still-needed list and ordinary gate placement; rendered checks separate |
| 185 | `tborrowing_settle` | 12 | 180 | version-B native methods and controlled input; no physical-device claim |
| 186 | `ttransaction_safety` | 8 | 180 | production handlers, in-memory companies, exact inverse preservation and financial categories; no rendered-device claim |
| 187 | `tkeypad_cancel_ui` | 8 | 60 | production inspector, click handler, refund confirmation and dispatch with disposable state; no rendered-device claim |
| 188 | `tunfinished_demolition` | 11 | 60 | production planning/dispatch, disposable construction and save fixtures; exact refusal preservation, refunds and references; no rendered-device claim |
| 189 | `tplaceable_contract` | 6 | 180 | native production simulation and UI contract methods with disposable fixtures; no rendered-device claim |
| 190 | `tgate_stage2a` | 16 | 180 | native production migration/save state with disposable legacy and new-format raw/compressed fixtures; no rendered-device claim |
| 191 | `tgate_stage3a` | 11 | 180 | native production routing with disposable synthetic two-/three-gate fixtures and real raw/compressed save codecs; no normal-save, rendered-device or player-placement claim |
| 192 | `tgate_stage3b1` | 12 | 180 | native production customer/gate lifecycle with disposable synthetic two-gate fixtures and real raw/compressed save codecs; no normal-save, live-reroute, player-placement or rendered-device claim |
| 193 | `tgate_stage3b2a` | 11 | 180 | native production customer/gate lifecycle with disposable synthetic two-gate fixtures and real raw/compressed save codecs; no normal-save, serving-handoff, mid-trip reroute, player-placement or rendered-device claim |
| 194 | `tgate_stage4a` | 5 | 180 | native player-build planning/commit, routing/reroute and production save codecs with disposable fixtures; rendered phone and physical Safari qualification separate |
| 195 | `tgate_removal` | 12 | 180 | native production access/removal, save codecs and disposable UI; rendered phone and physical Safari qualification separate |
| 196 | `towner_task_idempotent` | 28 | 180 | native production methods; no physical-device claim |
| 197 | `tbuild_identity` | 54 | 120 | native parser and saveMeta structure; no rendered or physical-device claim |
| 198 | `tpages_stamp` | 37 | 120 | native parser, stamp writer and site assembly; no live Pages deploy or physical-device claim |
| 199 | `tinvestment_progress` | 9 | 180 | native read-only Investment Progress calculation and copy, tutorial card bodies, graduation Pause/transition timing and Business sheet HTML; no rendered or physical-device claim |
| 200 | `tcamera_save` | 7 | 180 | native production saveJSON/prepareLoad/applyLoad/attach in a vm with spies and the real Renderer camera methods; no rendered or physical-device claim |
| 201 | `tifm01a_elevator_access` | 11 | 300 | native Sim (Go Vertical two-floor fixture, instant setup) plus UI prototype methods objSheet/blockingElevator/onEvent; no rendered or physical-device claim |
| 202 | `tifm01a_notice_visibility` | 13 | 180 | UI prototype toast/holdNotice/flushNotice/onEvent with a stub DOM, clock and banner; no rendered or physical-device claim |
| 203 | `tlabel_consistency` | 2 | 120 | native tutorial beat labels and Business sheet HTML; no rendered or physical-device claim |
| 204 | `tscenario_rules_save` | 3 | 180 | native production saveCode/prepareLoad in a vm with real scenarios and goalMet; no rendered or physical-device claim |
| 205 | `tinvestment_checkin` | 8 | 120 | native derived per-property construction group, lease totals, mixed product, demand windows, no state writes |
| 206 | `tinvestment_results_pi01c` | 20 | 180 | native real-Sim record retention (pending orders, pruning, cancellations, surviving completed groups), build, lease, billing, collections, auction, loan, Company Goal credit, cancellation, removal, renovation, vertical fit-out, two properties and production save code |
| 207 | `tsb1_opening_guide` | 18 | 180 | native real-Sim empty-lot Business Sandbox built line (gate), drive, public Parking, public office and units through dispatch; full office position/rotation scans at each stage; production save JSON round trip |
| 208 | `tsb1_correction` | 11 | 180 | native real-Sim empty-lot Business Sandbox through dispatch, including reviewed Parking removals and disconnected/connected pending Parking |
| 209 | `tsecurity_line` | 23 | 600 | native real-Sim empty-lot Business Sandbox through dispatch; routing graphs flood-filled with production vehNbr/pedNbr; 10-day runs |
| 210 | `tsecurity_line_order` | 9 | 600 | native real-Sim through dispatch; 30-day runs |
| 211 | `tsecurity_line_equiv` | 14 | 600 | saves, graph digests and 30-day daily state traces generated from the abaf108 tree by tests/fixtures/sl1/gen_abaf108_equiv.mjs, compared with the current build |
| 212 | `tregulations` | 6 | 600 | sweep of every construction tool over 9 fixtures with production plan()/planCore() |
| 213 | `tpricing_guidance` | 11 | 120 | native reworded saved price advice, stored report immutability, per-size 30-day activity counts, no state/Pause/RNG writes |
| 214 | `trn01_notice` | 19 | 120 | native Sim rent notice, billing, customer response, delinquency/expiry, forecast, save/Pause, account independence |
| 215 | `trn01_save` | 5 | 120 | real game saveJSON, compressed and raw saveCode, prepareLoad/applyLoad with RN-01 notices, legacy optional fields, Pause and exact-once financial batch |
| 216 | `tmg01_moveout` | 11 | 120 | native Sim make-ready jobs, Porter/Owner/vendor/delegation refusal, work report and Owner capacity, economy/RNG/Pause unchanged |
| 217 | `tmg01_save` | 3 | 120 | real game saveJSON, raw and compressed saveCode, prepareLoad/applyLoad, two-property company, legacy save |
| 218 | `tgrowth_review` | 6 | 60 | native Sim and retained Day 91 Maple fixtures |
| 219 | `tcareer_opportunity` | 10 | 120 | native Sim natural graduated Maple demand, real UI Growth card and Explore build, production saveJSON/saveCode/prepareLoad/applyLoad, buildFacility and switchProperty, 10-day state parity |
| 220 | `tplacement_visibility` | 6 | 180 | native Sim natural Career/Comeback evidence, real UI recommendation previews and review render, CPU renderer camera math with stubbed panel measurements |
| 221 | `tuniversal_remove` | 13 | 180 | See source manifest |
| 222 | `tremove_successor_d1d2` | 4 | 180 | native Sim builds, production UI pickAt/removalActions/showRemoval/confirmRemoval through the transaction fixture |
| 223 | `tremove_successor_d3` | 4 | 180 | native Sim plan/remove on a 2-floor shell with hallways, production UI replan/removalActions through the transaction fixture |
| 224 | `toffice_fitout` | 5 | 180 | native production renderer scene construction; GPU/Canvas/DOM stubbed; no physical-device claim |
| 225 | `tsupplies_basket` | 9 | 180 | native Sim and UI.officePanelHtml in Node; no renderer, Safari or physical-device claim |
| 226 | `tretail_core` | 15 | 900 | native Sim, retail module, shop UI HTML and production saveCode/prepareLoad in a vm; master 2603974 export for no-shop identity; no rendered, Safari or physical-device claim |
| 227 | `tcap1_office_minutes` | 8 | 900 | native Sim, officePanelState, production saveCode/prepareLoad in a vm; A1 c165ef1 export for attribution; no rendered, Safari or physical-device claim |
| 228 | `tretail_a2` | 13 | 1200 | native Sim, retail and retail-visit modules, shop UI HTML and production saveCode/prepareLoad in a vm; CAP-1 2d765a0 export for no-shop identity; no rendered, Safari or physical-device claim |
| 229 | `tretail_a3` | 9 | 1500 | native Sim, shop floor geometry, production renderer scene graph (GPU/Canvas stubbed), shop UI HTML and click handler, production saveCode/prepareLoad in a vm; A2 13e7030 export for identity; no rendered, Safari or physical-device claim |
| 230 | `tretail_a4` | 9 | 900 | native Sim, retail module, economics views, shop UI HTML and production saveCode/prepareLoad in a vm; protected data.js hash checked; no rendered, Safari or physical-device claim |
| 231 | `tretail_a5` | 8 | 1500 | native Sim, retail module, shop UI HTML and production saveCode/prepareLoad in a vm; no rendered, Safari or physical-device claim |
| 232 | `tretail_a6` | 10 | 1800 | native Sim, retail module, shop UI HTML and production saveCode/prepareLoad in a vm; no rendered, Safari or physical-device claim |
| 233 | `tocs07a_admin_ledger` | 8 | 1200 | native Sim, adminwork module, economics and office panel views, production saveCode/prepareLoad in a vm; accepted A6 cd6b859 export for lockstep identity; protected file hashes checked; no rendered, Safari or physical-device claim |
| 234 | `tocs07c_delegation` | 5 | 120 | See source manifest |
| 235 | `tocs07d1_relocation` | 10 | 120 | production game methods in VM and native Sim; rendered and economic comparisons run separately |
| 236 | `tocs07b_presentation` | 4 | 120 | See source manifest |
| 237 | `tocs07b_correction` | 3 | 120 | See source manifest |
| 238 | `tocs07b_property_walks` | 8 | 1500 | native Sim, walks module, production saveCode/prepareLoad in a vm; accepted 07A 151da2e export for lockstep identity and fault-to-task timing; protected file hashes checked; no rendered, Safari or physical-device claim |
| 239 | `tcomplaint_reload` | 4 | 600 | native Sim and production saveCode/prepareLoad in a vm; no rendered or physical-device claim |
| 240 | `tpx02d5` | 4 | 120 | career advancement and claim state |
| 241 | `tcompany_goals` | 4 | 240 | native simulation and serialized goal state |
| 242 | `tfrontage` | 15 | 300 | native Sim, accessState and production buildFence in Node against a frozen 7e906d8 copy of mapleaccess.js; no Safari or physical-device claim |
| 243 | `tgv01_elevator_goal` | 17 | 180 | native production methods, real two-floor and sweep-v1 dispatchers, production saveCode/prepareLoad in a vm; no rendered or physical-device claim |
| 244 | `tnewscenarios` | 7 | 240 | native headless Sim, production saveCode/prepareLoad in a vm, scenario panel HTML builder; no rendered or physical-device claim |
| 245 | `tgraduation_baseline` | 2 | 240 | native headless: the real 20-beat Maple tutorial completed through ordinary dispatches (tests/headless/gradrun.mjs); state digests recorded on master 8d19cf4 |
| 246 | `tcampus_turnover_cap` | 8 | 240 | native headless Sim: real endLease move-out and auction paths, staff/Owner automation, vendor booking, production saveCode/prepareLoad in a vm; no rendered or physical-device claim |
| 247 | `tscenario_op30` | 8 | 240 | native headless Sim; production game.transfer/game.acquire/prepareLoad/saveCode in a vm; act_loan, act_sbFunds; no rendered or physical-device claim |
| 248 | `tnewscenarios_bugfix` | 7 | 240 | native headless Sim and panel HTML (scenarioRulesHtml/holdLine/rushLine); ui.js scenario_end source check; no rendered or physical-device claim |
| 249 | `tscenario_kit` | 17 | 300 | native production methods and kit actions, production saveCode/prepareLoad in a vm; scripted players on fixed seeds; no rendered or physical-device claim |
| 250 | `tharborview` | 11 | 600 | native headless Sim and kit actions, production saveCode/prepareLoad in a vm, master ccc5cf2 export for old saves and byte-identity; no rendered or physical-device claim |
| 251 | `tunit_upgrades` | 7 | 300 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 252 | `tunit_upgrade_render_save` | 3 | 300 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 253 | `tunit_upgrade_review_fixes` | 5 | 300 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 254 | `tunit_upgrades_modes` | 6 | 900 | native production methods; GPU/Canvas/DOM may be stubbed; no physical-device claim |
| 255 | `tunit_lighting_display` | 6 | 1200 | native production methods and Three.js CPU meshes; DOM stubbed; no physical-device claim |
| 256 | `tunit_equipment_mobile` | 4 | 1200 | native production methods; DOM stubbed; production source/CSS text; no rendered or physical-device claim |
| 257 | `tsecurity_integrity` | 8 | 1200 | native production methods; DOM stubbed; production saveCode/prepareLoad in a vm; fd648bf export for theft timing and 10-day identity; no rendered or physical-device claim |
| 258 | `tkit_hvac_feedback` | 5 | 300 | native production methods, production saveCode/prepareLoad in a vm; fixed seeds; no rendered or physical-device claim |
| 259 | `tderived_freshness` | 4 | 300 | native production methods, production saveCode/prepareLoad in a vm; fixed seeds; no rendered or physical-device claim |
| 260 | `tkit_hvac_access` | 4 | 300 | native production methods, production saveCode/prepareLoad in a vm; fixed seeds; no rendered or physical-device claim |
| 261 | `tmobile_panels` | 6 | 900 | native production methods; DOM stubbed; production CSS text; no rendered or physical-device claim |
| 262 | `tct01_construction_price` | 11 | 600 | native production planner, payable and act_build charge; production saveCode/prepareLoad round trip; review table HTML from the production UI with DOM stubbed; 1cc84cf export for quote and charge identity; no rendered or physical-device claim |
| 263 | `tmi2_corrections` | 11 | 300 | native production attentionItems/stripHtml/fullListHtml/collectionsHtml/dockSummary/onClick over a Maple save with synthetic display set-up; DOM stubbed; no rendered or physical-device claim |
| 264 | `tvt01_upstairs_door` | 8 | 300 | live new-game Maple (secured yard) via gradrun dispatches: Beat 13 wrong-facing 5x10 refused with no charge, coached and rotated placements green, beat completes; pre-correction door-into-wall unit kept, coach recovers to a free spot, save round trip; wait-step blocker card with Pause kept; secured-yard amber rule unchanged outside the coached beats; Act III climate row |
| 265 | `tpx02c1_progression` | 12 | 300 | native production portfolioCareer/syncTier (main.js game object), companyGoals/claimCompanyGoal, sim.milestone, UI onEvent/pollProgress/renderCareerGoal/growthSheet/showCompanyGoals/renderScenario/renderComeback and kitEndHtml with DOM stubbed; real Comeback v1/v2, kit and ordinary scenario sims; no rendered or physical-device claim |
| 266 | `tpx02c1_successor` | 3 | 300 | native production portfolioCareer/syncTier (main.js game object), companyGoals/claimCompanyGoal, UI hydrateProgress/pollProgress/renderCareerGoal/growthSheet/showCompanyGoals/onClick with DOM stubbed; no rendered or physical-device claim |
| 267 | `tpx02c2_results` | 12 | 300 | native production catalogueScenario/newGame/saveJSON/prepareLoad/applyLoad (main.js game object), Sim batch and poll capture, ensureScenarioResult/SCORE/recordScenarioResult, scenarioEndHtml and UI showScenarioEnd/closeModal/renderScenario with DOM stubbed; Campus seeds 11 and 15 played to a win by player actions; one Turnaround deadline moved to Day 1 as a declared fixture; Cedar v2 win reached with synthetic cash as tcedar_creek does; CSS cascade read from css/game.css; no rendered or physical-device claim |
| 268 | `tpx02c3_selection` | 9 | 300 | native production scenariocatalog/scenarioselectui renderers, score functions (star-guide drift guard), UI showScenarios/showScenarioDetail/guardNew/showScenarioEnd with DOM stubbed, main.js newGame launches; records read-only; group 9 rechecks each-run lines against six starts |
| 269 | `tpx02d2_portfolio` | 20 | 1800 | native main.js company + portfolio.js derivations with UI renderers (DOM stubbed): purchase/transfer/sale reconciliation in cents, read-only render and sort, capital options (hold, restore, repay, acquire now/conditional/locked), excluded modes, monthly focus recheck, valuation story, stale-card identity guard, save/load structural round trip, weekly-settlement sale window |
| 270 | `tpx02d3_pricing` | 20 | 900 | native main.js company with UI renderers (DOM stubbed): career-only scope and no default activation, read-only previews, Fill/Balanced/Premium decision matrix and bounded $5 steps, revalidated apply and stale refusal, legacy Manager bands unchanged, delegated monthly posture via managerTick (3 min/product, waiting, fired, manual stop), per-lease standing review proposals (180/270-day, floored cap, target <= ask), delegated notices (3 min each, capacity-bounded, pending/resume, Hold/off, no reissue), exact billing effect, hold/retention outcomes, manual override, save/load round trip and malformed defaults, Portfolio line and stale guard |
| 271 | `tops01_reliability` | 6 | 300 | native main.js with UI renderers (DOM stubbed): c99f79d Starter Facility exit deadlock recording recovers by normal driving after the 30-minute stall rule (continuous movement, no teleport/removal), Day-211 company lane-claim standoff recording drives clear (stalled claimant short of the gate row yields its claim), fresh $120k Custom start to Day 41 without day-long waits or stalls, transient stall marks never saved and recounted after load, bought-property walker advice (reason, choices present, Needs-you item, no automatic change, chosen walker walks), single-property Manager/Porter reasons and invalid walker refused |
| 272 | `trel02_designer_gate` | 12 | 300 | native Designer (DOM stubbed) and Sim: Designer Demolish and gate-removal commands journal the exact target without the transient review stamp and replay identically (Menu audit, reload, Undo); a 78b9b16 draft with a stale stamp resumes; live Demolish validation still refuses missing/forged/other-session/reused stamps and a mismatched journaled target; an unreplayable command keeps Menu/Undo/Exit reachable with Save refused; four compact 10 ft gate states captured on 78b9b16 two hours before a permanent visitor/arrival deadlock drive 12 hours with no 240-minute two-vehicle hold, no moving hull overlap at the gate or between the pair, no teleport, and the pair clears the approach; save/load mid-approach continues identically; visitor/arrival arbitration holds only across a compact two-way throat (15 ft unchanged) |
| 273 | `tpx02d4_reinvestment` | 20 | 300 | native main.js game and UI handlers (DOM stubbed) from a public Business starter: development scope (Free Build, scenarios, lessons, tutorials, closed sites excluded), existing evidence thresholds per product and environment, absent products investigate-only, pending construction per product, price/competitor/service confounders routed to pricing, live-failure and cushion gates, read-only purity and stable ranking, split and climate conversion through a reviewed quote (charged once, numbering, HVAC, preparation, stale/refused quotes, Cancel keeps Pause), worker release on replaced preparation, security modernization through the retrofit review with cancel refund, Business drive-up expansion preview with a real site, cross-property capital decision with stale tokens, development records beside real rent and save/load, acquired-property improvement credit, 20-day default play byte-identical to 550fbf2 (Business starter, Maple), phone HTML; integration corrections: funding summary names the paying property when the recommendation is at another property, climate donor served by HVAC preferred over the lowest-id unit in an unserved building, Career expansion held by live failure/cushion/same-product construction like Business |
| 274 | `ttr01_traffic_recovery` | 5 | 300 | native Sim from saves recorded on 2ddcf97 (released 550fbf2 locks the same way): the Custom Business Starter Day 93 public-drive lock of four departing cars clears by continuous driving once a car has been held RECOVER_MIN minutes, every car leaves, arrivals keep passing the gate for a day, cash changes only through ledger entries; waits shorter than the threshold keep their hold; an easing vehicle still stops at a closed gate and cannot leave through an entry-only gate; transient recovery/stall marks never saved, exact reload mid-recovery still clears; two one-way entry/exit gate layouts with office visitors nose-to-nose on the public drive clear with no overlap inside a gate lane |

## Profile `historical`: 12 entries

| # | ID | Min PASS | Timeout s | Evidence / blocked reason |
|---:|---|---:|---:|---|
| 1 | `tcareer37_economy` | — | — | requires immutable Candidate 36 export via SST_BASELINE_36; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch. |
| 2 | `tfeedback35_equivalence` | — | — | historical Candidate 34 equivalence contract; later accepted gameplay differs; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch. |
| 3 | `tproperty_projects` | — | — | requires declared historical parent via SST_PROJECT_BASE; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch. |
| 4 | `treporting34_equivalence` | — | — | historical Candidate 33 equivalence contract; later accepted gameplay differs; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch. |
| 5 | `trescue_operation` | — | — | requires declared historical parent via SST_OPERATION_BASE; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch. |
| 6 | `tthreefloor_parity` | — | — | historical Candidate 35 exact-economy contract; later accepted gameplay differs; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch. |
| 7 | `ttraffic_30day` | — | — | requires parent a63d1f5 checkout argument; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch. |
| 8 | `tui38` | — | — | requires production fixture SST_FIXTURE_06; not substitute another company; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch. |
| 9 | `tworking_yard` | — | — | requires declared historical parent via SST_WORK_BASE; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch. |
| 10 | `tyard_loop` | — | — | requires declared historical parent via SST_YARD_BASE; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch. |
| 11 | `tfinancing_layout` | — | — | Invocation missing required immutable parent argument; no valid financing-parity result. No arbitrary parent substituted.; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch. |
| 12 | `tfloor_context_sim_d84fb59` | — | — | historical simulation reconstruction from d84fb59171152e670a5d3d2940830310fd7cc1d9, which is not present in the repository or any fetched branch; preserved verbatim in tests/headless/tfloor_context_sim_d84fb59.mjs. No substitute or fetch. |

## Profile `stress`: 1 entries

| # | ID | Min PASS | Timeout s | Evidence / blocked reason |
|---:|---|---:|---:|---|
| 1 | `tfuzz` | 0 | 300 | 30 seeded native mode runs, 120 days each; not enjoyment/performance evidence |

## Profile `observations`: 1 entries

| # | ID | Min PASS | Timeout s | Evidence / blocked reason |
|---:|---|---:|---:|---|
| 1 | `climate-20day-observation` | 0 | 180 | Original seed/operator 20-day window; historical failed expectation remains data, not a required lease guarantee |

## Excluded from current

- `tcareer37_economy`: requires immutable Candidate 36 export via SST_BASELINE_36; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.
- `tfeedback35_equivalence`: historical Candidate 34 equivalence contract; later accepted gameplay differs; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.
- `tproperty_projects`: requires declared historical parent via SST_PROJECT_BASE; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.
- `treporting34_equivalence`: historical Candidate 33 equivalence contract; later accepted gameplay differs; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.
- `trescue_operation`: requires declared historical parent via SST_OPERATION_BASE; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.
- `tthreefloor_parity`: historical Candidate 35 exact-economy contract; later accepted gameplay differs; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.
- `ttraffic_30day`: requires parent a63d1f5 checkout argument; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.
- `tui38`: requires production fixture SST_FIXTURE_06; not substitute another company; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.
- `tworking_yard`: requires declared historical parent via SST_WORK_BASE; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.
- `tyard_loop`: requires declared historical parent via SST_YARD_BASE; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.
- `tfinancing_layout`: Invocation missing required immutable parent argument; no valid financing-parity result. No arbitrary parent substituted.; original candidate/parent invocation and fixture hashes must be registered before enabling this historical entry. No substitute or fetch.
- `tfloor_context_sim_d84fb59`: historical simulation reconstruction from d84fb59171152e670a5d3d2940830310fd7cc1d9, which is not present in the repository or any fetched branch; preserved verbatim in tests/headless/tfloor_context_sim_d84fb59.mjs. No substitute or fetch.
