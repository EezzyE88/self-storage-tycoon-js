# Historical Master GDD crosswalk

**Ownership documentation reconciliation | December 20, 2026 | gameplay baseline `e61b16db6c2b93391275836e05f29f2d8faf71cd` | tree `ba91d683532f84bf24753a28f76abc0963ab8641` | documentation-only, not integrated.**

## Current-source reconciliation
Historical target crosswalk preserved; read [Ownership systems](OWNERSHIP-SYSTEMS.md) for later implementation changes. Do not equate an earlier target or checklist with present acceptance.

The sections below retain DOC-02 source-pinned design and numeric evidence where not explicitly updated. Historical values and older scope statements must not override this current-source note or exact code.

## Source of the target design
Original: [docs/design/SST_Master_GDD_v1_1_Art_Audio_Complete.pdf](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/docs/design/SST_Master_GDD_v1_1_Art_Audio_Complete.pdf) at the exact released commit. 104 pages, 3,404,385 bytes, SHA-256 `5155d0016f8e611dac234d7659787e86974d9e0db4f7036c02fd54885b96e966` (computed in DOC-01 r2 from a fresh clone). DOC-02 pins the original target to released `e29da8c` for retrieval; the GDD remains target design, not implementation evidence.

The GDD states its own authority rule (page 3): "Live GitHub remains the authority for what is actually implemented, tested, accepted, or released. This GDD is the target product definition. If source and GDD differ, the difference is a product gap to resolve deliberately." This crosswalk follows that rule. A "target-only" or "partial" row is a recorded gap, not a bug and not a development assignment.

Revision 1 compared against a Library text copy (`SST_Master_GDD_v1_1_Art_Audio_Complete(1).pdf`) and could not prove it matched the repository PDF. Revision 2 reads the repository PDF itself, so the Library copy is no longer needed. The Library copy is not in the project files, so its byte equality remains unproven; it is not used as a source here.

## How to read the status column
- **Implemented**: source at `e29da8c` contains the mechanism (module named). Source-read, not a gameplay certification.
- **Implemented, differs**: implemented with a recorded, intentional difference from the target text.
- **Partial**: some target elements present, named target elements not found.
- **Process**: a production/governance section, mapped to RT v4.1 and QA documents rather than to code.
- "Not found" results come from identifier/keyword DOC-01 searches over the then-current 121 `js/` modules; DOC-02 did not rerun that probe over all 127 modules and records only the verified deltas below. A miss means "not found by these searches", not proof of absence.

