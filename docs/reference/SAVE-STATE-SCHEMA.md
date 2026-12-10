# Save and state schema

**DOC-01 revision 2 | December 10, 2026 | source `cef8ccb528fa7be601326750f6fbb499e0bdd482` (tree `d4e22a9d4b66d4c713b256265fde7cb98e2cbdd8`) | generated reference, read-only extraction.**

## Save envelope (source-read)
- Save generation: `sst-redevelopment-1` ([js/savegeneration.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/cef8ccb528fa7be601326750f6fbb499e0bdd482/js/savegeneration.js)); every property state carries `saveGeneration`, and `saveJSON` in [js/main.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/cef8ccb528fa7be601326750f6fbb499e0bdd482/js/main.js) refuses to save a property from a different generation. Loading rejects any other generation (`main.js`, generation check before restore).
- Company save (any company with at least one property in `C.props`): `{ company: 1, saveGeneration, active, ownerSite, feed, propertySales?, props: [{ name, s }] }`. Otherwise a bare property state is saved.
- `uiView` and `uiCam` (selected floor view and player camera) are added beside the active property state at save time and removed on load; tour/follow/photo cameras are not saved.
- Storage layers in `main.js`: local checkpoint writer and exit journal (`js/localsave.js`), durable IndexedDB checkpoint and recovery (`js/durablesave.js`), archive (`js/savearchive.js`), optional server copy (`server/save_server.py`, `js/cloud.js`; not used by the Pages build). Restore selects among durable, journal, browser, server and backup records (`main.js` select()).
- Owner-designated saves: none recorded in project memory or retained records as of this revision. Pre-release gameplay saves are disposable under RT v4; current-version save/load must keep working.

## Top-level property state keys (the `s` object saved per property)

Observed by constructing three starts through the production catalogue (`tools/schema.mjs`): Maple career start (seed 4401), Grand Opening scenario (seed 12345) and the sandbox Starter facility. "—" means the key is absent at that start (keys can be added later during play, for example by company goals, retail or scenario systems; this table is the start-of-game shape, not every key a long save can hold). JSON size of each start state: maple 35,184 bytes, scenario_grandopening 35,929 bytes, sandbox_starter 17,261 bytes.

| Key | Maple career | Grand Opening | Sandbox Starter |
|---|---|---|---|
| `H` | number | number | number |
| `W` | number | number | number |
| `agents` | array(1) | array(1) | array(0) |
| `auction` | null | null | null |
| `carts` | array(3) | array(3) | array(0) |
| `cash` | number | number | number |
| `coTier` | number | number | number |
| `convos` | array(0) | array(0) | array(0) |
| `cr01` | object(2 keys) | object(2 keys) | object(2 keys) |
| `creative` | boolean | boolean | boolean |
| `customerAccounts` | object(22 keys) | object(0 keys) | object(0 keys) |
| `days` | array(0) | array(0) | array(0) |
| `debt` | array(0) | array(1) | array(0) |
| `dirt` | array(2) | array(2) | array(2) |
| `exp` | object(8 keys) | object(8 keys) | object(8 keys) |
| `finance` | object(6 keys) | object(6 keys) | object(6 keys) |
| `gateAccess` | object(4 keys) | object(4 keys) | object(6 keys) |
| `ground` | array(1496) | array(1496) | array(1496) |
| `hall` | array(2) | array(2) | array(2) |
| `lastCommit` | null | null | null |
| `leases` | object(22 keys) | object(0 keys) | object(0 keys) |
| `ledger` | array(0) | array(0) | array(0) |
| `lesson` | — | null | — |
| `loan` | object(2 keys) | object(2 keys) | object(2 keys) |
| `lost` | object(0 keys) | object(0 keys) | object(0 keys) |
| `lostToday` | object(0 keys) | object(0 keys) | object(0 keys) |
| `market` | object(2 keys) | object(2 keys) | object(2 keys) |
| `mgrLog` | array(0) | array(0) | array(0) |
| `milestones` | object(0 keys) | object(0 keys) | object(0 keys) |
| `mkt` | object(7 keys) | object(7 keys) | object(7 keys) |
| `mode` | string | string | string |
| `nextId` | number | number | number |
| `objects` | object(33 keys) | object(62 keys) | object(0 keys) |
| `officeQ` | array(0) | array(0) | array(0) |
| `open` | boolean | boolean | boolean |
| `opts` | — | object(2 keys) | object(3 keys) |
| `orders` | array(0) | array(0) | array(0) |
| `parcel` | object(4 keys) | object(4 keys) | object(4 keys) |
| `policies` | object(9 keys) | object(9 keys) | object(9 keys) |
| `powerBase` | number | number | number |
| `rngS` | number | number | number |
| `saveGeneration` | string | string | string |
| `sb` | — | — | object(14 keys) |
| `scenario` | — | object(12 keys) | — |
| `secure` | array(1496) | array(1496) | — |
| `seed` | number | number | number |
| `speed` | number | number | number |
| `staff` | array(1) | array(1) | array(1) |
| `structV` | number | number | number |
| `supplies` | object(6 keys) | object(6 keys) | object(6 keys) |
| `t` | number | number | number |
| `tasks` | array(1) | array(0) | array(0) |
| `tenants` | object(22 keys) | object(0 keys) | object(0 keys) |
| `thoughts` | array(0) | array(0) | array(0) |
| `today` | object(16 keys) | object(16 keys) | object(16 keys) |
| `tut` | object(6 keys) | object(4 keys) | object(4 keys) |
| `unitNumbering` | object(3 keys) | object(3 keys) | object(3 keys) |
| `unitRoles` | object(2 keys) | object(0 keys) | object(0 keys) |
| `v` | number | number | number |
| `vehicles` | array(0) | array(0) | array(0) |
| `visits` | array(1) | array(0) | array(0) |
| `weather` | string | string | string |
| `workReport` | object(3 keys) | object(3 keys) | object(3 keys) |

## Not covered
Nested object schemas (objects, leases, tenants, orders, finance, retail, admin ledgers), every key that appears only after play, and validation order on load were not exhaustively enumerated. Source modules remain the authority. No save format or generation was changed.
