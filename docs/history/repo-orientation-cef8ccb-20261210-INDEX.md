# Archive index: repository orientation files at cef8ccb

**Archived by DOC-01 revision 2 | December 10, 2026 | source `cef8ccb528fa7be601326750f6fbb499e0bdd482` (tree `d4e22a9d4b66d4c713b256265fde7cb98e2cbdd8`)**

Why: these seven files were the repository's orientation set until DOC-01. All seven predate SST RT v4 (adopted November 23, 2026): the README and four docs were last changed on November 14, 2026 (`0a42618`) and name "SST Project Runtime v3 revision 6"; the other two were last changed earlier (see the table). DOC-01 replaces them; this folder keeps them byte-for-byte so nothing is lost.

Layout: the folder keeps the original relative layout (root `README.md`, and `docs/` for the six docs), the same convention as the repository's existing `docs/history/before-master-promotion-records-20261030/`. The archived files are verbatim, so their own relative links are historical and are not maintained.

| Original path at cef8ccb | Archived path | Git blob id (original = archived) | Last changed |
|---|---|---|---|
| `README.md` | `docs/history/repo-orientation-cef8ccb-20261210/README.md` | `90559b80338d8116dbe8c0bfa18c0c1fd6416739` | 0a42618 2026-11-14 |
| `docs/CURRENT-STATUS.md` | `docs/history/repo-orientation-cef8ccb-20261210/docs/CURRENT-STATUS.md` | `464ac55220c619c0d49e94ddb6ecab11c534069e` | 0a42618 2026-11-14 |
| `docs/HANDOFF.md` | `docs/history/repo-orientation-cef8ccb-20261210/docs/HANDOFF.md` | `84a851d0eb127b8758fb3fd64c6215c87a489266` | 0a42618 2026-11-14 |
| `docs/INTEGRATION-SUMMARY.md` | `docs/history/repo-orientation-cef8ccb-20261210/docs/INTEGRATION-SUMMARY.md` | `64ff91ede4ac562e76645fb966f40fb799316453` | 8c639a4 2026-11-09 |
| `docs/PROJECT-OVERVIEW.md` | `docs/history/repo-orientation-cef8ccb-20261210/docs/PROJECT-OVERVIEW.md` | `5fd8d19470468da1506aa45490ed8181f23aa8b1` | 0a42618 2026-11-14 |
| `docs/RECOVERY-INDEX.md` | `docs/history/repo-orientation-cef8ccb-20261210/docs/RECOVERY-INDEX.md` | `f086157c92029029b11e7ec69085ec2df670c1ec` | 0a42618 2026-11-14 |
| `docs/TEST-MAINTENANCE.md` | `docs/history/repo-orientation-cef8ccb-20261210/docs/TEST-MAINTENANCE.md` | `d0aea71747e23e8c359fd0e10674a5425c66d50f` | 6d7b51e 2026-10-24 |

Check: for each row, `git hash-object <archived path>` must equal `git rev-parse cef8ccb:<original path>`.
