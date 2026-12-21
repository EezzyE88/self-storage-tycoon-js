# Playable scenarios and facility catalogue

**Ownership documentation reconciliation | December 20, 2026 | gameplay baseline `e61b16db6c2b93391275836e05f29f2d8faf71cd` | tree `ba91d683532f84bf24753a28f76abc0963ab8641` | documentation-only, not integrated.**

## Current-source reconciliation
Historical scenario atlas remains a seed-specific sample, not a newly reproduced start-state catalogue. Current simulation uses four-minute days and newer presentation, tenant and construction mechanics. No claim that every historical start/goal value was revalidated.

The sections below retain DOC-02 source-pinned design and numeric evidence where not explicitly updated. Historical values and older scope statements must not override this current-source note or exact code.

## Authoritative selection
The public catalogue's order and guidance come from `scenariocatalog.js`; actual playable goals come from `PLAYABLE_SCENARIOS` and the specific constructors. `fo1catalogue.js` routes Go Vertical and Climate Boom to `redevelopment-buildout.js`. Do not use superseded `SCENARIOS` definitions for those two or for unified Turnaround's rent target. Starting facts below are the selection catalogue's standard reference, not every seed's exact starting state.

| ID / scenario | Starting reference | Challenge | Deadline / held conditions |
|---|---|---|---|
| comeback / Cedar Creek Storage Yard | $1,150, 16 units / 10 leased | Six rear preps, two damaged driveway; cash after bills/debt $2,150; Cedar start leaseGoal=3 (not simply all six leases) | No deadline/fail |
| campus / Campus Crunch | $2,500, 43 / 41 | Graduation move-outs; >=95% occupancy and >=$3,000 op result over 30 days | Day 60; hold 7; below −$1,500 10 days fail |
| vertical / Go Vertical | $17,500, 25 ground units / 19 leased | 20 upper leases, average elevator wait <6 min measured fairly across cabs and current queue (GP-12), with recent riders, >=$5k contribution over 30 days | Day 65; hold 7; below −$5k 14 days fail |
| climate / Climate Boom | $21,000, 19 / 13 | 22 climate leases, >=95% climate experience, >=$4k contribution over 30 days | Day 65; hold 7; below −$5k 14 days fail |
| freightlift / Ironworks Lofts | $6,000, 77, most leased | Upper roll +$1,500; >=95% lift uptime 30 days; positive 30-day op result | Day 100; hold 21; below −$1,500 14 days or lift out at 7 AM 10 mornings |
| ratereset / Harborview Rate Reset | $2,500, 44 / 41 | Original 44-unit roll +15%; occupancy >=92% incl boat bays | Day 100; hold 14; winFrom 60; fail: below −$1,500 14 days |
| turnaround / Maple Turnaround | $7,000, 23 / 12 | >=95% occupancy, >=80% reputation, >=$3,550 lease rent (unified override) | Day 150; below −$5k 14 days |
| grandopening / Grand Opening | $12,000, 43 / 0, $215k loan (7.5%, 60 mo) | ≥85% occupancy, DSCR ≥1.25 over 30 days, reputation ≥70% | Day 210; hold 14; winFrom 100; fail: missed lender check not fixed in 21 days, or below −$6k 14 days |
| chainnextdoor / The Chain Next Door | $12,000, 59 (55 leased at seed 12345) | ≥85% occupancy, paying rent ≥92% of start, reputation ≥80% | Day 180; hold 14; winFrom 120; fail: occupancy <62% 14 days, or below −$8k 14 days |
| stormseason / Storm Season | $8,000, 36 (34 leased at seed 12345), $120k loan (7.5%, 120 mo) | Satisfaction ≥72%, occupancy ≥88%, storm units repaired, equipment ≥95% working, cash after bills and debt ≥$6k | Day 135; hold 10; winFrom 100; fail: satisfaction <55% 10 days, or below −$5k 14 days |
Revision 2 extracted every goal, deadline, hold, winFrom and fail rule directly from `PLAYABLE_SCENARIOS` and built each start through the production catalogue: see [SCENARIO-ATLAS](reference/SCENARIO-ATLAS.md) (parcel sizes, unit mix, cash, debt at seed 12345). Source remains authoritative. Held conditions and winFrom interact; do not equate winFrom with earliest finish. Cedar goal evaluation uses `cedarGoals`/`comebackProgress`, so summary prose is not exact logic.

