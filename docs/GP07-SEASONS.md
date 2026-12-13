# GP-07 · Living seasons, regional weather, seasonal customers and facility atmosphere

> Historical-status note added by DOC-02: GP-07/GP-07R1 were later released and closed. The candidate record below is preserved unchanged in substance.


Isolated successor of released GP-06R1 `258d789140d2657b3c0a4ea7da44ed5033dc25ac` on branch `gp07-seasons`. Unpushed. No acceptance, merge or deployment change. SST RT v4 unchanged.

## What changed

- **U1 Living seasons (`js/seasons.js`).** Day 1 is January 1. A 365-day calendar gives months, seasons and years. The HUD shows `Day N · Mon D` with a weather badge. Calendar opens with a season panel. Season arrivals are announced. Sunrise and sunset follow the day of year, so winter evenings are dark by about 5 PM.
- **U2 Regional weather.** Four regions come from existing identities: inland valley (Maple and blank lots), coastal city (urban), harbor coast (Harborview) and highway corridor (rural, Storm Season). The saved daily rain flag (`s.weather`) and its single daily draw are kept. Outside open-market play that draw is byte-identical to before. In open-market careers and sandboxes the chance of a wet day follows the region's seasons, normalised so the yearly wet share stays at the established 17.9%. Clear, overcast, fog, wind, heat, rain, storm and snow, the hour-by-hour shape and the temperatures are derived from the flag, seed, region and day and are not saved. The forecast gives today plus the chance of a wet day from the same chain.
- **U3 Seasonal customers (open-market play only).** Each size has a yearly demand curve: spring cleaning, student move-out, family moving season, fall term and holiday storage. Every size keeps its annual shopper total, including the existing moving-season curve. Climate-controlled demand rises in heat (and cold in the highway and harbor regions), with a zero yearly mean. Weather does not change how many shoppers come, how many inquire online, or how many routine tenant visits happen (GP-07R1). A walk-in planned during a storm arrives after it clears. `s.wxCarry` (open-market saves only) records just whether a storm is on today or ended yesterday, for shopper storm stories. Arriving shoppers say why they came (presentation only).
- **U4 Atmosphere (presentation only).** Overcast skies, readable background fog, storm lightning, snowfall, and lying snow on grass and roofs, with plowed paving. Grass and tree colours change with season and region. Customers walking outdoors in the rain carry umbrellas. Rain and storm sounds differ, and wind adds air. Photo mode adds Fog, Storm and Snow.

Sky changes, season arrivals and shopper chatter use a presentation channel (`sim.presentation`). They never enter `sim.events` or saved state. The legacy `weather` event is emitted exactly as before.

## Protections

The tutorial, scenarios and creative play keep the established weather draw and demand. `js/data.js`, `js/finance.js` and every save module are unchanged, and the save generation is unchanged. Recorded replays opt out through `tests/headless/gp07_legacy_shim.mjs`, following the GP-01 `useHistoricalDemand` precedent. That precedent is extended in `gp01_legacy_demand.mjs`. Prototype-level opt-outs were added beside the existing CAP-1/OCS-07 shims in `tsecurity_line_equiv`, `tunit_upgrades_modes`, `tpx02d4_reinvestment` and `tretail_core`. Instance-level opt-outs were added to the recorded seeded paths in `tlesson_offer_gate`, `tcalm` and `tsupplies_basket`. No assertion was changed. The renderer CPU fixture maps `./seasons.js`.

## Qualification (STANDARD)

New native entry `tgp07_seasons` (9 groups). See the candidate's qualification report for the full gate result, rendered Chromium touch emulation at 375×667 and 390×844, and the paired economy comparison. No physical iPhone test was run.

## GP-07R1 · Seasonal demand balance correction

Successor of the GP-07 candidate `3f70cae32eeb6031ed7d24dd3de6f58d077ee4d9`. The final GP-07 balance assessment (4 paired Maple career seeds against GP-06R1 `258d789`) found 9–10% fewer active Maple leases in year 2. That deficit disappeared only when weather displacement of walk-ins and tenant visits was neutral, while the seasonal size mix stayed on.

- **Removed:** the weather demand carry (`officeFactor`, `carryStep`, `WALK_SHARE`), its walk-in and visit multipliers, and the storm-day shift toward online inquiries.
- **Kept:** seasonal size preferences, climate shift, regional weather and forecasts, storm shelter timing (`shelterMinute`), storm stories and the atmosphere.
- **Save state:** `s.wxCarry` keeps `{ day, storm, stormToday }`. Fields from an earlier GP-07 save are dropped on the next day. Save modules and the save generation are unchanged.
- **Player text:**
  - The forecast note "Fewer walk-ins / Catch-up shoppers" became "Walk-ins wait for a break" on storm days.
  - The "How seasons and weather affect customers" note now says weather does not change how many shoppers or tenants come.
- **Unchanged:** the January 1 start and all other demand.