## Section-level crosswalk (all 63 numbered sections)
| § | Section (PDF page) | Status | Current reference and source anchors |
|---:|---|---|---|
| 1 | The Game in One Mental Picture (4) | Implemented | GAME-DESIGN; `sim.js`, `main.js`, `maple.js` |
| 2 | Design North Star and Non-Negotiables (4) | Implemented, differs | Pause/1x/2x/4x and manual Pause protected (RT v4.1). Difference: 9 of 10 authored scenarios have deadlines (target: no normal countdown). |
| 3 | Game Modes (5) | Implemented | Career/tutorial, scenarios, Business and Free Build sandbox; Scenario Designer is an addition (`designer.js`, `sdk-*.js`) |
| 4 | New Game: The Empty-Lot Experience (8) | Implemented | `makeEmptyLot` (`maple.js`), SB-1 opening guidance (`openingguide.js`), raw-land offers (`main.js`) |
| 5 | Maple Street Storage (10) | Implemented | `maple.js`, `tutorial.js` |
| 6 | The First 45-60 Minutes (11) | Implemented; pacing open | Tutorial beats in `tutorial.js`. GP-11 guidance/pacing and GP-12 decision lifecycle are released; pacing is not thereby certified solved. |
| 7 | Tutorial Chapters Beyond the First Hour (13) | Implemented | Acts I-V and graduation (`tutorial.js`, `career.js`) |
| 8 | Construction Grammar (16) | Implemented | Row placement, ghost preview, door facing, quote (`sim.js` plan/dispatch) |
| 9 | Complete Buildable-Object Catalog (18) | Partial | 34 `TOOLS` entries (NUMERICAL-SPEC). Not found as tools: monument/directional signs, landscaping, partition walls, hallway width variants, elevator lobby, loading dock/vestibule, waiting area, service rooms (janitorial, workshop, break room, dumpster court, control room). Office retail exists (`retail.js`). The fence is automatic from the secure area. |
| 10 | Placement, Validation, Batch Building, and Feedback (21) | Implemented | `sim.js` plan reasons, `security.js`, `regulations.js`, `openingguide.js` |
| 11 | Edit, Cancel, Undo, Renovate, Convert, and Demolish (22) | Implemented, differs | Cancel/undo (`sim.js`, `vertical.js` refunds), demolish/removal (`removal.js`), unit conversion/reinvestment (`reinvestment.js`, `portfolio.js`). General "renovate" is limited to reinvestment and repair paths. |
| 12 | Construction Time and Contractors (23) | Implemented | Durations in `sim.js`; rush contractor ×1.25 cost, ×0.5 time at tier 2+ |
| 13 | Camera, Floors, Roofs, and Cutaway (25) | Implemented | `render.js` floor views/cutaway, `vertical.js` (five floors) |
| 14 | Interior Building Anatomy (26) | Implemented | Shells, halls, rooms (`sim.js`, `render.js`) |
| 15 | Hallways, Doors, Routing, and Wayfinding (27) | Implemented | Door types, routing (`sim.js`, `vertical.js` freightPath) |
| 16 | Storage Product Model (29) | Implemented | 4 sizes × drive-up/interior × standard/climate (`data.js`) |
| 17 | Unit Design Contract (30) | Implemented | `unitnumbering.js`, `unitupgrades.js`, unit roles |
| 18 | Customer Move-In Journey (31) | Implemented | Prospects, tours, move-ins (`sim.js`, `showcase.js`) |
| 19 | Loading Infrastructure (32) | Implemented | Loading ground, canopy (`data.js`, `sim.js`) |
| 20 | Cart System (33) | Implemented | Carts, corrals, return work (`sim.js`, `removal.js`) |
| 21 | Elevator and Stair System (35) | Implemented | `vertical.js`, `sim.js` |
| 22 | Utilities and Infrastructure Abstraction (37) | Implemented | Power kW, HVAC capacity, water (`data.js` POWER/OPEX, `sim.js`) |
| 23 | Security and Access Control (38) | Implemented | `security.js` (secure area, gates 10/15/30 ft), keypads, cameras, lights, SI-1 door-based theft |
| 24 | Bathrooms, Water Fountains, and Small Amenities (40) | Implemented | Restroom, fountain (`data.js`, `dailyops.js`) |
| 25 | Customer Lifecycle and Visible Visit Types (41) | Implemented | Visits, routine visits, retail visits (`sim.js`, `retailvisits.js`) |
| 26 | Customer Conversations (42) | Implemented | `convos`, thoughts (`sim.js`, `ui.js`) |
| 27 | Satisfaction, Reputation, and Retention (43) | Implemented | Experience scores, reviews, retention policy (`sim.js`, `complaints.js`) |
| 28 | Owner and Staff Roles (45) | Implemented | Owner, Porter, Tech, Clerk, Manager (`data.js` ROLES) |
| 29 | Hiring, Scheduling, Tasks, and Delegation (46) | Implemented | `delegation.js`, `dailyops.js`, `worktime.js`, `adminwork.js` |
| 30 | Staff Spatial Logic (48) | Implemented | Staff agents, property walks (`sim.js`, `walks.js`) |
| 31 | Maintenance and Equipment Condition (49) | Implemented | Condition/wear, repairs, preventive policy (`sim.js`, `placeableops.js`) |
| 32 | Cleaning and Property Condition (49) | Implemented | Dirt layers, cleaning tasks (`sim.js`) |
| 33 | Turnover and Make-Ready (50) | Implemented | Make-ready tasks (150 min base) |
| 34 | Market, Demand, Pricing, and Leasing (51) | Implemented | Markets, asking rent, demand, pricing policies (`data.js`, `pricingpolicy.js`, `economics.js`) |
| 35 | Billing and Financial Presentation (51) | Implemented | `finance.js`, `customeraccounts.js`, ledger |
| 36 | Delinquency, Liens, and Auctions (52) | Implemented | Past due → late fee day 5 → delinquent day 15 → lien notice from day 30 (14-day notice) → auction (`sim.js`) |
| 37 | Capital, Financing, and Investment (52) | Implemented | Term loans, revolving credit, acquisition loans, development funding (`sim.js`, `finance.js`, `developmentfunding.js`) |
| 38 | Operating Hours, Access Hours, Day/Night, and Weather (54) | Implemented | Office 08-18, access 06-22, seasons/weather (`seasons.js`), night lighting (GP-10 `render.js`) |
| 39 | Failure, Recovery, Win, and Loss (54) | Implemented, differs | Scenario fail rules and results (`scenarioresults.js`); career has no game-over |
| 40 | Diagnostics and Information Ladder (56) | Implemented | Reasons, Needs You, reports (`reporting.js`, `mgmtviews.js`, `ui.js`) |
| 41 | Complexity Staircase (58) | Implemented | Career tiers and tutorial staging (`career.js`) |
| 42 | Unlocking, Research, and Mastery (58) | Partial | Tier unlocks and perks implemented. No research system found ("research" in 0 modules). |
| 43 | Canonical Property Archetypes (60) | Implemented, differs | Four listing profiles, Juniper, raw land (`portfolio.js`, `main.js`); names differ from target archetypes |
| 44 | Scenario Design Contract (62) | Implemented, differs | 10 public scenarios, deadlines/holds (see SCENARIO-ATLAS) |
| 45 | Sandbox Configuration (63) | Implemented | `SB_PRESETS`, `makeSandbox` (`scenarios.js`) |
| 46 | Multi-Property Company Architecture (64) | Implemented | Company container, up to 5 properties, shared Owner (`main.js`, `portfolio.js`, `propertysales.js`) |
| 47 | Primary Modes (65) | Implemented, differs | Build palette and Operate/Business/Growth views (MI R2). Palette categories differ from the target list. |
| 48 | iPhone Interaction Contract (66) | Implemented; limited evidence | Touch controls; 375×667 and 390×844 emulated checks recorded per release. No physical-device certification (waived per release). |
| 49 | Art Direction Bible (67) | Partial | Three.js stylized miniature 3D, procedural textures, scenery (GP-10 settings). Open-topped unit rooms are an accepted style decision (GP-10). Visual quality not certified. |
| 50 | Audio, Sound, and Music Direction Bible (81) | Partial | Procedural WebAudio effects, music and ambience gains (`audio.js`). Target "distinguishable equipment sounds" not individually audited. |
| 51 | Technical Authority Boundary (92) | Implemented | Renderer read-only over `sim.s`; finance in sim/finance (TECHNICAL-DESIGN) |
| 52 | Required Simulation Domains (92) | Implemented | Simulation domains above |
| 53 | Save / Resume (93) | Implemented | SAVE-STATE-SCHEMA; durable save and recovery |
| 54 | Developer Diagnostics and Proof (93) | Implemented | `performance.js`, test harnesses (TEST-MANIFEST) |
| 55 | Complete Causal Matrix (95) | Process | GAME-DESIGN decisions; not a single source artifact |
| 56 | Feature Definition of Done (95) | Process | RT v4.1 verification levels; TEST-MAINTENANCE |
| 57 | Signature-System Acceptance Tests (96) | Process | Native gate, 274 current entries (TEST-MANIFEST); owner acceptance separate |
| 58 | Production Sequence (98) | Process | ROADMAP (GP-11, GP-12, MG-HUB-1, MG-HUB-2 closed; later integrated milestones and current Ownership roadmap) |
| 59 | Scope Protection (99) | Process | RT v4.1 scope boundary; DECISIONS-AND-HOLDS |
| 60 | Deliberately Not Simulated (100) | Process | Exclusions respected by the current design; no conflict found |
| 61 | Open Tuning Questions (100) | Process | Current values in NUMERICAL-SPEC answer these provisionally |
| 62 | What the Player Should Be Able to Say (102) | Process | Final readiness review criteria (ROADMAP) |
| 63 | Final Master Vision (102) | Process | GAME-DESIGN |

