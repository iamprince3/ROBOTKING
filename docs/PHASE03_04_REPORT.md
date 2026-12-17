# ROBOTKING V1.0 · Combined Phase 03 + 04

Prince Kumar · 14 December 2026 · Private local build

The functional scope is implemented and passed the recorded local checks. The next decision is independent Phase 05 review. No publication or hardware integration was performed.

[Launch instructions](../README.md) · [Interactive evidence](../evidence/phase03_04/index.html) · [Walkthrough with sound](../evidence/phase03_04/recordings/ROBOTKING.mp4) · [Validation](VALIDATION_REPORT.md)

## Implementation and file map

|Milestone|Primary files|Delivered capability|
|---|---|---|
|A|backend/robotking/kinematics/arm.py, backend/tests/test_arm.py|Position FK/IK, Jacobian, reachable cloud, quintic motion, virtual control|
|B|backend/robotking/navigation/planner.py, energy/model.py, experiments/study.py, backend/archive.py, backend/verify.py, backend/tests/test_navigation.py|Three searches, independent conflict audit, charge and power ledger, scenario generation and trace verification|
|C|backend/robotking/api/app.py, backend/requirements.txt, Launch-ROBOTKING.ps1, frontend/src/labs/Studio.tsx, Chart.tsx, visual.ts, studio.css|Loopback FastAPI, React workspaces, uPlot, scene binding, transport, custom jobs, challenges and exports|
|D|frontend/src/story/director.ts, modules.ts, entry.ts, type.ts, sound.ts, frontend/src/scenes/warehouse.ts, frontend/src/universe.css, frontend/index.html|Absolute scroll evaluation, masked letter movement, depth lettering, original Web Audio layers, wheel and cargo motion, command actions|
|E|frontend/src/tests/browser.mjs, tour.mjs, labs.mjs, audio.mjs, studies.mjs, benchmark.mjs, film.mjs, mux.py and evidence/phase03_04|Original and revised regression evidence, API and compositor timings, browser screenshots, synthetic application mix and film|

Frontend package and lock files add React, React DOM, typings and uPlot. TypeScript includes TSX. The old offline study remains separate. The server provides the built UI and numerical API from a single local origin. The fixed fixture file and the original offline evidence were preserved.

## Findings

104 cases produced 312 proposals. A0 achieved 37 successful fleets. A1 and A2 each achieved 95, with no detected conflicts among their complete proposals. On those 95 matched successes, A2 used less estimated energy 49 times, tied 43 times and used more 3 times. Median paired change was −8 J. Results depend on synthetic costs and the generated maps.

The final run passed 17 Python tests and the previous proof tests. All 35 reverse image and pose pairs matched. The largest production script measured 352.38 kB. Headless Chrome used Intel UHD. The compositor draw interval median was 13.93 ms and p95 was 25.58 ms. No physical mobile or RTX result is claimed.

## Engineering reading list

- [Simulation manual](SIMULATION_USER_MANUAL.md), [Command Centre](COMMAND_CENTRE_MANUAL.md) and [API](API_REFERENCE.md)
- [Mathematical engine](ROBOTICS_MATHEMATICAL_ENGINE.md), [arm checks](KINEMATICS_VALIDATION.md) and [control plant](VIRTUAL_CONTROL_LAB.md)
- [Planning](MULTI_ROBOT_PLANNING.md), [energy](ENERGY_MODEL.md), [protocol](EXPERIMENT_METHODOLOGY.md) and [results](RESEARCH_RESULTS.md)
- [Sound architecture](SOUND_ENGINE_ARCHITECTURE.md), [audio sources](AUDIO_ASSET_MANIFEST.md), [performance](PERFORMANCE_REPORT.md) and [limitations](KNOWN_LIMITATIONS.md)

No account credit meter was available. No estimate is asserted.
