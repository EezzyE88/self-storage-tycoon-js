# The Art of Play: A Day Worth Playing (candidate, December 23, 2026)
Branch `work/the-art-of-play`. Built on `999d47e` (parent `6b32e42`, released master). Isolated candidate: not pushed, merged, deployed or accepted. Every HOLD, exclusion and open item in [DECISIONS-AND-HOLDS](../DECISIONS-AND-HOLDS.md) is unchanged. SST RT v5 governs.

## What the player gets
- **Stock the shop (MG-16, reworked).** Pick up a carton and put it on the displays that have room for it. `999d47e` was a checklist whose backdrop faded out and in on every tap (measured: opacity 0 after each tap); it now updates in place. A waiting delivery no longer counts as a priority.
- **Property rounds (MG-18, 19, 20, 21, 25).** Plan a round, walk a short route in first person, work at each stop by touch, and see the result. Finished stops count if you leave early (storm drains excepted).
- **The auction (MG-11, MG-12).** Look over the lots, pull one, or choose to call the sale. The room's visible paddles are a true reading of how far bidding can still go.

## Activity disposition
| ID | Disposition | Real condition used | Effect |
|---|---|---|---|
| MG-11 | Live | The property's own Saturday sale | Each lot settles once at the hammer, at most 10% above its drawn price; opened lots cannot be redrawn |
| MG-12 | Live | Accounts already scheduled for auction | Read only, plus the existing 14-day pull |
| MG-16 | Live, reworked | Paid deliveries and restock jobs | Ordinary retail settlement |
| MG-18 | Live in Storm Season | Units damaged by a storm | A tarp stops the tenant's daily loss of patience until the next storm or 14 days; the repair is still owed |
| MG-19 | Live | Outdoor cleaning jobs anywhere; drains inside Storm Season's 3-day warning | Ordinary cleaning; clear drains cut that storm's flooded units by about 30% |
| MG-20 | Live in Storm Season | Same 3-day warning | Up to two rows of six units per storm, $60 a row; 85% effective, 60% in a severe storm |
| MG-21 | Live, lights only | Working lights at 45% to 62% | Free clean to 72%, or a $60 lamp kit to 95%. There is no sign with a condition in the game, so signs are not covered |
| MG-25 | Live, tidy-up only | Visitor-route dirt at 35% to 55% | Cleans it, or queues it for staff. No scheduled open-house event and no demand boost |
| MG-05 | Planned | No vehicle stalled for 30 minutes in ten 90-day runs (longest 23) | Needs manufactured gridlock or the deferred traffic redesign |
| MG-23 | Planned | No town-event or visitor-event system | Would need its own event economy |
| MG-24 | Planned | No pest condition | Would need an invented hazard |

## Decisions for the owner to see
- The $60 lamp kit reaches 95%. It applies only before a light dims, so the existing rule (Owner quick fix 72%, Tech or vendor 100%) still governs repairs.
- Hosting an auction carries no Owner hours, matching the existing automatic sale.
- Weather work exists only in Storm Season. Ordinary careers have rain but no flooding or roof damage, and no new hazard was added.

## Compatibility
No migration. New optional state: `yard`, `auction.host`, `auction.live.drawn/call/sold`, `storms[].drains/bags/held`, `damage[].tarp`. An unattended game creates none of it.

## Checks
`tests/headless/tartofplay_supply.mjs` (5), `tartofplay_rounds.mjs` (7), `tartofplay_auction.mjs` (4). Six older suites changed only in their list of live IDs. Results, measurements and limits are in the handoff that accompanies this commit.