## Difficulty and replay
Start here: Cedar Creek. Core: Campus, Vertical, Climate, Ironworks. Challenging: Harborview, Turnaround. Expert: Grand Opening, Chain, Storm Season. These levels are guidance based on test play, not calibrated ratings. Suggested skill paths and star criteria are authored in `scenariocatalog.js`; actual scoring is `scenarioresults.js`.

Fixed: Cedar and Turnaround. Variable starts: Campus (move-outs/rush), Ironworks (lift/upstairs), Harborview (market/tenants/theft), Vertical and Climate (GP-09). Vertical Standard / tired lift 55% / busy street $13k (demand field .9). Climate Standard / quiet market demand .6 / wine-club rush $16.5k, climate share .8. New per-run selection = unsigned seed %3; catalogue callers keep Standard. Grand Opening, Chain and Storm Season vary event timing, and where applicable tenants or storm strength. Accepted limitation: Vertical and Climate have no mid-run events; many runs finish Day 37. No new scenario event or definition is authorized by DOC-02.

GP-10 gave Ironworks, Campus, Grand Opening, Storm Season and Chain Next Door their own scenery settings and shows the property name on the office board and sign. GP-12 corrected scenario wording/presentation and elevator-wait measurement without changing the Go Vertical threshold. DOC-02 changes no scenario definition, goal, deadline or economy value.

## Sandbox presets
| Preset | Starting cash | Demand | Costs | Wear |
|---|---:|---:|---:|---:|
| Relaxed | 120,000 | 1.3 | .8 | .5 |
| Standard | 60,000 | 1 | 1 | 1 |
| Challenging | 35,000 | .75 | 1.25 | 1.5 |
Business or Free Build, empty or starter; market, parcel dimensions, staff, tiers, cash/demand/cost/wear options depend on configuration. Free defaults instant, unlimited, wear 0, tiers all; business defaults earned tiers and noninstant. Starting starter facility uses Maple layout; plain career-acquired parcels do not have sandbox subsidy. Recorded limitation: once full, sandbox can become idle.

## Career facilities and acquisitions
Maple Street Storage: tutorial/root and base operating layout. Ordinary operating acquisitions use `cataloguePurchase` → `makeMaple` opening/profile. GP-09 lists all unowned ordinary sites and reviews the selected one; Growth compares listings, never picks. Four distinct listings (adjustment relative to accepted base before common quote additions):
| Facility | Profile | Price adjustment | Recorded operating characteristics |
|---|---|---:|---|
| Oak Ridge | Steady | 0 | Accepted price and tenancy; original draw preserved |
| Cedar Point | Premium | +20,000 | All existing rents at market |
| Willow Creek | Under-rented | −22,000 | About 75% of leases at 78% market; 2 ready units |
| Pine Hollow | Needs work | +6,000 | 4 preps, gate 38%, two lights need repairs, five 10×20s |
Juniper Storage: distressed turnaround (15/23 leased, base $80k) and separate company-goal partner opportunity (tier ≥3, serviced equipment, base $110k). These names can refer to different offer paths; use actual offer identity, not name alone. Raw land: suburban, urban, rural. Common working float/rounding applies. Maximum five owned. Preview uses same facility constructor; confirms specific selected site. Inherited leases count for lease ambitions, not build ambitions.

## Additional content
Demonstration facilities (`fo1demos.js` `foDemo`): `maple` (Maple Street Storage), `starter` (Sandbox Starter), `ratereset` (Harborview with the harbor-demo opening), `chainnextdoor`, plus `foOakRidge` (an ordinary Oak Ridge purchase). These are demonstrations, not extra playable scenarios. Scenario Designer catalogues are also separate from the ten public scenario cards; tree contains `fo1demos.js`, `sdk-layout.js`, `sdk-scenarios.js`, `redevelopment-yards.js`, `redevelopment-portfolio.js`, `fo1openings-data.js`. Historical demonstration scenarios and exact per-site geometry/inventory require targeted read; do not count all demos as ordinary playable scenarios. A start-state atlas of the ten public scenarios is in [SCENARIO-ATLAS](reference/SCENARIO-ATLAS.md); demonstration and Designer sites are not included. Historical source/evidence preserved.

## Sources
[js/scenariocatalog.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/scenariocatalog.js); [js/scenarios.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/scenarios.js); [js/redevelopment-buildout.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/redevelopment-buildout.js); [js/harborview.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/harborview.js); [js/kitscenarios.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/kitscenarios.js); [js/cedarcreek.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/cedarcreek.js); [js/fo1catalogue.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/fo1catalogue.js); [js/main.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/main.js); [js/companygoals.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/companygoals.js); GP-09 summary ([E-03](RECOVERY-INDEX.md#evidence-citation-register)).
