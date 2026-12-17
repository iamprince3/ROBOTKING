# ROBOTKING V1.0 · Phase 01 design and closeout

**BEYOND MACHINES. BEYOND IMAGINATION.**  
Developer Prince Kumar · 14 December 2026 · Private local project

**Decision.** The native-scroll design passes the single-room Chrome proof. The scientific contracts are ready for implementation review. Phase 02 has not started. The only supplied attachment was the pasted brief. No separate Engineering Design Document was available to reconcile, so acceptance is limited to that brief.

## Experience and research

The headquarters moves from a close study of an articulated arm to the consequences of coordinating three warehouse robots. Amber marks physical articulation and the visitor route. Teal identifies selected technical data. The same coordinate adapter and playback contract should connect the educational views to audited results.

The study asks how coordination and energy-aware planning affect completion time, estimated energy consumption and conflict-free performance. Compare independent A*, prioritized space-time A* and energy-aware prioritized planning under fixed tasks. Preserve failed and conflicting plans as separate outcomes. No strategy ranking or power measurement is claimed.

## Design package

|Area|Files and decisions|
|---|---|
|Scope and evidence|[Requirements](REQUIREMENTS.md), [research register](RESEARCH_REGISTER.md), [validation and risks](VALIDATION_PLAN.md). R1–R10 cover primary literature, educational sources and official documentation with access notes.|
|Simulation|[Arm specification](ROBOT_MODEL_SPECIFICATION.md), [mathematical models](MATHEMATICAL_MODELS.md), [warehouse design](WAREHOUSE_SCENARIO_DESIGN.md) and [experiment protocol](EXPERIMENT_PROTOCOL.md). Explicit SI frames, signed radial inverse, discrete reservations, synthetic joules and paired comparisons.|
|Experience|[Storyboard](ANIMATION_STORYBOARD.md), [asset manifest](ASSET_MANIFEST.md) and [scroll engine](SCROLL_ENGINE_DESIGN.md). Seven connected rooms, one procedural proof.|
|Engineering|[System architecture](SYSTEM_ARCHITECTURE.md) and [roadmap](DEVELOPMENT_ROADMAP.md). Independent Python computations feed immutable replay data. One renderer follows native scroll.|

## Implementation inventory

- [README](../README.md), [.gitignore](../.gitignore), modular source and evidence directories with placeholders for future work.
- [HTML](../frontend/index.html), [styles](../frontend/src/style.css), [scroll controller](../frontend/src/story/main.ts), [Three.js chamber](../frontend/src/scenes/chamber.ts) and [Playwright test](../frontend/src/tests/browser.mjs).
- [Package manifest](../frontend/package.json), [lockfile](../frontend/package-lock.json) and [compiler settings](../frontend/tsconfig.json).
- [Four scenario fixtures](../scenarios/warehouse-v1.json), [independent arithmetic checks](../backend/tests/design_checks.py) and [results](../evidence/design-checks.txt). Maximum sampled Jacobian discrepancy 2.68 × 10⁻¹⁰ m/rad. Maximum planar inverse residual 5.44 × 10⁻¹⁶ m with yaw supplied.

## Browser acceptance

Chrome 158.0.8127.109, headless, 1280 × 800. Production build passed. [Recorded samples](../evidence/browser.json) include scroll offset, pin position, progress, eye xyz, quaternion xyzw, yaw, two mesh angles and light intensity in that order within pose.

|Offset px|Progress|Forward capture|Return capture|
|---:|---:|---|---|
|0|0%|[Start](../evidence/screenshots/forward-0.png)|[Identical](../evidence/screenshots/reverse-0.png)|
|600|25%|[Quarter](../evidence/screenshots/forward-25.png)|[Identical](../evidence/screenshots/reverse-25.png)|
|1200|50%|[Midpoint](../evidence/screenshots/forward-50.png)|[Identical](../evidence/screenshots/reverse-50.png)|
|1800|75%|[Three quarters](../evidence/screenshots/forward-75.png)|[Identical](../evidence/screenshots/reverse-75.png)|
|2400|100%|[End](../evidence/screenshots/forward-100.png)|Turnaround|

All nine stops remained stable between reads. All four repeated poses and PNG files matched exactly. PageDown, End, Home, notes and return anchors passed with settling time. Reduced motion removed pinning. A simulated canvas failure retained the notes link. [Portrait preview](../evidence/screenshots/portrait.png) uses a 390 × 844 desktop browser viewport.

## Readiness and limits

Only the presentation arm is animated. No scientific backend, completed planner, measured warehouse comparison or hardware connection exists. The next gate is verification of the scientific core against these reference cases. Address the [risk register](VALIDATION_PLAN.md) before broad approval, especially the missing separate specification, uncalibrated energy assumptions, single-browser coverage and unmeasured workstation performance. No publication or license assignment occurred.
