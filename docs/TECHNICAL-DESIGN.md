# Technical design and architecture

**Ownership documentation reconciliation | December 20, 2026 | gameplay baseline `e61b16db6c2b93391275836e05f29f2d8faf71cd` | tree `ba91d683532f84bf24753a28f76abc0963ab8641` | documentation-only, not integrated.**

## Current-source reconciliation
Current source keeps the JavaScript/Three.js engine and authoritative Sim. `rhythm.js` guards minute advancement, `flow.js` handles path tracing and session-only adaptive yard pacing, `stories.js` and customer accounts support persistent relationship goals, `worksite.js` draws stage-aware progress and `sim.js` validates customer routes. Current-version save generation remains sst-redevelopment-1; exact envelope remains source-defined in main.js. See [current module index](MODULE-INVENTORY.md).

The sections below retain DOC-02 source-pinned design and numeric evidence where not explicitly updated. Historical values and older scope statements must not override this current-source note or exact code.

## Deployment architecture
Static JavaScript ES modules, HTML/CSS, vendored Three.js through import map, WebAudio and browser persistence. No mandatory production server or compile-to-play dependency; Pages build tool stamps exact source. `index.html` creates `canvas#view`, `#bubbles`, `#ui` and portrait rotation alert. `main.js` imports simulation, renderer, UI, audio, startup/release guard, saves and content factories. GP-11/GP-12 guidance lives principally in `gp11mgmt.js` and `upperfloor.js`; Activity Hub registry and settlement contracts live in `hub.js`, first-person presentation in `hubplay.js`, move-out settlement/reward logic in `moveout.js`, and immersive MG-01 presentation in `moveoutfp.js`. `server/save_server.py` and cloud module exist; do not assume server is required for Pages or claim cloud service availability. `manifest.webmanifest` and icons present. Avoid inventing a service worker or PWA offline guarantee.

## Authority boundaries
```
User input / UI / Designer
       | reviewed action / dispatch
       v
Sim (saved s; derived D; events) <--- source data / scenario factories
       | state and derived views
       +-- finance, work, navigation, policy and reporting helpers
       +-- Renderer (read-only simulation presentation)
       +-- Audio / presentation events
       +-- main company orchestration / property switching
       +-- save encoding, local backup, durable checkpoint, archive
```
`Sim` class owns authoritative property state and dispatch. Derived caches and geometry rebuild from state. Renderer header explicitly states reads sim.s/sim.D and never mutates simulation state; no presentation-derived financial authority. Company container in `main.js` holds props (name/sim), active property and feed; property changes preserve speed and attach renderer/UI. Owner relocation is explicit. Finance projections and reviews are distinct from committed actions. Scenario seed selection handled at new start; catalogue start can be deterministic. `simulation-worker.js` and SDK workers exist; exact worker message contract not audited.

## Construction/access implementation
`sim.js` contains placement, route, operations, tick and action logic. `security.js` validates masks, fences and gate lanes, routing and recovery. `vertical.js` handles floor arrays, expansion plans and freight paths. `frontage.js`, `mapleaccess.js`, `fo1openings.js`, `fo1openings-data.js`, redevelopment modules provide authored geometry. `unitnumbering.js` and `unitupgrades.js` separate identity and equipment behavior. See mechanics and module inventory.

## Rendering and interaction
`render.js`: Three.js WebGL, quality levels with DPR caps 2/1.5/1, shared procedural textures, instanced architecture and scenery, pooled customers, scene disposal, camera fit/pan/rotate/zoom, per-floor visibility, overlays and status marks. Frame updates read actual state and animate equipment and agents. `audio.js`: procedural WebAudio, unlock on user gesture, separate effects/music/ambience gain, background handling. `performance.js`: grouped active/battery/idle callback stats, frame and RAF percentiles, CPU timing of sim/render/UI. CPU submission is not GPU timing. Portrait checks at 375×667 and 390×844, not physical-device proof. MG-HUB-1/MG-HUB-2 first-person interaction adds drag-look, virtual stick, tap-to-move, Guide, Run, Stop, elevators, stairs, wall sliding, Pause veil with held clock, and restoration of prior camera, floor and selection. GP-10 changed only the earlier presentation layer: scenery settings, groves, fog tint, night window glow, office sign/board and OPEN/CLOSED state built in `rend.officeG` (kept out of `staticG`, which tests count), plus a completion sparkle in `showcase.js`. The renderer still reads `sim.s`/`sim.D` and does not mutate simulation state.

## Save and state contract
`SAVE_GENERATION='sst-redevelopment-1'`, namespace `sst.redevelopment1`. Observed keys `.autosave.main`, `.autosave.backup`, `.kept.previous`, `.kept.archive`, `.probe`, `.probe.archive`, `.autosave.durable`. `main.js` imports local checkpoint writer, exit journal, durable save/recovery and archive. Current-generation save/load, manual Pause, designated saves and required fixtures protected; old disposable pre-release progress does not require migration. Do not bump generation or modify compatibility as part of documentation. The save envelope and the top-level state keys of three representative starts are documented in [reference/SAVE-STATE-SCHEMA.md](reference/SAVE-STATE-SCHEMA.md) (generated from source in DOC-01 r2). Later-play additions include `s.decisions`, `s.mkt.rollSnap`, `s.mkt.decSeen`, `s.hub`, `s.mg01` including reward history `rw`, transient task claim fields released on load, and `lease_closed.start` carrying the lease start day. Nested schemas and validation ordering are not exhaustively enumerated; source modules remain authority. Source bundles do not contain personal browser saves.

## Build identity and release
`version.js` resolves exact full SHA only from supported pinned hosts or deploy-time Pages stamp on expected host/path/repo. Mutable or unsupported URLs are `dev-unverified`, not exact. `tools/build-pages-site.mjs` generates stamped site. `pages.yml`: push master or explicit workflow_dispatch; full Git history checkout; Node 22 / Python 3.13; gate timeout 20 min; gate → build (stamp validation) → deploy. Pages deployment is consequential: a documentation-only master push can still trigger deployment. No push or workflow dispatch in DOC-02.

## Engineering maintenance
Prefer existing module boundaries and causal systems. Keep authoritative calculations in existing simulation/finance paths, read-only views separate. Avoid duplicate logic and broad rewrites. Protect `tests/headless/protected-files.json`, exact historical objects and fixtures. The full internal import graph (127 modules, 418 edges) and per-module exports are generated in [MODULE-INVENTORY](MODULE-INVENTORY.md) from exact `e29da8c`.

## Source anchors
[index.html](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/index.html), [js/main.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/main.js), [js/sim.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/sim.js), [js/render.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/render.js), [js/audio.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/audio.js), [js/performance.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/performance.js), [js/savegeneration.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/savegeneration.js), [js/version.js](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/js/version.js), [.github/workflows/pages.yml](https://github.com/EezzyE88/self-storage-tycoon-js/blob/e29da8cceb7f4d9ab7af3e31590b46da569cb589/.github/workflows/pages.yml).
