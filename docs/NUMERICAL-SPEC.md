# Current numerical catalogue

**Ownership documentation reconciliation | December 20, 2026 | gameplay baseline `e61b16db6c2b93391275836e05f29f2d8faf71cd` | tree `ba91d683532f84bf24753a28f76abc0963ab8641` | documentation-only, not integrated.**

## Current-source reconciliation
Current clock verified directly in data.js: 6 ticks/sec at 1×, 1,440 game minutes/day (240 real seconds); 2× and 4× give 120 and 60 seconds under uninterrupted normal simulation. Other older tables remain pinned to DOC-02 and must be checked against exact current source before use; no exhaustive recalculation was performed.

The sections below retain DOC-02 source-pinned design and numeric evidence where not explicitly updated. Historical values and older scope statements must not override this current-source note or exact code.

## Authority and use
Values below were read from released `e29da8c` source, principally [js/data.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/data.js), [js/security.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/security.js), [js/sim.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/sim.js), [js/vertical.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/vertical.js), [js/companygoals.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/companygoals.js), [js/scenarios.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/scenarios.js) and [js/finance.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/finance.js). These are static/default or specifically scoped values. **Do not treat base catalogue prices as final effective quotes**: quote calculations, dimensions, construction modifiers, condition, costs, inflation and scope can alter them. No values changed by DOC-02.

### Time and spatial model
| Value | Specification |
|---|---|
| Game minute | 1 tick |
| 1× speed | 6 ticks/sec, 240 real sec/game day (source data.js at e61b16d) |
| Calendar day | 1,440 minutes |
| Billing cycle | 30 days |
| Finance processing | 07:00 game time |
| Office hours | 08:00–18:00 |
| Access hours | 06:00–22:00 |
| Routine visit chance | 0.10 per eligible tenant/day, before other conditions |
| Cell | 5 ft × 5 ft |
| Buildable custom parcel | integer 8–80 per dimension; world W=width+4, H=depth+6 |
| Maximum floor count | 5 |
| Render floor spacing | 1.9 world units (not feet) |

### Unit products and base construction cost
| Size | Cells frontage × depth | Area sq ft | Drive-up base | Interior base |
|---|---|---:|---:|---:|
| 5×5 | 1×1 | 25 | $420 | $231 |
| 5×10 | 1×2 | 50 | $620 | $341 |
| 10×10 | 2×2 | 100 | $980 | $539 |
| 10×20 | 2×4 | 200 | $1,650 | $908 |
Interior base = round(drive-up × 0.55); climate cost multiplier 1.35. Effective final construction quote remains authoritative.

### Market data (monthly rents and prospects/day at market price)
Size order 5×5, 5×10, 10×10, 10×20.
| Market | Base rents | Base daily demand | Climate premium | Upper-floor multiplier | Climate share |
|---|---|---|---:|---:|---:|
| Maple / Vista suburban | 75 / 118.75 / 187.5 / 325 | .35 / .70 / .80 / .35 | 1.35 | .92 | .30 |
| Urban infill | 106.25 / 168.75 / 268.75 / 450 | 1.30 / 1.80 / 1.30 / .35 | 1.30 | .95 | .60 |
| Rural highway | 56.25 / 87.5 / 137.5 / 237.5 | .30 / .70 / 1.10 / 1.00 | 1.30 | .90 | .15 |
| Blank suburban | 81.25 / 125 / 200 / 343.75 | .80 / 1.40 / 1.60 / .70 | 1.40 | .92 | .35 |
Maple data settled=.4; `Sim.settledDemand` uses .65 for pressure-on Maple GP career, else settled value when applicable; returns 1 without pressure, settled tuning or for scenario. Demand further depends on size, competitive share, review, promotions, ads, tier, seasonal and career-scale logic. Not a direct prediction.

### Base building tools
| Tool | Base catalog dollars | Unit / qualifier |
|---|---:|---|
| Drive aisle | 45 | per cell |
| Loading | 60 | per cell |
| Parking | 40 | per cell |
| Walkway | 25 | per cell |
| Covered canopy | 140 | per cell |
| Secure area | 20 | per edge |
| Office | 9,000 | static default 5×4, not effective min-size quote |
| Gate 10 / 15 / 30 ft | 3,500 / 4,500 / 8,000 | unified width-specific gate plan, 480 game min |
| Shell 1 / 2 floors | 32 / 58 | per cell, static entries; vertical plans separate |
| Hall | 12 | per cell |
| Standard / wide / automatic door | 650 / 1,800 / 3,600 | base |
| Elevator / stair | 9,500 / 2,800 | base |
| Light / camera / keypad | 200 / 500 / 900 | light radius 3.2; camera 5.5 |
| HVAC | 4,200 | 60 climate-cell capacity |
| Electrical upgrade | 6,500 | +40 kW |
| Water service | 2,400 | base |
| Restroom / fountain | 5,200 / 900 | base |
| Cart corral / cart | 250 / 180 | base |

### Staff base wages and abilities
| Role | Daily wage | Base work hours field | Capabilities |
|---|---:|---|---|
| Owner | 0 | 8 | make-ready, clean, carts, simple repair, office |
| Porter | 12.50 | 8 | make-ready, clean, carts |
| Tech | 20 | 8 | simple/complex repair |
| Clerk | 15 | not declared in role entry | office |
| Manager | 25 | not declared in role entry | management policies (not a generic repair role) |
Do not infer work schedules for roles without an explicit hours field from the table. Work capacity and additional administration logic are separate.

