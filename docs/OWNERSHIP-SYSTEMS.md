# Integrated player experience and Ownership systems

**Ownership documentation reconciliation | December 20, 2026 | gameplay baseline `e61b16db6c2b93391275836e05f29f2d8faf71cd` | tree `ba91d683532f84bf24753a28f76abc0963ab8641` | documentation-only, not integrated.**

This is the current-source supplement to the pre-Ownership domain catalogues. It records implemented scope and known evidence, not a new design authorization.

| Area | Implemented behavior / source |
|---|---|
| Time and agency | 6 authoritative minutes/sec at 1×, 240 real seconds per day; Pause, guarded minute advancement, session-only return watches. [js/data.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/data.js), [js/rhythm.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/rhythm.js) |
| Physical facilities | Shared Three.js renderer, Premium Miniature, original black fencing, articulated people, floor-appropriate views and contextual audio. [js/render.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/render.js), [js/premium.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/premium.js), [js/audio.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/audio.js) |
| Human connection | Tenant accounts, follow/bookmark, optional services, meaningful leasing and independent rentals; career goals and account history represented by actual records. [js/customeraccounts.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/customeraccounts.js), [js/stories.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/stories.js), [js/tenantcare.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/tenantcare.js), [js/leasingconsult.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/leasingconsult.js) |
| Flow construction | Cardinal path trace with retrace erasing its tail; shared quote/validation, row fit along new or existing lanes. [js/flow.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/flow.js), [js/sim.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/sim.js) |
| Investment outcomes | Real orders/worksite stages and local completion/rental records; not manufactured cash. [js/worksite.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/worksite.js), [js/investmentresults.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/investmentresults.js), [js/investmentprogress.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/investmentprogress.js) |
| Covered loading | Operating canopy plus valid loading cells; rain route accepts free sheltered spot within four extra path steps; dirt gain on sheltered floor-zero cells halved in rain; comparable cleaning ranking advances sheltered jobs by 30 game minutes. Nearby reachable interior leasing appeal uses existing simulation. [js/sim.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/sim.js) |
| Cart journeys | Multiple stocked corrals are compared via unloaded walk, loaded route, cart-home return and walk back, scoring a+d+(0.21/0.17)×(b+c); initial pickup bounded to 44 path steps, and bounded alternate to 10. Actual freight planner must accept multi-floor legs. Staff recovery prioritizes reachable distance only among comparable unassigned jobs within existing priority/age/work-hour protections. [js/sim.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/sim.js) |
| Cart artwork | Seven additional meshes per completed corral: pad, three painted marks, sign board, two sign faces. Five-floor visibility, original geometry and picking retain exact guards. Open House CPU scene fixture 277 meshes, 475 instances, 112 casters vs parent 270/475/111. [tests/headless/cart_station_geometry.mjs](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/tests/headless/cart_station_geometry.mjs) |
| Save and authority | Current save generation sst-redevelopment-1, company envelope and property state; manual Pause and designated evidence protected. Session watch and pacing do not claim persistent game state. [js/main.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/main.js), [js/savegeneration.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/savegeneration.js) |

## Activity catalogue
Source registry: [js/hub.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e61b16db6c2b93391275836e05f29f2d8faf71cd/js/hub.js). 14 live catalogue IDs: MG-01/02/03/04/06/07/08/09/10/13/14/15/17/22; 11 planned: MG-05/11/12/16/18/19/20/21/23/24/25. A live entry may be an integrated encounter rather than an isolated minigame. Existing availability, Owner time, eligibility and exactly-once settlement rules are activity-specific.

| ID | Activity | Source status |
|---|---|---|
| MG-01 | Move-out turnaround | live |
| MG-02 | Lost key service and lock drilling | live |
| MG-03 | Unit size consultation | live |
| MG-04 | Unit tour and sales conversation | live |
| MG-05 | Blocked drive aisle | planned |
| MG-06 | Cart loading assistance | live |
| MG-07 | Jammed roll-up door | live |
| MG-08 | Gate and keypad fault | live |
| MG-09 | Dark hallway and elevator quick fixes | live |
| MG-10 | Cart roundup | live |
| MG-11 | Lien auction auctioneer | planned |
| MG-12 | Auction preview | planned |
| MG-13 | Rent negotiation | live |
| MG-14 | Retention call | live |
| MG-15 | New rental preparation | live |
| MG-16 | Supply delivery and restocking | planned |
| MG-17 | Tenant unit transfer | live |
| MG-18 | Leak hunt and rainy day containment | planned |
| MG-19 | Drainage clearing | planned |
| MG-20 | Flood preparation with sandbags | planned |
| MG-21 | Sign and light refurbishment | planned |
| MG-22 | Unit organization service | live |
| MG-23 | Community event setup | planned |
| MG-24 | Pest hunt | planned |
| MG-25 | Curb appeal and open house preparation | planned |

## Evidence gaps
E-OWN-01 preserves controlled browser scenarios (375×667, 390×844), focused native tests, ten-day single-seed cart route comparison and supplemental vertical circuit probe; no long-term enjoyment, physical-device performance or reliable profit claim. E-OWN-02 records exact successor 274/274 and live identity. No new gameplay execution by this documentation pass. See [RECOVERY-INDEX](RECOVERY-INDEX.md).
