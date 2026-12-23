# The Art of Play: A Day Worth Playing (candidate, December 23, 2026)
Branch `work/the-art-of-play`. Built on `1a6ace1`, `999d47e` and released master `6b32e42`. Isolated candidate: not pushed, merged, deployed or accepted. Every HOLD, exclusion and open item in [DECISIONS-AND-HOLDS](../DECISIONS-AND-HOLDS.md) is unchanged. SST RT v5 governs.

## What the player gets
- **Stock the shop (MG-16, reworked).** Pick up a carton and put it on the displays that have room for it. `999d47e` was a checklist whose backdrop faded out and in on every tap (measured: opacity 0 after each tap); it now updates in place. A waiting delivery no longer counts as a priority.
- **Property rounds (MG-18, 19, 20, 21, 25).** Plan a round, walk a short route in first person, work at each stop by touch, and see the result. Finished stops count if you leave early (storm drains excepted).
- **The auction (MG-11, MG-12).** Look over the lots, pull one, or choose to call the sale. The room's visible paddles are a true reading of how far bidding can still go.

- **The Owner's plan (second pass).** An ordered list of jobs that carries over between days. The Owner starts planned work when the office is quiet, puts it down for a waiting customer, stops at 8 PM or when the day's hours run out, and picks it up again with progress kept. Free staff take planned jobs first. Send Owner is unchanged.
- **Cedar Creek (second pass).** One tap plans all six units. The final wait shows a dated estimate from rent already agreed, the daily running cost and what would shorten it.
- **Plain readings (second pass).** Climate demand on the unit and in customer feedback, what makes up a unit's security score, and, in the portfolio, jobs nobody at a property can take.

## Defects corrected in the second pass
- Accounts that reached auction after the doors opened were listed as lots to open. They are now counted separately and dated to the next sale.
- **Cedar Creek could not be finished by the Owner alone.** The last unit is an 8-hour job; the Owner has always spent at least a minute by 8 AM, so it was refused every working hour. Scripted Owner-only runs: 0 of 8 finished in 150 days before, 8 of 8 after, average Day 20 (Porter route: Day 24). Goals and values are untouched.
- The Cedar panel said a Porter costs $100 a day. Payroll charges $12.50.
- Moving the Owner to another property now releases a property round or shop job correctly.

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
- **Approved by lead oversight, December 23, 2026.** Hosting costs 10 Owner minutes per lot opened, charged through the existing administrative ledger (the same time as arranging a payment plan; after-hours rules apply). The existing rule is that anything the Owner does personally uses Owner time. A sale left alone still costs none. 
- Without a Clerk, the plan leaves two counter services (50 minutes) free each day.
- Weather work exists only in Storm Season. Ordinary careers have rain but no flooding or roof damage, and no new hazard was added.

## Inherited findings
| Finding | Outcome |
|---|---|
| Owner preparation queue | Root cause fixed (the plan). The 8-hour day and job eligibility are unchanged |
| Quick repairs failing after a week | Light choices show how long each lasts. Existing repair rules unchanged |
| Climate request without a lease | Explained from real outcomes and the counter's own score; no lease promised |
| Cedar Creek one-sided renovation, final wait | Both routes now work and take similar time; the wait is explained. Length of the wait still varies widely by start |
| Security-score explanation | Exact parts shown on the unit |
| Equipment-review tab coverage | Inspected at 375x667 and 390x844. Not reproduced; nothing is under the tab bar |

## Compatibility
No migration. New optional state: `yard`, `auction.host`, `auction.live.drawn/call/sold`, `storms[].drains/bags/held`, `damage[].tarp`, `ownerPlan`, `tasks[].planStop`. An unattended game creates none of it.

## Checks
`tests/headless/tartofplay_supply.mjs` (5), `tartofplay_rounds.mjs` (7), `tartofplay_auction.mjs` (4), `tartofplay_operations.mjs` (11). Six older suites changed only in their list of live IDs. Results, measurements and limits are in the handoff that accompanies this commit.

## Found by the first full gate run on this pass

The first committed version of this pass (`2df89a3`, never delivered) failed three existing suites. Each was a defect in the
new code. The code was corrected; no existing expectation was changed.

- `tacquisition_affordability`: opening Operate could roll the Owner's saved day counters at the start of a day. Screens and
  readings now use `workLeft`, which never writes.
- `tcedar_recovery`: the cash estimate had been placed inside the recovery block and broke its structure. It is now its own block.
- `tfeedback35`: the climate explanation made a feedback card too long to read at a glance. It now sits behind
  "Climate demand here now".

## Third pass: jobs too long for an Owner day (from f15f103)

Lead oversight reproduced a hang in `f15f103`: an eight-hour delivery, which is done in one go, could be planned, and the plan's
forecast then looked for a long enough day for ever. Such a job also held up everything behind it.

- The most the plan can give one job in a day is worked out from existing rules only: Owner hours, less the 50 minutes kept for
  the counter when there is no Clerk. Neither figure changed. Without a Clerk that is 7 h 10 min; with one, 8 h.
- A longer whole job is refused, with the reason, and with "a Clerk would free enough time" only when that is true.
- One already in a saved plan, or stranded when a Clerk leaves, is labelled "Too long for one Owner day", gets no date and is
  passed over. It stays listed until the player removes it. Free staff may still take it.
- A whole job that needs a fresh day is tried first each morning. Today's leftover hours go to the job behind it. Before, the
  Owner waited. Unit preparation still keeps its place in the order.
- The forecast walks a bounded number of days, so it always returns.

The Cedar Creek estimate keeps its single cautious date, approved by lead oversight. It now says what it counts (today's leases
paid on time, today's running costs) and what it leaves out (new rentals; repairs, move-outs and late rent).

## Fourth pass: starting where browser storage is refused (from 038b6f9)

Where a browser refuses site storage, even reading the `localStorage` property throws. Seven functions read it in a default
argument, before their own error handling, so the game stopped before the title screen. The same is true of released master.

- `js/devicestore.js` reads it once per call, safely, and gives `null` when it is refused. The seven defaults use it. Nothing else in the
  four files changed: same keys, same contents, and an explicit store is still respected.
- The save layer was already guarded and was not touched. With nothing available it says "Save not confirmed" and asks for a save
  code or file. With only one store available it uses that one, as before.
- `tests/headless/tstorage_blocked.mjs` (6) covers refused, missing, full and working storage, the save-code round trip through
  the production load path, and stops the pattern returning.
