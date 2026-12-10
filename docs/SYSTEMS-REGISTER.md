# Game design and systems register
**DOC-01 revision 2 | December 10, 2026 | source `cef8ccb528fa7be601326750f6fbb499e0bdd482` (GP-10 released; tree `d4e22a9d4b66d4c713b256265fde7cb98e2cbdd8`) | Final candidate for ChatGPT oversight and owner acceptance; not adopted.**

Navigation register for the living GDD, mechanics, numerical specification, finance/progression, scenario catalogue and TDD. Source-audit coverage is documented separately.

| Domain | Established design / decisions |
|---|---|
| Modes | Career/tutorial, scenarios, sandbox, integrated visual Scenario Designer with validation/playtest/simulation lab |
| Development | Parcels up to 80×80, up to five floors, phased expansion, interior and drive-up units, elevators/stairs, climate control, utilities |
| Office | Minimum 2×3 tiles (150 sq ft), expandable, retail integration |
| Access/security | Unified painted secure areas, directional gates, 10/15/30 ft designated gate options, operational readiness checks |
| Operations | Leasing, collections, notices, payment plans, move-outs, make-ready, maintenance, staffing, customer traffic, carts and freight |
| Economy | Ordinary loan 60 months; acquisition loan 120 months; financial protections, portfolio transfers, reserve-protected development funding |
| Progression | Source (unchanged by GP-10) confirms graduated Maple settled demand 0.65 under applicable pressure; career roll thresholds $4k/$8k/$14k/$22k; career market reach is a separate multiplier |
| Milestones | GP-01 construction ladder 50/100/150/200/300/500/750; active leases 150/200/300/500/750; one-time credits, earned tiers/perks |
| Acquisitions | Oak Ridge steady, Cedar Point premium, Willow Creek under-rented, Pine Hollow needs work; Juniper turnaround; compare listings rather than automatic choice |
| Presentation | Three.js, procedural textures, architecture detail, distinct scenery (GP-10: per-scenario settings, groves, listing tree species, fog tint), seasonal foliage, daylight and weather, night window glow, property-name signs and OPEN/CLOSED office state; vehicle/person/door/gate/elevator animation, build-completion sparkle, audio, quality levels and performance diagnostics |
| Persistence | Manual Pause; reliable current-version save/load, protected designated saves and regression fixtures; no legacy migration requirement for disposable development saves |
| Phone-first | Portrait usability, 375×667 and 390×844 representative emulated viewports; physical device separate |

## Validation limits
See [Numerical spec](NUMERICAL-SPEC.md), [Economy](ECONOMY-AND-PROGRESSION.md), [Scenarios](SCENARIOS-AND-FACILITIES.md), [Mechanics](MECHANICS.md), [TDD](TECHNICAL-DESIGN.md), and [coverage](AUDIT-AND-COVERAGE.md). Static catalog and selected current overrides are source confirmed; effective quote/complete schema and every dependency remain partial. Generated references added in revision 2: [module inventory and imports](MODULE-INVENTORY.md), [save/state schema](reference/SAVE-STATE-SCHEMA.md), [test manifest](reference/TEST-MANIFEST.md), [scenario atlas](reference/SCENARIO-ATLAS.md), [commit lineage](reference/COMMIT-LINEAGE.md), [deployment history](reference/DEPLOYMENT-HISTORY.md). No design changes authorized by this register.
