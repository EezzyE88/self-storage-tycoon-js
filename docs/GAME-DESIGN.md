# Living game design specification

**DOC-01 revision 2 | December 10, 2026 | source `cef8ccb528fa7be601326750f6fbb499e0bdd482` (GP-10 released; tree `d4e22a9d4b66d4c713b256265fde7cb98e2cbdd8`) | Final candidate for ChatGPT oversight and owner acceptance; not adopted.**

## Design authority and intended experience
The original [Master GDD v1.1](https://github.com/EezzyE88/self-storage-tycoon-js/blob/cef8ccb528fa7be601326750f6fbb499e0bdd482/docs/design/SST_Master_GDD_v1_1_Art_Audio_Complete.pdf) (104 pages, target design candidate, not evidence of implementation) defines a calm, touch-first simulation. Core chain: layout → operations → economics → growth. Repeated loop: plan, build, open, operate, observe, maintain, diagnose, improve, expand. The property is the interface and a causal machine, not decoration behind finance screens. Warm, readable, stylized miniature 3D realism remains the visual direction. See [crosswalk](GDD-CROSSWALK.md) for the historical target's 22 parts.

The current design reference describes implemented or recorded behavior at GP-10 (cef8ccb). SST RT v4 and explicit decisions govern changes. Target ideas not verified in source are not implied requirements or bugs.

## Player journey
- Career: Maple Street Storage teaches the operating loop on a functioning property. Graduation enables career-specific demand, company ambitions and growth. Tutorial completion is not the end of the property. The player develops existing capacity, can acquire land or operating facilities, and can delegate routine work while retaining management decisions.
- Business sandbox: choose a start, market, capital and difficulty; build or improve a property under operational costs. Free Build permits creative construction. Both share the property simulation. No artificial deadline is required for sandbox.
- Authored scenarios: distinct operational constraints, goals, sometimes deadlines and held conditions. Review actual playable definitions, not obsolete initial target values. Starting variants and event timings differ by scenario. Results, records and suggested next challenges support replay.
- Scenario Designer: visual layout and scenario configuration, validation, isolated playtest and simulation lab. Designer testing cannot replace the ordinary game save. See retained SDK and later source modules.

## Meaningful decisions
1. Site layout: frontage, public reception, security boundaries, vehicle lanes, loading, customer pedestrian/cart routes and indoor fit-out must work together.
2. Product mix: drive-up versus interior, size, floor and climate capability affect cost, demand and operational difficulty. Capacity is useful only when rentable and reachable.
3. Opening: build, finish, meet operational requirements, then automatically open eligible units; property opening is a separate operation. Do not imply all built units rent immediately.
4. Pricing and leasing: market asking rent, tenant experience, availability and competition affect conversion and retention. Existing leases and posted rates are distinct. Rent notices, arrears, collections and payment plans create management decisions.
5. Daily work: balance owner hours, staffing, repair priorities, make-ready, carts, cleaning and customer service. Manager delegation should reduce routine attention without pretending that payroll is free.
6. Finance: preserve bills and reserves, compare operating profit and cash, assess actual investment terms, review loan or transfer before confirming. Rewards are typed credits, not fabricated operating profit.
7. Growth: improve existing property, expand vertically, acquire different sites, fund development from reviewed surplus, or sell where permitted. Magnate and 750 ambitions are separate accomplishments. A player should have meaningful decisions after reaching the first large portfolio.

## Presentation
Property-first camera, exterior and floor views, physical signs/status, realistic miniature architecture, animations reflecting real activity, readable lighting and weather, restrained sound and feedback. Muted play must remain understandable (GDD target). At 375×667 and 390×844, actionable controls and truthful status are more important than ornamental detail. Existing renderer and audio support these principles. GP-10 (released) added facility identity (property-name signs, OPEN/CLOSED office), scenario-specific settings, environmental cohesion (groves, fog tint, night glow) and a build-completion flourish. Current visual quality remains an evaluation question for GP-12 and the final review, not a certified result.

## Completion and exclusions
Preserve manual Pause, understandable consequences, current-version save/load, financial integrity and accepted unaffected mechanics. No new branding economy, fake demand, unrelated game rewrite or cosmetic clutter is implied by GP-10 or DOC-01. GP-11 (new player experience and pacing) is the next roadmap item and is not authorized. Previously proposed minigames, alternative implementations, and target-only systems require independent evidence and explicit authorized scope before being labeled implemented. Final completion is a product/owner decision, not a native gate count.

## Source anchors
[js/main.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/cef8ccb528fa7be601326750f6fbb499e0bdd482/js/main.js), [js/sim.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/cef8ccb528fa7be601326750f6fbb499e0bdd482/js/sim.js), [js/tutorial.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/cef8ccb528fa7be601326750f6fbb499e0bdd482/js/tutorial.js), [js/scenarios.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/cef8ccb528fa7be601326750f6fbb499e0bdd482/js/scenarios.js), [js/designer.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/cef8ccb528fa7be601326750f6fbb499e0bdd482/js/designer.js), [js/render.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/cef8ccb528fa7be601326750f6fbb499e0bdd482/js/render.js), [js/audio.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/cef8ccb528fa7be601326750f6fbb499e0bdd482/js/audio.js), [js/companygoals.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/cef8ccb528fa7be601326750f6fbb499e0bdd482/js/companygoals.js). Current behavior evidence is detailed in companion documents; no new gameplay execution was performed.
