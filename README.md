# Self Storage Tycoon — Project documentation

**DOC-01 revision 2, final candidate • December 10, 2026 • documentation-only reconciliation package • source `cef8ccb` (GP-10 released) • awaiting ChatGPT oversight and owner acceptance**

Build the property. Run the business. Grow the company.

[Play the game](https://eezzye88.github.io/self-storage-tycoon-js/) · [Repository](https://github.com/EezzyE88/self-storage-tycoon-js) · [Exact released source cef8ccb](https://github.com/EezzyE88/self-storage-tycoon-js/commit/cef8ccb528fa7be601326750f6fbb499e0bdd482)

## Current orientation
- **Master = live = `cef8ccb528fa7be601326750f6fbb499e0bdd482`**, tree `d4e22a9d4b66d4c713b256265fde7cb98e2cbdd8` (observed December 10, 2026 via fresh clone, ls-remote, API and the live build stamp).
- GP-01 to GP-10 released and closed. No development objective is active. GP-11 is next on the provisional roadmap and is **not authorized**.
- SST RT v4 (adopted November 23, 2026) governs unchanged; copy in `governance/`. Budget $0.
- This package documents; it does not change source, branches, deployment or acceptance. It becomes repository documentation only if Eddie authorizes integration (see `APPLY.md` at the root of the DOC-01 package; package-only, not copied into the repository).
- HOLDs: on December 10, 2026 Eddie closed the November 24 scenario-replacement HOLD and the November 27-28 Office Retail / OCS-07 release HOLD as superseded; every other HOLD is unchanged ([register](docs/DECISIONS-AND-HOLDS.md)).
- Coverage and the remaining limits: [AUDIT-AND-COVERAGE](docs/AUDIT-AND-COVERAGE.md).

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
| History | [Integration history](docs/INTEGRATION-SUMMARY.md), [Commit lineage (525)](docs/reference/COMMIT-LINEAGE.md), [Deployment history (127 runs)](docs/reference/DEPLOYMENT-HISTORY.md) |
| QA, release and recovery | [Test maintenance](docs/TEST-MAINTENANCE.md), [Test manifest](docs/reference/TEST-MANIFEST.md), [Recovery](docs/RECOVERY-INDEX.md) |
| Maintaining these docs | [Documentation governance](docs/DOCUMENTATION-GOVERNANCE.md), [Handoff](docs/HANDOFF.md), `APPLY.md` (DOC-01 package only) |

## Package layout
| Folder | Contents | Authority |
|---|---|---|
| `docs/` | 19 current documents | Reconciled reference (final candidate; not adopted until accepted and integrated) |
| `docs/reference/` | 5 generated references (schema, test manifest, scenario atlas, commit lineage, deployment history) | Extracted from exact source/API; regenerate with `tools/` |
| `docs/history/repo-orientation-cef8ccb-20261210/` and its `-INDEX.md` | Repository README and six orientation docs, verbatim (blob ids match), with a dated index | Historical archive; same path in the repository after integration |
| `evidence/gp10_starter_cef8ccb/`, `evidence/gp09_starter_4aee584/` | Release starters, unchanged | Retained proof; package-only, cited by id through the [evidence citation register](docs/RECOVERY-INDEX.md#evidence-citation-register) |
| `previous-draft/` | Revision 1 package zip, byte-identical | Superseded draft, kept for traceability |
| `governance/` | SST RT v4 PDF | Governing runtime |
| `tools/` | Read-only extraction scripts and their outputs | Reproducibility |

Root files: `README.md`, `APPLY.md` (integration steps), `SOURCE-REFERENCES-AND-RECOVERY.md` (exact identities and recovery). `SHA256SUMS.txt` covers every file except itself.
