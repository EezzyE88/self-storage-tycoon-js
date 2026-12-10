# Documentation maintenance and authority

**DOC-01 revision 2 | December 10, 2026 | source `cef8ccb528fa7be601326750f6fbb499e0bdd482` (GP-10 released; tree `d4e22a9d4b66d4c713b256265fde7cb98e2cbdd8`) | Final candidate for ChatGPT oversight and owner acceptance; not adopted.**

## Single living reference
README is the entry point; CURRENT-STATUS describes dated verified state; ROADMAP future order; GAME-DESIGN current design; GDD-CROSSWALK original target; MECHANICS, NUMERICAL-SPEC, ECONOMY-AND-PROGRESSION, SCENARIOS-AND-FACILITIES and TECHNICAL-DESIGN own their domains. MODULE-INVENTORY is the generated source path index and import graph; `reference/` holds the other generated references (schema, test manifest, scenario atlas, commit lineage, deployment history), regenerated with `tools/` from an exact checkout. INTEGRATION-SUMMARY and RECOVERY-INDEX hold immutable checkpoint identities, links and evidence. DECISIONS-AND-HOLDS owns dispositions. TEST-MAINTENANCE explains current QA. Avoid duplicating large numerical tables across docs; link their owner file.

## Authority and maintenance
1. RT v4 and explicit owner decisions govern scope, release, HOLDs and protections. Do not revise RT or protected ENM through ordinary docs.
2. Exact released code establishes implemented behavior; accepted release evidence establishes tested behavior and deployment; a target design states intent, not actual behavior.
3. On discrepancy, document both with identity, date, evidence and disposition. Do not retune gameplay or clear a HOLD by editing a document.
4. At genuine release milestone, update status, changed domain specs, integration and recovery references, roadmap and affected decision entries. Retain original historical evidence unchanged. Use source-pinned links and named releases, not mutable labels alone.
5. Archive displaced orientation content verbatim with original relative layout and dated index. Do not delete legacy reports, fixtures, checksums or source history. No routine new reports when existing records suffice.
6. Track evidence as observed, recorded, owner-reported, inferred, or unavailable. State what was not inspected. Reuse existing proofs; do not require redundant audits of closed work.

## Integration
Review against the latest released checkpoint (cef8ccb at revision 2). GP-10 is released, so this is a clean boundary; no development work is active. This package is not a Git commit or authorization. Apply only listed documentation paths; no workflow, JS, CSS, fixtures, tests or runtime byte changes. Owner retains authorization for push/merge/deploy/acceptance. Master push triggers Pages even if docs-only; do not accidentally deploy by synchronizing docs. See APPLY.md.

## Update pattern
Use revision/date/source header; pin source links. When a spec changes, state prior value, effective value, scope, authoritative implementation reference and evidence. Mark unresolved issues with the smallest accurate status (historical, accepted limitation, current reproduced, HOLD, PARKED, or evidence gap). A missing test alone is not a new HOLD. Keep source recovery separate from lightweight continuity starter.

## Evidence links
Current docs link only to (a) other files under `docs/` (including `docs/reference/` and `docs/history/`), and (b) commit-pinned GitHub URLs. Package-only or project-files evidence is cited by its id in the [evidence citation register](RECOVERY-INDEX.md#evidence-citation-register) with file name, SHA-256, package path and retained location. A new citation adds a register row first. This keeps every link valid both inside the DOC-01 package and after repository integration, without losing traceability.

## Archiving displaced documents
Archive displaced orientation content under `docs/history/<topic>-<short sha>-<yyyymmdd>/`, keeping the original relative layout (root files at the folder root, `docs/` files under its `docs/`), with a sibling `<folder name>-INDEX.md` listing original path, archived path, Git blob id and date. The DOC-01 archive is `docs/history/repo-orientation-cef8ccb-20261210/` with [its index](history/repo-orientation-cef8ccb-20261210-INDEX.md).

