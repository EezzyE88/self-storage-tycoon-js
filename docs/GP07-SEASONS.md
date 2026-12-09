# GP-07 · Living seasons, regional weather, seasonal customers and facility atmosphere

Isolated successor of released GP-06R1 `258d789140d2657b3c0a4ea7da44ed5033dc25ac` on branch `gp07-seasons`. Unpushed. No acceptance, merge or deployment change. SST RT v4 unchanged.

## What changed

- **U1 Living seasons (`js/seasons.js`).** Day 1 is January 1. A 365-day calendar gives months, seasons and years. The HUD shows `Day N · Mon D` with a weather badge. Calendar opens with a season panel. Season arrivals are announced. Sunrise and sunset follow the day of year, so winter evenings are dark by about 5 PM.
- **U2 Regional weather.** Four regions come from existing identities: inland valley (Maple and blank lots), coastal city (urban), harbor coast (Harborview) and highway corridor (rural, Storm Season). The saved daily rain flag (`s.weather`) and its single daily draw are kept. Outside open-market play that draw is byte-identical to before. In open-market careers and sandboxes the chance of a wet day follows the region's seasons, normalised so the yearly wet share stays at the established 17.9%. Clear, overcast, fog, wind, heat, rain, storm and snow, the hour-by-hour shape and the temperatures are derived from the flag, seed, region and day and are not saved. The forecast gives today plus the chance of a wet day from the same chain.
- **U3 Seasonal customers (open-market play only).** Each size has a yearly demand curve: spring cleaning, student move-out, family moving season, fall term and holiday storage. Every size keeps its annual shopper total, including the existing moving-season curve. Climate-controlled demand rises in heat (and cold in the highway and harbor regions), with a zero yearly mean. Bad weather cuts walk-ins and moves some shoppers online. A walk-in planned during a storm arrives after it clears. The rest return on later fair days through a capped carry (`s.wxCarry`, open-market saves only). Routine tenant visits follow the same pattern. Arriving shoppers say why they came (presentation only).
- **U4 Atmosphere (presentation only).** Overcast skies, readable background fog, storm lightning, snowfall, and lying snow on grass and roofs, with plowed paving. Grass and tree colours change with season and region. Customers walking outdoors in the rain carry umbrellas. Rain and storm sounds differ, and wind adds air. Photo mode adds Fog, Storm and Snow.

Sky changes, season arrivals and shopper chatter use a presentation channel (`sim.presentation`). They never enter `sim.events` or saved state. The legacy `weather` event is emitted exactly as before.

## Protections

The tutorial, scenarios and creative play keep the established weather draw and demand. `js/data.js`, `js/finance.js` and every save module are unchanged, and the save generation is unchanged. Recorded replays opt out through `tests/headless/gp07_legacy_shim.mjs`, following the GP-01 `useHistoricalDemand` precedent. That precedent is extended in `gp01_legacy_demand.mjs`. Prototype-level opt-outs were added beside the existing CAP-1/OCS-07 shims in `tsecurity_line_equiv`, `tunit_upgrades_modes`, `tpx02d4_reinvestment` and `tretail_core`. Instance-level opt-outs were added to the recorded seeded paths in `tlesson_offer_gate`, `tcalm` and `tsupplies_basket`. No assertion was changed. The renderer CPU fixture maps `./seasons.js`.

## Qualification (STANDARD)

New native entry `tgp07_seasons` (9 groups). See the candidate's qualification report for the full gate result, rendered Chromium touch emulation at 375×667 and 390×844, and the paired economy comparison. No physical iPhone test was run.
