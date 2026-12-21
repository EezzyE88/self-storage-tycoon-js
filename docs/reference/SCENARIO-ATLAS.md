# Scenario atlas (built through the production catalogue path)

**DOC-02 incremental reconciliation | December 12, 2026 | released source `e29da8cceb7f4d9ab7af3e31590b46da569cb589` (MG-HUB-2 released and closed; tree `19c71efe7be6461d2492efeece498852e96d4da1`) | documentation-only successor; no gameplay, acceptance, HOLD, push, merge or deployment change.**

DOC-01 constructed each public scenario with `catalogueScenario(id, 12345, false)` from `js/fo1catalogue.js` in Node at `cef8ccb`. DOC-02 source-checked the post-DOC-01 scenario diff: GP-12 changed catalogue/results wording and elevator-wait measurement, while scenario starting values, goals, deadlines and failure rules in this atlas were not changed. DOC-02 therefore updates the source pin without claiming a new catalogue execution. Definitions are `PLAYABLE_SCENARIOS` from `js/scenarios.js` (the unified/playable set, including the Turnaround rent override and the Vertical/Climate buildout definitions). Seed 12345 is one deterministic sample: variable-start scenarios (Campus, Ironworks, Harborview, Vertical, Climate) and kit scenarios (Grand Opening, Chain, Storm) can start differently on other seeds. Grid W×H includes the 4-column/6-row context margin; the parcel box is the buildable area.

> **December 20, 2026 reconciliation:** Scenario definitions files fo1catalogue.js, scenarios.js and scenariocatalog.js have no diff from e29da8c to e61b16d; that does not prove constructed sample state is unchanged because shared Sim and other modules evolved. The table remains the prior seed-specific result; no regeneration or replay claimed.

## Starting state at seed 12345

| Scenario | Market | Grid W×H | Parcel cells | Cash | Units | Leased | Term debt | Staff |
|---|---|---|---|---:|---:|---:|---|---|
| Cedar Creek Storage Yard (`comeback`) | maple | 44×34 | 40×28 | $1,150 | 16 | 10 | none | owner |
| Campus Crunch (`campus`) | blank | 44×34 | 40×28 | $2,500 | 43 | 41 | none | owner |
| Go Vertical (`vertical`) | urban | 36×35 | 32×29 | $17,500 | 25 | 19 | none | owner |
| Climate Boom (`climate`) | blank | 44×34 | 40×28 | $21,000 | 19 | 13 | none | owner |
| Ironworks Lofts (`freightlift`) | urban | 36×28 | 32×22 | $6,000 | 77 | 60 | none | owner |
| Harborview Rate Reset (`ratereset`) | blank | 44×34 | 40×28 | $2,500 | 44 | 41 | none | owner |
| Maple Turnaround (`turnaround`) | maple | 44×34 | 40×28 | $7,000 | 23 | 12 | none | owner |
| Grand Opening (`grandopening`) | blank | 44×34 | 40×28 | $12,000 | 43 | 0 | $215,000 @ 7.5% / 60 mo | owner |
| The Chain Next Door (`chainnextdoor`) | urban | 44×34 | 40×28 | $12,000 | 59 | 55 | none | owner |
| Storm Season (`stormseason`) | rural | 44×34 | 40×28 | $8,000 | 36 | 34 | $120,000 @ 7.5% / 120 mo | owner |

## Unit mix at start (size / access / climate)

- **comeback**: 10x10/drive ×12, 5x10/drive ×4
- **campus**: 5x10/drive ×29, 5x5/drive ×14
- **vertical**: 10x20/interior ×10, 5x10/interior ×8, 5x5/interior ×7
- **climate**: 10x10/interior/climate ×4, 10x20/drive ×5, 5x10/interior/climate ×10
- **freightlift**: 5x10/interior ×28, 5x5/interior ×49
- **ratereset**: 10x10/drive ×14, 5x10/drive ×30
- **turnaround**: 10x10/drive ×6, 10x20/drive ×1, 5x10/drive ×2, 5x10/interior ×14
- **grandopening**: 10x10/drive ×16, 10x10/interior/climate ×7, 10x20/drive ×2, 5x10/interior/climate ×12, 5x5/interior/climate ×6
- **chainnextdoor**: 10x10/drive ×11, 10x10/interior/climate ×16, 10x20/drive ×4, 5x10/drive ×8, 5x10/interior/climate ×16, 5x5/interior/climate ×4
- **stormseason**: 10x10/drive ×12, 10x20/drive ×10, 5x10/drive ×14

