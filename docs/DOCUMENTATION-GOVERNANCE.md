# Documentation maintenance and authority

**Ownership documentation reconciliation | December 20, 2026 | gameplay baseline `e61b16db6c2b93391275836e05f29f2d8faf71cd` | tree `ba91d683532f84bf24753a28f76abc0963ab8641` | documentation-only, not integrated.**

## Single living reference
README is the entry point; CURRENT-STATUS describes dated verified state; ROADMAP future order; GAME-DESIGN current design; GDD-CROSSWALK original target; MECHANICS, NUMERICAL-SPEC, ECONOMY-AND-PROGRESSION, SCENARIOS-AND-FACILITIES and TECHNICAL-DESIGN own their domains. MODULE-INVENTORY is the generated source path index and import graph; `reference/` holds the other generated references (schema, test manifest, scenario atlas, commit lineage, deployment history), regenerated or incrementally reconciled from an exact checkout and retained evidence, with method and limits stated. INTEGRATION-SUMMARY and RECOVERY-INDEX hold immutable checkpoint identities, links and evidence. DECISIONS-AND-HOLDS owns dispositions. TEST-MAINTENANCE explains current QA. Avoid duplicating large numerical tables across docs; link their owner file.

## Authority and maintenance
1. RT v4.1 and explicit owner decisions govern scope, release, HOLDs and protections. Do not revise RT or protected ENM through ordinary docs.
2. Exact released code establishes implemented behavior; accepted release evidence establishes tested behavior and deployment; a target design states intent, not actual behavior.
3. On discrepancy, document both with identity, date, evidence and disposition. Do not retune gameplay or clear a HOLD by editing a document.
4. At genuine release milestone, update status, changed domain specs, integration and recovery references, roadmap and affected decision entries. Retain original historical evidence unchanged. Use source-pinned links and named releases, not mutable labels alone.
5. Archive displaced orientation content verbatim with original relative layout and dated index. Do not delete legacy reports, fixtures, checksums or source history. No routine new reports when existing records suffice.
6. Track evidence as observed, recorded, owner-reported, inferred, or unavailable. State what was not inspected. Reuse existing proofs; do not require redundant audits of closed work.

## Incremental maintenance process
DOC-01 is the historical `cef8ccb` reconciliation integrated at `708aa0d`. DOC-02 is the incremental reconciliation against released `e29da8cceb7f4d9ab7af3e31590b46da569cb589`. Ownership reconciliation updates living references against e61b16d; prior orientation preserved verbatim. Future releases should not repeat a full documentation audit when the release record and affected-source diff are sufficient.

At each qualified/integrated release (not equivalent to gameplay acceptance), in one bounded documentation update:
1. Record exact commit, tree, parent or ancestry, review branch, workflow run, gate result, served-file result and rollback checkpoint from retained evidence.
2. Update CURRENT-STATUS, ROADMAP, INTEGRATION-SUMMARY and RECOVERY-INDEX.
3. Update only the domain documents whose behavior, numbers, scenarios, save state or technical structure changed.
4. Annotate DECISIONS-AND-HOLDS only for an explicit owner decision or a scope/evidence change; documentation never clears a HOLD.
5. Regenerate generated inventories whose inputs changed. If an input did not change, update the source pin only after a stated recheck; do not claim a regeneration that did not occur.
6. Add evidence-register rows for retained records by file identity and SHA-256. Mark unavailable evidence as unavailable; never reconstruct it from commit messages.
7. State physical-device evidence exactly: owner-reported result, waiver, general observation, or NOT RUN. Emulation is not a physical-device pass.
8. Verify the successor diff is documentation-only when that is the authorized scope, check relative links and stale current-state searches, and preserve historical archives unchanged.

No redundant audit, report or starter is required when the existing release record, recovery index and continuation starter already carry the needed identity and evidence. A documentation successor does not authorize push, merge, deployment or acceptance. A master push triggers the Pages workflow even when documentation-only. This successor is not authorized for integration or deployment while Grok works; reconcile against his qualified result first.

## Update pattern
Use revision/date/source header; pin source links. When a spec changes, state prior value, effective value, scope, authoritative implementation reference and evidence. Mark unresolved issues with the smallest accurate status (historical, accepted limitation, current reproduced, HOLD, PARKED, or evidence gap). A missing test alone is not a new HOLD. Keep source recovery separate from lightweight continuity starter.

## Evidence links
Current docs link only to (a) other files under `docs/` (including `docs/reference/` and `docs/history/`), and (b) commit-pinned GitHub URLs. Package-only or project-files evidence is cited by its id in the [evidence citation register](RECOVERY-INDEX.md#evidence-citation-register) with file name, SHA-256, package path and retained location. A new citation adds a register row first. This keeps every link valid both inside the DOC-01 package and after repository integration, without losing traceability. DOC-02 evidence rows E-06 onward follow the same rule.

## Archiving displaced documents
Archive displaced orientation content under `docs/history/<topic>-<short sha>-<yyyymmdd>/`, keeping the original relative layout (root files at the folder root, `docs/` files under its `docs/`), with a sibling `<folder name>-INDEX.md` listing original path, archived path, Git blob id and date. The DOC-01 archive is `docs/history/repo-orientation-cef8ccb-20261210/` with [its index](history/repo-orientation-cef8ccb-20261210-INDEX.md).
