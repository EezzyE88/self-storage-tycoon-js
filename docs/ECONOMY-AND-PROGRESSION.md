# Economy, financing and career progression

**Ownership documentation reconciliation | December 20, 2026 | gameplay baseline `e61b16db6c2b93391275836e05f29f2d8faf71cd` | tree `ba91d683532f84bf24753a28f76abc0963ab8641` | documentation-only, not integrated.**

## Current-source reconciliation
Recurring customers may request an additional unit with explicit offers, office delegation or deferral; each signed rental creates its own billing obligations and a durable career milestone. Local investment views show actual construction and rent outcomes, not synthetic revenue. Existing 750 construction and lease ambitions remain separate from stories and small-unit goals. Long-term balance is unverified. See [Ownership systems](OWNERSHIP-SYSTEMS.md).

The sections below retain DOC-02 source-pinned design and numeric evidence where not explicitly updated. Historical values and older scope statements must not override this current-source note or exact code.

## Financial model
`finance.js` is pure schedules/projections with no RNG, DOM or mutation except the explicitly named cash-record routine. Financial processing occurs at 7 AM. Routine daily forecast = property daily OPEX + staff wages + rounded revolving credit interest (balance × .0004) + applicable extra daily expense. `committed` totals accrued OPEX, payroll, interest. Recommended reserve = $500 + next 14 financial days of routine obligations + scheduled term payments in that interval. `position` reports cash after proposed spend, committed bills, reserve, available = cash − bills − reserve, and netLiquid = cash − bills − revolving loan balance. Do not confuse that last field with all-debt net worth.

`outlook` projects 30 financial days; current leases only, notice-aware scheduled billing; routine costs settle on seven-day cycles; term payments separate. Forecast shows inflow/outflow/net/cash after, remaining committed bills and at-risk receivables. `downside` in this function subtracts one average bill. `sustainablegrowth.js` has a different planning downside, inflow × .9 minus costs. Forecast is not guaranteed earnings. Cash reporting retains 90-day daily records. Keep capital, loans, service, operating costs, profit, credits and transfers distinct. RN-01 rent notices require effective and expiry dates and at least 30 game days from issue at bill time. Notices suspended for noncurrent leases. Payment plans do not stop ordinary rent charges (recorded PX-02 decision).

## Financing
`Sim.loanTerms`: base annual rate 7.5%; tier ≥3 gives 6.5%; ordinary 60 months; eligible GP career acquisition purpose 120 months. Monthly amortizing payment rounds to cents; 120-month acquisition interest calculated from integer cents/basis points and final payment settles exact remaining balance. Ordinary term balance floor .5 versus acquisition 0. Revolving credit is distinct; explicit review shows resulting debt and interest; no automatic construction purchase. Approval limit (source-read at `e29da8c`): rent roll × 0.45 minus existing monthly payments, converted to a present value at the loan's rate and term, floored to $5,000 and capped at $250,000; minimum loan $5,000; zero before tutorial graduation and in unlimited mode. Exact formula in [NUMERICAL-SPEC](NUMERICAL-SPEC.md).

## Portfolio and sustainable development
Up to five properties. Property offers include raw suburban parcels; urban and rural offers unlock at tier 3. In `main.js` offer base raw land $45k suburban / $70k urban / $25k rural, multiplied by 1+.1×(owned count−1), rounded to $1,000 and then working float added. Do not use this as a final purchase quote without checking float and current listing. Ordinary acquisition listings and Juniper variants have their own prices and condition; see scenarios/facilities. Shared Owner may be moved explicitly, with work capacity capped across properties. Property sales are implemented; exact sale settlement eligibility and valuation require `propertysales.js` audit.

GP-04 reserve-protected transfer guidance and GP-06 batch development funding: `developmentFundingSources` excludes same site, noncareer/unlimited properties and mismatched clocks. Quote validates positive cent-exact amount, available donors and nonnegative cash/reserve availability after each debit. Confirm checks same company/site/properties/sim identity and exact fresh quote before posting; paired internal transfers conserve company cash and do not create a construction order. `sustainableGrowth` is planning only: portfolio max 5; 85% planning occupancy; reference capacity per open slot 275; 750 active leases requires ceil(750/.85)=883 operating units at that assumed occupancy. It is not a hard target or guarantee.

GP-05 career scale: market reach only for eligible GP career, nonunlimited, stock >60 reachable operating units; factor min(regional cap, (units/60)^.72). Caps rural 2.6, Maple 2.9, blank 3.2, urban 3.4. Size coverage further influences reach. Empty shells/inaccessible stock do not add reach. GP-07 changes size preferences seasonally while retaining annual totals; R1 avoids changing total counts due to weather.