## Goals, deadlines, holds and failure rules (exact definitions)

### Cedar Creek Storage Yard (`comeback`)
- Deadline: none; hold: none; winFrom: none
- Goals (label; evaluator key and threshold field `v`, whose direction and meaning the evaluator defines, e.g. `elevWait` v=6 means under 6 minutes and `upperRoll`/`yardRoll` v=0 are computed targets): Restore all six rear units (`cedarRestored`, v=6); Lease 3 restored units (`cedarLeased`, v=3); Reach $2,150 cash after bills and debt (`cedarCash`, v=2150)
- Fail rule: `null`
- Each run (catalogue text): Same start every run.

### Campus Crunch (`campus`)
- Deadline: 60; hold: 7; winFrom: none
- Goals (label; evaluator key and threshold field `v`, whose direction and meaning the evaluator defines, e.g. `elevWait` v=6 means under 6 minutes and `upperRoll`/`yardRoll` v=0 are computed targets): Occupancy at least 95% (`occ`, v=0.95); Operating result at least $3,000 over 30 days (`op30`, v=3000)
- Fail rule: `{"cashBelow": -1500, "cashDays": 10}`
- Each run (catalogue text): Same layout every run. Each new start draws one of three starting conditions (move-out count and rush day), and the starting tenants change.

### Go Vertical (`vertical`)
- Deadline: 65; hold: 7; winFrom: none
- Goals (label; evaluator key and threshold field `v`, whose direction and meaning the evaluator defines, e.g. `elevWait` v=6 means under 6 minutes and `upperRoll`/`yardRoll` v=0 are computed targets): 20 upper-floor units leased (`upperLeased`, v=20); Average elevator wait under 6 minutes, with recent riders (`elevWait`, v=6); Rent less operating costs and payroll of at least $5,000 over 30 days (`contrib30`, v=5000)
- Fail rule: `{"cashBelow": -5000, "cashDays": 14}`
- Each run (catalogue text): Same building every run. Each new start draws one of three starting conditions (Standard; a tired lift; or a busy street with $13,000 cash), and the starting tenants change.

### Climate Boom (`climate`)
- Deadline: 65; hold: 7; winFrom: none
- Goals (label; evaluator key and threshold field `v`, whose direction and meaning the evaluator defines, e.g. `elevWait` v=6 means under 6 minutes and `upperRoll`/`yardRoll` v=0 are computed targets): 22 climate-controlled units leased (`climateLeased`, v=22); Climate experience at least 95% (`climateScore`, v=0.95); Rent less operating costs and payroll of at least $4,000 over 30 days (`contrib30`, v=4000)
- Fail rule: `{"cashBelow": -5000, "cashDays": 14}`
- Each run (catalogue text): Same building every run. Each new start draws one of three starting conditions (Standard; a quiet market; or a wine-club rush with $16,500 cash), and the starting tenants change.

### Ironworks Lofts (`freightlift`)
- Deadline: 100; hold: 21; winFrom: none
- Goals (label; evaluator key and threshold field `v`, whose direction and meaning the evaluator defines, e.g. `elevWait` v=6 means under 6 minutes and `upperRoll`/`yardRoll` v=0 are computed targets): Upper-floor lease rent up by your target (`upperRoll`, v=0); Elevator in service at least 95% of hours (last 30 days) (`elevUptime30`, v=0.95); Positive operating result over 30 days (`op30`, v=1)
- Fail rule: `{"cashBelow": -1500, "cashDays": 14, "upperDownDays": 10}`
- Each run (catalogue text): Same layout every run. Each new start draws one of three starting conditions (elevator condition or upstairs tenants), and the starting tenants change.

