# Self Storage Tycoon — Project documentation

**DOC-02 incremental reconciliation | December 12, 2026 | released source `e29da8cceb7f4d9ab7af3e31590b46da569cb589` (MG-HUB-2 released and closed; tree `19c71efe7be6461d2492efeece498852e96d4da1`) | documentation-only successor; no gameplay, acceptance, HOLD, push, merge or deployment change.**

Build the property. Run the business. Grow the company.

[Play the game](https://eezzye88.github.io/self-storage-tycoon-js/) · [Repository](https://github.com/EezzyE88/self-storage-tycoon-js) · [Exact released source e29da8c](https://github.com/EezzyE88/self-storage-tycoon-js/commit/e29da8cceb7f4d9ab7af3e31590b46da569cb589)

## Current orientation
- **Master and live Pages were `e29da8cceb7f4d9ab7af3e31590b46da569cb589`**, tree `19c71efe7be6461d2492efeece498852e96d4da1`, when DOC-02 was prepared on December 12, 2026. This was verified from the remote master identity, exact local checkout and live build stamp. Reverify before consequential action; a later authorized release supersedes this dated statement.
- GP-01 through GP-12, DOC-01, MG-HUB-1, MG-HUB-2 and PX-REVIEW are closed. DOC-02 is the bounded documentation-only reconciliation against `e29da8c`; it changes no gameplay behavior.
- Only MG-01 Move-Out Turnaround and MG-10 Cart Roundup are live Activity Hub activities. All 25 catalogue IDs remain registered; the other 23 are planned, not implemented. MG-HUB-3 is not authorized.
- SST RT v4 (adopted November 23, 2026) governs unchanged. Budget $0. Push, merge, deployment, acceptance and spending remain separate decisions requiring explicit authorization.
- Graphical quality and sound concerns are retained for a future comprehensive Visual & Audio Overhaul. No isolated cosmetic refinement cycle is authorized.
- HOLDs: on December 10, 2026 Eddie closed the November 24 scenario-replacement HOLD and the November 27-28 Office Retail / OCS-07 release HOLD as superseded; every other HOLD is unchanged ([register](docs/DECISIONS-AND-HOLDS.md)).
- Coverage and evidence limits: [AUDIT-AND-COVERAGE](docs/AUDIT-AND-COVERAGE.md).

## Read in this order
| Need | Reference |
|---|---|
| Current status and roadmap | [Status](docs/CURRENT-STATUS.md), [Overview](docs/PROJECT-OVERVIEW.md), [Roadmap](docs/ROADMAP.md) |
| Decisions and HOLDs | [Decisions and HOLD register](docs/DECISIONS-AND-HOLDS.md) |
| Product design and player loop | [Living GDD](docs/GAME-DESIGN.md), [Original GDD crosswalk, 63 sections](docs/GDD-CROSSWALK.md) |
| Actual mechanics | [Systems register](docs/SYSTEMS-REGISTER.md), [Construction and operations](docs/MECHANICS.md) |
| Numbers and money | [Numerical catalogue and effective formulas](docs/NUMERICAL-SPEC.md), [Economy and progression](docs/ECONOMY-AND-PROGRESSION.md) |
| Content | [Scenarios and facilities](docs/SCENARIOS-AND-FACILITIES.md), [Scenario atlas](docs/reference/SCENARIO-ATLAS.md) |
| Engineering | [Technical design](docs/TECHNICAL-DESIGN.md), [Module inventory and import graph](docs/MODULE-INVENTORY.md), [Save/state schema](docs/reference/SAVE-STATE-SCHEMA.md) |
| History | [Integration history](docs/INTEGRATION-SUMMARY.md), [Commit lineage (539)](docs/reference/COMMIT-LINEAGE.md), [Deployment history (132 runs)](docs/reference/DEPLOYMENT-HISTORY.md) |
| QA, release and recovery | [Test maintenance](docs/TEST-MAINTENANCE.md), [Test manifest](docs/reference/TEST-MANIFEST.md), [Recovery](docs/RECOVERY-INDEX.md) |
| Maintaining these docs | [Documentation governance](docs/DOCUMENTATION-GOVERNANCE.md), [Handoff](docs/HANDOFF.md) |

## Repository documentation layout
| Path | Contents | Authority |
|---|---|---|
| `docs/` | Living status, design, mechanics, economy, roadmap, decisions and maintenance references | Reconciled by DOC-02 against released `e29da8c`; dated statements must be reverified after later releases |
| `docs/reference/` | Generated commit lineage, deployment history, save/state schema, scenario atlas and test manifest | Extracted or incrementally reconciled from exact source and retained evidence; method and limits are stated in each file |
| `docs/history/` | Historical orientation archives and dated records | Preserved; not current-state authority |
| `docs/releases/`, `docs/reviews/`, `docs/qa/`, `docs/candidates/`, `docs/checkpoints/` | Dated release, review, QA, candidate and checkpoint records | Historical evidence for their named source and date; do not rewrite to match later releases |
| Retained starters and release packages outside the repository | Runtime, release records, checksums and recovery evidence | Cited by identity and SHA-256 in the [evidence citation register](docs/RECOVERY-INDEX.md#evidence-citation-register); verify recipient access before dependent work |