## Career tiers
`portfolioCareer` includes eligible properties, excludes creative, unfinished tutorial and scenarios except acknowledged valid won comeback; qualification is rent roll AND property count. Earned tiers do not fall when current qualification drops.
| Tier | Rent roll | Property count | Recorded perk text |
|---|---:|---:|---|
| Owner-operator | 0 | 1 | Suburban parcels and operating facilities |
| Local operator | 4,000 | 1 | Rush contractors +25%, 2× build; priority vendor repair ~5h vs ~10h |
| Regional operator | 8,000 | 2 | Urban/rural parcels, 6.5% loan |
| Portfolio operator | 14,000 | 3 | Bulk operating cost −8%, premium marketing +10% shoppers |
| Magnate | 22,000 | 4 | Keep growing |
Perk text in data confirmed; complete effective modifier audit remains separate.

## Company ambitions and rewards
Enabled for graduated tutorial root, noncreative, nonscenario. Built counts currently owned units marked `companyBuilt`, no longer under construction; inherited units are not newly built. Active leases require operating unit and matching lease pointer; delinquency is not excluded by this particular counter. Earned day is recorded once, claimed reward is distinct, typed property credit consumed only for qualifying cost. Reward ledger is nonoperating inflow so operating profit is not manufactured. Up to three pins. Career crossing records chapter/standing; Magnate summit recorded once. Source reward table:
| Rung | Built: construction | Active leases: choose marketing or service |
|---|---:|---|
| 50 | 1,000 | — |
| 100 | 2,000 | — |
| 150 | 3,000 | 1,500 / 2,000 |
| 200 | 4,000 | 2,500 / 3,000 |
| 300 | 5,500 | 3,000 / 4,000 |
| 500 | 7,500 | 4,500 / 6,000 |
| 750 | 12,000 | 7,500 / 9,000 |
PX-02D5 is preserved as a historical specification. GP-01 subsequently added accepted construction-credit milestones at 50 units built ($1,000) and 100 units built ($2,000). With all other PX-02D5 figures unchanged, the revised company-wide reward range is $74,000 to $79,000 per career, and the revised career maximum is $111,500. Source and tests at `e29da8c` verify both milestones; the original GP-01 authorization wording was unavailable in the evidence supplied to DOC-02, so no provenance beyond the retained inventory, source, tests and owner retention disposition is claimed.

Other goals: cash $100k (choose $6k credit construction/marketing/service); debt-free after >=$5k debt and >=7 days (choose $3k); 10 distinct repaired assets ($1.5k service); 25 built 5×5 ($1.5k construction); two owned properties ($3k construction); two open properties ($2.5k marketing); two profitable open properties over full 30 days ($2.5k marketing); regional tier; per-property $5k 30-day operating profit ($2.5k marketing or $3k service), six leased 5×5 ($1k marketing), 20 active 5×5 ($1.5k marketing), restored access ($1k service). These are implementation values, not new rewards.

## MG-HUB-2 cleanliness reputation reward
This is a non-cash reputation effect, not operating income. A genuine tenant move-out turnaround personally completed by the Owner after final inspection adds +0.03 cleanliness experience, at most +0.06 in any rolling 30 game days, never above 0.95. The tenancy must be at least one month, measured from the lease's own start day carried by the move-out `lease_closed` record; customer account age is never used. The reward applies exactly once through successful personal settlement and feedback states the benefit actually applied, including partial benefit at the cap or ceiling and no benefit with its reason. Leave, reload, repeat Finish, hand-off, staff/vendor completion, auction clean-outs, seeded jobs, renovation jobs, tenancy-unknown jobs and other ineligible jobs earn nothing.

## Evidence and open questions
GP-06R1 historically reported both 750 ambitions attained under one managed strategy. PX-REVIEW later completed and closed against exact `df40703`, including reported executable gameplay evaluation and long-career simulations demonstrating both 750-unit ambitions; its raw report and outputs were unavailable to DOC-02, so they are not independently reproduced here. Natural human enjoyment remains an owner judgment. GP-09 reports inherited properties losing tenants slowly and multi-year payback; recorded accepted limitation, not a newly reproduced regression. No balance changes or gameplay tests in DOC-02.

## Sources
[js/finance.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/finance.js); [js/sim.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/sim.js); [js/main.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/main.js); [js/career.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/career.js); [js/companygoals.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/companygoals.js); [js/careerscale.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/careerscale.js); [js/sustainablegrowth.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/sustainablegrowth.js); [js/developmentfunding.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/developmentfunding.js); [js/data.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/data.js). GP-01/07/08/09 and GP-11/GP-12/MG-HUB retained evidence: see the [evidence citation register](RECOVERY-INDEX.md#evidence-citation-register).
