# The Atelier: candidate note, December 22, 2026

Status: **candidate only.** Not integrated, not deployed, not accepted. Parent `a6d13a6d95d51484181b82303b06a451daa8e720`. Master is unchanged. All existing HOLDs stay in force.

## What it is
A presentation layer over Premium Miniature ("built, not decorated"). It registers from one import, `js/atelier.js` in `js/main.js`.

| File | Purpose |
|---|---|
| `js/atelier.js`, `js/atelierkit.js` | Materials, walls, office, door openings, light |
| `js/ateliershell.js` | Multi-storey and climate buildings, corridors on foot |
| `js/landscape.js` | Planting, street, neighbours, hills, seasonal foliage |
| `js/cast.js` | One skinned body per person, planted feet, hands on loads, faces |
| `js/streetcam.js` | "Walk with them", street-level follow from the follow card |
| `js/foley.js` | Sound made from drawn motion (doors, gate, lift, vehicles, steps, carts) |

## Repairs to inherited behavior
- Lift sound looked up a type that never existed; it now plays.
- The follow card covered Pause on phones; it now sits above the tabs.
- The follow card rebuilt four times a second, which could lose a tap; it now changes only when its content does.
- Topiary rendered solid black, long property names were cut short on signs, and contact shadows could remain after switching property.

## Not claimed
Simulation, economy, saves, `js/maple.js`, protected files and the original black fence are unchanged. No physical iPhone, Safari, speaker or gameplay acceptance is claimed.
