# System architecture

## Boundary review

The proof contains a browser presentation and an independent Python arithmetic check. The diagram describes the proposed full system. No service runs in Phase 01.

~~~mermaid
flowchart LR
  Input[Versioned jobs and parameters] --> Gate[Schema and unit checks]
  Gate --> Runner[Deterministic Python runner]
  Runner --> Arm[FK and IK]
  Runner --> Routes[Grid search and reservations]
  Routes --> Energy[Integer energy model]
  Routes --> Audit[Independent trace audit]
  Arm --> Archive[Immutable run artifacts]
  Audit --> Archive
  Energy --> Archive
  Archive --> API[Read adapter]
  API --> Replay[Tick and frame selector]
  Replay --> View[One Three.js stage]
  API --> Charts[Accessible tables and charts]
  Native[Native scroll] --> Story[GSAP pose sampler]
  Story --> View
~~~

The runner owns simulated time. The frontend owns playback time. User edits create a new input snapshot and run ID. An immutable snapshot prevents a late response changing the experiment currently selected. Discard stale responses by request ID. Never import scene classes into Python or infer measurements from meshes.

|Module|Ownership and interface|
|---|---|
|backend/robotking/kinematics|Pure fk, ik, Jacobian, constraints and sampled trajectory using SI inputs|
|navigation|Pure grid queries and search. Consume energy through an injected step-cost function. Independent pair audit reads completed paths.|
|energy|Versioned coefficients and integer action charges. No dependency on search.|
|experiments|Validate scenarios, own tick order, measure planning, serialize events and audit output|
|api|Future local FastAPI adapter. Reject unknown schema, invalid numbers, oversized grids and untrusted paths. No arbitrary file operations.|
|frontend/src/api|Decode schema, validate units and map world coordinates once|
|story and scenes|Progress and render lifecycle. No scientific mutations.|
|labs, research and components|Future input forms, run selectors, text summaries and chart controls with keyboard access|

Proposed v1 transport uses POST /v1/runs with {schema, scenario_id, strategy, seed, model_version} returning {run_id, input_sha256, status}. GET /v1/runs/{id} returns manifest, paths indexed by robot and tick, conflicts, metrics and failure reason. Use 422 for bad input and 404 for missing IDs. Planning failure is a valid run outcome. Use explicit unit suffixes and null for unavailable quantities. Local JSON fixtures can exercise the same decoder offline.

## Dependency decisions

Installed and locked via npm on Windows with Node 24.20.0 and npm 11.19.0. Three 0.187.0 and GSAP 3.15.1 are runtime dependencies. Vite 8.4.2, TypeScript 7.0.2, @types/three 0.187.0 and Playwright 1.66.0 support build and test. Python 3.14.7 runs standard-library reference arithmetic. See package-lock.json for transitive versions. Compatibility applies only to this combination and the tested Chrome build.

Direct Three.js gives a single owner for one scene. Reassess React and React Three Fiber when workspace state or reusable views justify them. Never mount a second renderer alongside the proof. Defer Tailwind and Framer Motion until shared styles or independent panel transitions need them. Defer NumPy, SciPy, FastAPI, Pytest and Vitest until their respective computation, API and test suites exist. Validate and lock those versions at adoption.

## Performance plan

Target Lenovo LOQ, RTX 3050 6 GB, 16 GB RAM. Objectives of 60 fps desktop and 30 fps constrained devices remain unmeasured. Profile frame times, peak texture memory, draw calls and long tasks in a visible browser before choosing budgets.

- Keep one WebGL context. Render on demand during scrub. In the full platform suspend hidden tabs and offscreen playback, then sample the current position on return.
- Lazy-load rooms and prefetch adjacent assets. Pool geometries and instance racks, markers and bolts. Current proof still uses individual meshes. Share material references and release resources on last use.
- Start with 1K mipmapped maps, reserve 2K for close inspection, measure compressed texture support. Reduce reflection resolution, shadows then pixel ratio from 1.5 toward 1 if sustained frame cost exceeds target. Restore after a stable interval to avoid oscillation.
- Keep text in HTML. Offer static summaries, reduced motion and a compact projection. Test touch, orientation changes, 200% zoom and WebGL context restoration on actual devices before broad approval.
