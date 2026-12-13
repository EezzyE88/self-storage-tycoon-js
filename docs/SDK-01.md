# SST Scenario Development Kit

> DOC-02 note: source pin reconciled to released `e29da8c`; instructions below are otherwise preserved.


Serve the repository over local HTTP, then open `tools/layout-studio.html`. The tools run locally without an account or any service. Use `index.html` for the game.

## Layout Studio

Pick the buildable width and depth (8–80 tiles on either axis), then start an empty parcel or load a sample. One tile represents 5 ft. Tap assets into place. Area tools take two corners. Use the facing control for doors and gates. The command editor exposes the full production build arguments and can be edited by hand or generated in JavaScript. Invalid commands identify the first rejected placement. Replay always starts on an empty parcel, and a rejected edit leaves the previous draft available.

Catalogue inspection includes inherited wear, damage and staffing. “Use as editable draft” converts the selected opening to native build commands and reconstructs its layout. It drops operational history and scenario-specific conditions. To keep those conditions, select the catalogue opening in Scenario Composer.

`js/sdk-layout.js` exports `build`, `driveRow`, `interiorWing`, `replayLayout`, `catalogueLayout` and `auditLayout`. For climate wings, supply HVAC and electrical service with normal construction commands as needed. Keep the audit visible while designing parking, loading, gate staging and staff routes. Opening readiness and the notices come from the simulator. Parking counts are simulator parking tiles. Check aisle widths and vehicle paths in play.

## Scenario Composer and Simulation Lab

A version 1 scenario document selects either a catalogue `base` or a new `layout`. A new layout needs at least one goal. Supported goal metrics are occupancy (`occ`), rent roll (`roll`) and reputation (`rep`). Optional fields include `name`, `cash`, `staff`, `demand`, `deadline` and, on newly built layouts, `inheritedLeases`. A `null` deadline leaves the run open-ended. Catalogue scenarios with their own objective logic keep their specialized rules. Export the editable JSON to resume authoring, or import the playable save from the game's Load screen. Imported scenarios start paused.

The Lab runs each seed and rent factor using SST's actual simulation. Exported results include daily cash, leases, move-outs, occupancy, rent roll, reputation and goal state. `simulateScenario` also accepts `reloadDay` or a `schedule` of native actions keyed by scenario day. This supports matched pricing, staffing and timing experiments. For established scenarios, sustained victories still need strategy-specific trials and a player review.

## In-game construction

Empty sandbox starts expose parcel width and depth under Advanced settings. Unified lots support 10 ft and 15 ft single gates and 30 ft dual gates. The office tool offers compact through large footprints. On unified properties outside the tutorial, select an operating office for a priced one-tile addition behind its current entrance. The addition takes effect on confirmation, preserves the office ID and door, and rechecks the current footprint, price and access.

Run the focused checks with `node tests/headless/tsdk01.mjs`.