Summary (63 rows): 50 implemented (42 plain; 6 with a recorded difference: §2, §11, §39, §43, §44, §47; 2 with an open note: §6 pacing, §48 device evidence), 4 partial (§9, §42, §49, §50), 9 process.

## DOC-02 verified deltas
- First-person carts: MG-10 Cart Roundup is live.
- Reputation: eligible personal MG-01 completion adds capped cleanliness experience as specified in ECONOMY-AND-PROGRESSION.
- Move-out turnaround: immersive first-person MG-01 is live; classic MG-01 remains available.
- Management guidance: GP-11 decisions/month explanation and GP-12 lifecycle are released.
- Physical-device evidence: MG-HUB-1 six owner iPhone checks were reported successful; MG-HUB-2 has general owner observations only, no per-step certification.
- Art/audio: Premium Miniature and later integrated artwork/audio are implemented; complete quality and gameplay acceptance are not established.

## Material target/current differences (DOC-01 baseline, qualified by DOC-02 deltas)
- Deadlines: the target suggests no normal countdown; 9 of 10 public scenarios have deadlines (Cedar Creek has none). Preserve accepted playable definitions.
- Opening: the target narrative has the player commissioning a wing; RT v4.1 specifies automatic eligible-unit opening and separate property opening. RT v4.1 governs.
- Art/audio: the target remains direction; GP-10 improved presentation within its scope; fidelity is not certified here.
- Catalog and tuning: the target's catalog and tuning tables are not price authority. Current static values and effective formulas are in NUMERICAL-SPEC.

## Remaining limit
Sub-clause comparison (for example 52.1-52.9) was done for §9, where the difference is material. Other sections were compared at section level. A deeper sub-clause pass is possible from the same PDF but would not change any status above without gameplay evaluation.
