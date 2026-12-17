# Local simulation guide

Start the server using the [README](../README.md). Use Labs at the top of the tour or the viewing menu. Exit or Escape returns to the cinematic stage. The separate Phase 02 file remains a visual showcase.

## Arm and control

1. Choose Simulation. Set yaw, shoulder and elbow in degrees. Compute FK updates the numerical wrist and 3D assembly. Expand the matrix section to inspect the input Jacobian and wrist transform.
2. Enter a position in metres and solve IK. Try (1.5,0,1.8). Select a valid branch or inspect the returned error. The last valid result stays visible on rejected input. Sample workspace toggles the reachable cloud.
3. Enter end angles and a duration in seconds. Generate trajectory before Play. A short duration returns a minimum time. Pause, resume, scrub, reset or replay. The plot selector switches joint, wrist and derivative series. Drag across a plot to zoom. CSV exports its complete series.
4. Grip block and Release block switch the illustrative tool. They do not change arm mass or control equations. Motion Control uses its own single-axis plant. Run two gain sets to compare the reference response, error and velocity.

## Warehouse and research

Choose a case and planner. Edit energy and horizon settings, then Plan routes. Compare A0–A2 runs the current jobs three ways. Pick a proposal to inspect it. A failure status and event list distinguish diagnostics from valid execution. Arrival and energy ledgers are tied to recorded ticks. Pause stops the playback clock. The battery charge control resets the next run's initial condition.

In Scenario Management, edit the ASCII map and JSON jobs. Validate and save copy creates a session-local custom case. Use Save scenario to retain a JSON file. The research generator independently uses its original four fixtures and generated jobs. Editing a custom case does not insert it into that dataset.

Choose Research, enter a count from 4 to 150 and seed, then run. The default is 104 cases with seed 17. Review success and failure counts, select a graph, inspect a trace and export JSON. Session results remain available when switching laboratories but are cleared on page reload. A failed case has no completed trajectory to play.

Challenge compares answers with fresh numerical queries. Sound is optional. Use Enable sound and Mix to set levels. Quick View lists chapters, and reduced motion selects discrete frames. No hardware is needed.
