# The Art of Longevity: candidate note, December 22, 2026

Status: **candidate only.** Not pushed, not integrated, not deployed, not accepted. Parent `d4a10c56d39b8efbb69518166f2e302da8e80d1c` (The Atelier, deployed). All existing HOLDs stay in force, including OT-01.

## What it is
| Part | What the player gets | Files |
|---|---|---|
| Maple Street | Every purchase and hire can be declined with its cost and payback shown; time waits while a card is read; waits say when they end; a first tenant who says hello; a graduation that starts with a choice | `js/tutorial.js`, `js/ui.js` |
| The town | Plans are heard about, sometimes fall through, and change who calls, who stays and what property costs. They are built across the street | `js/townlife.js`, `js/townview.js`, `js/longevity.js` |
| The crew | Staff learn the job, ask for more, and may leave | `js/longevity.js` |
| The name | Care, Craft and Fair price move slowly with how the place is really run | `js/longevity.js` |
| Season plans | One optional 90-day aim at a time. Missing one costs nothing | `js/longevity.js`, `js/longevityui.js` |
| House rules | Four optional handicaps for replaying a scenario | `js/houserules.js` |

## Boundaries
- New state is one additive record, `s.lg`. Scenarios, Creative and an unfinished tutorial never have one, and a property without one behaves as before.
- The town uses its own seeded function. It draws no simulation dice and takes no ids.
- An existing career gains a town when it is loaded. Its cash, tenants and buildings are not changed by that.
- `js/maple.js`, the six protected files and the original black fence are unchanged. The four-minute day, manual Pause and both 750-unit career ambitions are unchanged.

## Tests whose expectations changed on purpose
The Maple tests now describe the new steps, text and timing. `tgraduation_baseline` is re-pinned because graduation comes days earlier. `tests/headless/tracereplay.mjs` adapts the protected recorded trace instead of editing it. `tlongevity.mjs` is new (18 checks).

## Repairs to inherited behavior
- From about June to October the yard's grass was drawn as pale sand. The Atelier ground shader only recognised green grass. This is in the live build.
- The street-level camera could end up directly above a customer indoors and show only floor.
- "1 shopper were turned away", and the fog label covering the clock.
- Report advice could tell the owner to build a size that was standing empty, or to send rent notices already sent.

## Not claimed
No physical iPhone, Safari, speaker or device-performance result. House-rule pairings are not proven winnable. Gameplay acceptance is Eddie's.
