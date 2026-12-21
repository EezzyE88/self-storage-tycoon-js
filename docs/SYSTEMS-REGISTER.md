# Game design and systems register
**Ownership documentation reconciliation | December 20, 2026 | gameplay baseline `e61b16db6c2b93391275836e05f29f2d8faf71cd` | tree `ba91d683532f84bf24753a28f76abc0963ab8641` | documentation-only, not integrated.**

Navigation register for the living GDD, mechanics, numerical specification, finance/progression, scenario catalogue and TDD. Source-audit coverage is documented separately.

| Domain | Established design / decisions |
|---|---|
| Modes | Career/tutorial, scenarios, sandbox, integrated visual Scenario Designer with validation/playtest/simulation lab |
| Development | Parcels up to 80×80, up to five floors, phased expansion, interior and drive-up units, elevators/stairs, climate control, utilities |
| Office | Minimum 2×3 tiles (150 sq ft), expandable, retail integration |
| Access/security | Unified painted secure areas, directional gates, 10/15/30 ft designated gate options, operational readiness checks |
| Operations | Leasing, collections, notices, payment plans, move-outs, make-ready, maintenance, staffing, customer traffic, carts and freight |
| Management guidance | GP-11: up to three optional decisions, month-in-money and rent-roll explanations, demand/access guidance, optional upper-floor market pricing, standing move-out/counter answers. GP-12: 30-day decision resting, action recognition, new-only monthly decision counts, fairer elevator-wait measurement |
| Activity Hub | 14 live catalogue IDs: MG-01/02/03/04/06/07/08/09/10/13/14/15/17/22; 11 planned: MG-05/11/12/16/18/19/20/21/23/24/25. See [source-aligned catalogue](OWNERSHIP-SYSTEMS.md#activity-catalogue). |
| Reputation reward | Personal genuine tenant move-out turnaround: +0.03 cleanliness experience, at most +0.06 per rolling 30 game days, ceiling 0.95, minimum one-month tenancy, no cash; exclusions and lease-start rule in ECONOMY-AND-PROGRESSION |
| Economy | Ordinary loan 60 months; acquisition loan 120 months; financial protections, portfolio transfers, reserve-protected development funding |
| Progression | Source (unchanged by GP-10) confirms graduated Maple settled demand 0.65 under applicable pressure; career roll thresholds $4k/$8k/$14k/$22k; career market reach is a separate multiplier |
| Milestones | GP-01 construction ladder 50/100/150/200/300/500/750; active leases 150/200/300/500/750; one-time credits, earned tiers/perks. PX-02D5 is historical; GP-01 superseding totals are annotated in ECONOMY-AND-PROGRESSION |
| Acquisitions | Oak Ridge steady, Cedar Point premium, Willow Creek under-rented, Pine Hollow needs work; Juniper turnaround; compare listings rather than automatic choice |
| Presentation | Three.js, procedural textures, architecture detail, distinct scenery (GP-10: per-scenario settings, groves, listing tree species, fog tint), seasonal foliage, daylight and weather, night window glow, property-name signs and OPEN/CLOSED office state; vehicle/person/door/gate/elevator animation, build-completion sparkle, audio, quality levels, performance diagnostics and first-person facility presentation. Later Premium Miniature architecture, black fencing, contextual audio and articulated characters are integrated; quality and natural motion are not certified |
| Persistence | Manual Pause; reliable current-version save/load, protected designated saves and regression fixtures; no legacy migration requirement for disposable development saves |
| Phone-first | Portrait usability, 375×667 and 390×844 representative emulated viewports; physical device separate |
| Time and player agency | Four-minute day; guarded advancement, organic encounters, optional service and manual Pause |
| Facility investment | Drawn lanes, frontage rows, stage-aware worksites, local rental feedback, covered loading, cart circuits |

Current source detail: [Ownership systems](OWNERSHIP-SYSTEMS.md).

## Validation limits
See [Numerical spec](NUMERICAL-SPEC.md), [Economy](ECONOMY-AND-PROGRESSION.md), [Scenarios](SCENARIOS-AND-FACILITIES.md), [Mechanics](MECHANICS.md), [TDD](TECHNICAL-DESIGN.md), and [coverage](AUDIT-AND-COVERAGE.md). Static catalog and selected current overrides are source confirmed; effective quote/complete schema and every dependency remain partial. PX-REVIEW is closed against `df40703`, but its raw evidence was unavailable to DOC-02. Physical-device evidence differs by release and is recorded in DECISIONS-AND-HOLDS. Generated references: [module inventory and imports](MODULE-INVENTORY.md), [save/state schema](reference/SAVE-STATE-SCHEMA.md), [test manifest](reference/TEST-MANIFEST.md), [scenario atlas](reference/SCENARIO-ATLAS.md), [commit lineage](reference/COMMIT-LINEAGE.md), [deployment history](reference/DEPLOYMENT-HISTORY.md). No design changes authorized by this register.