### Harborview Rate Reset (`ratereset`)
- Deadline: 100; hold: 14; winFrom: 60
- Goals (label; evaluator key and threshold field `v`, whose direction and meaning the evaluator defines, e.g. `elevWait` v=6 means under 6 minutes and `upperRoll`/`yardRoll` v=0 are computed targets): Monthly lease rent from your 44 original units 15% above your start (`yardRoll`, v=0); Occupancy at least 92% (boat bays count) (`occ`, v=0.92)
- Fail rule: `{"cashBelow": -1500, "cashDays": 14}` — "Cash after bills and debt below -$1,500 for 14 days ends the run."
- Each run (catalogue text): Same layout every run. Each new start draws one of three market conditions, and the starting tenants and theft-wave day change.

### Maple Turnaround (`turnaround`)
- Deadline: 150; hold: none; winFrom: none
- Goals (label; evaluator key and threshold field `v`, whose direction and meaning the evaluator defines, e.g. `elevWait` v=6 means under 6 minutes and `upperRoll`/`yardRoll` v=0 are computed targets): Occupancy at least 95% (`occ`, v=0.95); Reputation at least 80% (`rep`, v=0.8); Monthly lease rent at least $3,550 (`roll`, v=3550)
- Fail rule: `{"cashBelow": -5000, "cashDays": 14}`
- Each run (catalogue text): Same start every run.

### Grand Opening (`grandopening`)
- Deadline: 210; hold: 14; winFrom: 100
- Goals (label; evaluator key and threshold field `v`, whose direction and meaning the evaluator defines, e.g. `elevWait` v=6 means under 6 minutes and `upperRoll`/`yardRoll` v=0 are computed targets): Occupancy at least 85% (`occ`, v=0.85); Operating profit covers loan payments 1.25 times (30 days) (`dscr`, v=1.25); Reputation at least 70% (`rep`, v=0.7)
- Fail rule: `{"cashBelow": -6000, "cashDays": 14}` — "Missing a lender check and not fixing it in 21 days, or cash after bills and debt below -$6,000 for 14 days, ends the run."
- Each run (catalogue text): Same empty facility every run; event days change.

### The Chain Next Door (`chainnextdoor`)
- Deadline: 180; hold: 14; winFrom: 120
- Goals (label; evaluator key and threshold field `v`, whose direction and meaning the evaluator defines, e.g. `elevWait` v=6 means under 6 minutes and `upperRoll`/`yardRoll` v=0 are computed targets): Occupancy at least 85% (`occ`, v=0.85); Paying rent at least 92% of where you started (`rollShare`, v=0.92); Reputation at least 80% (`rep`, v=0.8)
- Fail rule: `{"cashBelow": -8000, "cashDays": 14}` — "Occupancy under 62% for 14 days, or cash after bills and debt below -$8,000 for 14 days, ends the run."
- Each run (catalogue text): Same layout every run; event days, the chain’s opening day and the starting tenants change.

### Storm Season (`stormseason`)
- Deadline: 135; hold: 10; winFrom: 100
- Goals (label; evaluator key and threshold field `v`, whose direction and meaning the evaluator defines, e.g. `elevWait` v=6 means under 6 minutes and `upperRoll`/`yardRoll` v=0 are computed targets): Tenant satisfaction at least 72% (`sat`, v=0.72); Occupancy at least 88% (`occ`, v=0.88); All storm-damaged units repaired (`stormOpen`, v=1); Lights, cameras and gate working (`equipOk`, v=0.95); Cash after bills and debt at least $6,000 (`netLiquid`, v=6000)
- Fail rule: `{"cashBelow": -5000, "cashDays": 14}` — "Tenant satisfaction under 55% for 10 days, or cash after bills and debt below -$5,000 for 14 days, ends the run."
- Each run (catalogue text): Same layout every run; storm days and strength, and the starting tenants, change.
