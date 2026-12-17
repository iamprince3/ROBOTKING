# Known limitations · Phase 02

- The camera journey demonstrates concepts. Joint poses, wiring, clearances, spherical envelope, vehicle motion and energy coefficients are illustrative. No solver, routing algorithm, run archive or physical connection exists.
- The warehouse visualizes the lanes fixture only. Other fixtures remain available for future scientific tests. Research Experiments, Energy Analysis and Scenario Management open development-status descriptions.
- The material cutaway is an open plane. It does not cap cross-sections. Some exploded components can extend outside a narrow viewport. Projected labels are culled for screen overlap and bounds, without a depth-based occlusion test. Named part controls remain available.
- Smooth camera interpolation passes the measured seams. Captions change at chapter boundaries, while mesh visibility and wireframe states use thresholds. The camera has no general collision solver. Extreme aspect ratios and manual orbits may expose seams or equipment.
- Contact shading, one selective shadow map and environment reflections approximate lighting. There are no planar ray-traced reflections or depth-of-field pass. The desktop 95th percentile update time exceeded the 60 Hz frame budget.
- Headless Chrome selected Intel UHD. Physical phones, the discrete RTX adapter, Safari, Firefox, GPU memory use and sustained visible frame rates are unverified. Stable renderer counters do not establish absence of all leaks.
- A live context loss does not reconstruct the scene. Reload to recover. Changing reduced-motion preference reloads the page. The static offline file includes the full script even when opening Quick View. The Vite route defers the script.
- The project is local and private. No public deployment, third-party redistribution approval or new project license is included.

## Phase 03 + 04 · current application

The limitations above apply to the archived Phase 02 showcase. The full local application now provides numerical plans, arm calculations, experiments, plots and exports. Remaining limits follow.

- RK-03 is a three-axis educational position model. The gripper and block illustrate interaction without payload physics. Deck checks sample centrelines. Joint dynamics, continuous clearance and collision-free arm motion are outside the model. The independent PID example is a linear single-axis exercise.
- Each warehouse agent is a point carrying one job. Plans use integer seconds, instantaneous heading changes within a tick, fixed priorities and a finite horizon. Fractional playback interpolates adjacent states. No continuous body or turning-radius validation is implied.
- A0 and A1 may show infeasible proposals for diagnosis. A depleted proposal can be inspected beyond its energy limit with displayed SOC clamped to zero. Those paths do not count as successful execution. Charge resets the next run's starting SOC. There is no mid-route charge scheduler, battery chemistry or measured power calibration.
- The generator varies task assignments across a small family of maps. Results include one blocked control and limited-charge cases. Changing a saved custom map affects interactive planning, while the seeded study uses its own generator. No statistical population or universal efficiency claim is supported.
- The app uses session memory and explicit downloads. Reloading clears unsaved settings. There is no database or account system. Workspaces require the loopback Python service. The offline Phase 02 film and HTML cannot perform numerical experiments.
- Mechanical audio is synthesized. Timing is driven by sampled displacement, so seeking, direction changes or low frame rates can affect envelopes. A cooldown can suppress closely spaced transients. The film aligns independently captured tracks by clock offsets. No acoustic realism study or sample-accurate AV synchronization is claimed.
- Browser checks used Chrome on Intel UHD. Physical mobile, RTX performance, other browsers, prolonged stress testing and assistive technology certification remain unverified. Performance varies with concurrent workloads. The test stack reported one Starlette/AnyIO deprecation warning.
- Phase 05 independent review, documentary production and publication have not started.