### Utility data
Base power kW: Maple 40, blank 30, urban 36, rural 26. Priority order (last shed first): office 2; gate 1; keypad .15; automatic door .8; light .2; camera .05; elevator 10; HVAC 12; restroom .4; fountain .2. All are kW per operating asset as defined in data; effective capacity depends on actual installation/service.

### Daily base OPEX coefficients
Base 18; per unit .25; light .35; camera .35; keypad .4; automatic door 1.2; elevator 5; HVAC plant 3; per climate cell .18; gate 1; restroom 1.5; fountain .3; power 1. Daily actual expense may differ with other logic. Payroll separate.

### Base work durations (game minutes)
Make-ready 150; cleaning 60; cart work 20; repair light 70; keypad 110; door 110; camera 80; elevator 260; HVAC 260; gate 140; preventive maintenance 60; restroom cleaning 40; fountain repair 60. These are static coefficients, not promises about dispatch or completion time.

### Effective formulas (source-read at `e29da8c`, DOC-02)
These close revision 1's "effective quote" gap for the main construction and finance paths. Read from source; not executed as gameplay.
| Formula | Value | Source |
|---|---|---|
| Unit row quote | round(base × (1.35 if climate) × count); climate premium shown as the exact remainder | `sim.js` plan (CT-01) |
| Unit build duration | 240 + 110 × count × √(sqft/50) game minutes | `sim.js` plan |
| Unit added OPEX | .25 per unit + (climate: .18 × sqft/25 per unit) per day | `sim.js` plan |
| Rush contractors | tier ≥ 2 only; total = round(quote × 1.25); duration × 0.5; not in instant/creative | `sim.js` payable |
| Construction cost index | 1.04^((day−1)/365) when career pressure is on, else 1 | `sim.js` costIdx |
| Office footprint (unified parcels) | min 2×3 (either orientation), max 10×10 tiles; cost = round(9,000 × w×h / 20) = $450 per tile; 1,440 min; one office per property | `sim.js` plan |
| Office expansion | 1-8 tiles per action, behind the entrance, max 10×10, quoted as an office footprint on a projected copy | `officeexpansion.js` |
| Gate by width | 10 ft $3,500; 15 ft $4,500; 30 ft $8,000 | `security.js` GATE_BUILD_PRICES |
| Vertical floor package (A = shell cells) | structure 26·A (600 + 14·A min); reinforcement 4·A per floor above planned max (600 + 4·A min); new freight elevator 9,500 + 1,900·max(0, f−1) (2,160 + 720·max(0, f−1) min) or landing extension 1,900 (720 min); optional stair landing 560 (240 min); fit-out = copied halls + units at standard prices | `vertical.js` verticalPlan |
| Vertical cancellation | full undo within 30 game minutes at stage 0; otherwise penalty 40% of unbuilt work; paid reinforcement retained with the building; locked after structural completion | `vertical.js` verticalRefund |
| Term loan limit | room = rent roll × 0.45 − existing monthly payments; limit = min($250,000, floor(PV(room, rate, months) / 5,000) × 5,000); 0 in unlimited mode and before tutorial graduation | `sim.js` loanLimit |
| Term loan rules | minimum $5,000; acquisition loans in $5,000 steps for graduated career only; rate 7.5% (6.5% at tier ≥ 3); 60 months (120 for career acquisition) | `sim.js` act_borrow, loanTerms |
| Collections timeline | past due at bill → late fee (policy, default $20) at day 5 → delinquent at day 15 → lien notice allowed from day 30 of non-payment, notice runs 14 days → auction/resolution per policy; "waive" clears fees and pushes the lien clock back 14 days | `sim.js` collections |

### Unit attachments (`unitupgrades.js` UPGRADE)
| Attachment | Price at build | Retrofit price | Daily cost | Power kW | Install minutes |
|---|---:|---:|---:|---:|---:|
| Unit light | 75 | 100 | .03 | .02 | 30 |
| Light | 100 | 150 | .35 | .20 | 60 |
| Camera | 500 | 500 | .35 | .05 | 120 |
Available in Career, every scenario and Sandbox; closed only during the guided tutorial and an active lesson (owner rule Nov 24, 2026; `upgradesEnabled`). Occupied units take outside-only retrofits (SI-1).

### Remaining numerical limits
Rent elasticity and conversion weights, task throughput under load, depreciation, retail pricing and every conditional scenario override were not re-derived; their modules are named in [MODULE-INVENTORY](MODULE-INVENTORY.md). Do not substitute historic GDD or generic storage-business assumptions.

### GP-11, GP-12 and Activity Hub values
| Value | Specification |
|---|---|
| Management decisions shown | At most 3 optional decisions |
| Decision rest period | 30 game days, sooner on material change; acting is recognized and rests the decision |
| Upper-floor pricing choice | Ground-floor asking rent by default, or market discount for new leases; existing leases unchanged. Market multipliers are in the market table above |
| Live Activity Hub activities | 2 of 25 registered IDs: MG-01 and MG-10 |
| MG-01 cleanliness reward | +0.03 cleanliness experience per eligible personal genuine tenant move-out turnaround |
| MG-01 reward cap | At most +0.06 in any rolling 30 game days |
| MG-01 cleanliness ceiling | 0.95 |
| MG-01 minimum tenancy | One month from the lease's own start day; account age never used |
| MG-01 cash reward | None |

Built-50 ($1,000) and built-100 ($2,000) construction credits are in the reward table in [ECONOMY-AND-PROGRESSION](ECONOMY-AND-PROGRESSION.md), with the PX-02D5 superseding totals annotation.
