# Validation plan and execution record

## Executed on 14 December 2026

|Gate|Method and result|Scope|
|---|---|---|
|Research|Checked author, title and source records against university, publisher, arXiv and official documentation pages or indexed extracts. Access depth recorded per entry.|No full literature replication.|
|Design review|Traced axis mapping, endpoint definition, units, reserve-through-goal rule and unavailable metrics across contracts. Reviewed first and last desktop captures and portrait framing.|Internal review. Geometry uses illustrative shells.|
|Build|npm ls, TypeScript no-emit and Vite production build passed. npm reported zero vulnerabilities during installation.|Bundle size warning retained.|
|Analytical checks|[Python output](../evidence/design-checks.txt) records 27 poses, central differences at 1e−6 rad and both planar branches using known yaw, plus two reference FK poses. Peak derivative sampled at 101 values. Five scripted stops within limits.|Algebra only. Full branch selection, axis degeneracy and runtime solver remain open.|
|Fixtures|Validated grid shape, endpoints, step charges and direct-route or blocked control observations in all four cases.|No pathfinder execution.|
|Browser|[JSON](../evidence/browser.json) and [captures](../evidence/screenshots) from headless desktop Chrome. Tested wheel progress, settled samples, reverse pose and exact PNG equality, keyboard and anchors, reduced motion and simulated missing canvas context.|One browser, one desktop size and portrait resize. No performance inference.|

## Required before later scientific use

- FK at zero must return (2.26,0,0.58) m. Check transformed basis vectors and RᵀR≈I, det R≈1. Compare analytic Jacobians with central differences away from boundaries and rank at extension.
- Round-trip a fixed seeded set of valid poses through target IK and FK with residual ≤1e−8 m. Include negative radial reach, yaw-free targets, shell boundaries, just-outside values, hard stops, NaN and below-deck rejection. Inspect continuity near equal-cost branches.
- Test quintic endpoint velocity and acceleration, speed bounds, sampling endpoints and invalid knot order. Flag between-sample penetrations as unresolved until continuous checking exists.
- Compare A0 to BFS on small grids and A2 single-agent costs to uniform-cost search on the same time-heading graph. Test later occupation of a goal, reverse edges, following, triple vertex events, wait heading and horizon tick 64.
- Recompute every energy total outside the planner and check 3600 J = 1 Wh. Repeat traces across fresh processes and different playback rates. Separate runtime variance from output divergence.
- For later rooms seek across boundaries in both directions. Test orientation, zoom, touch, tab focus, keyboard skip links, preference changes, lost context, offscreen suspension and repeated disposal. Measure GPU memory and frame-time percentiles separately on the target machine.

## Open risks

|Risk|Next verification|
|---|---|
|No separate design attachment identified|Reconcile any additional document before extending contracts.|
|Limited access to some research texts|Check exact algorithm statements and assumptions against originals before making optimality claims.|
|Synthetic costs and tiny fixtures favour particular routes|Run sensitivity blocks and add independently specified larger layouts before external claims.|
|Point robots, instantaneous turns, sampled clearance|Keep outputs educational. Model swept footprints only under a new contract.|
|Priority starvation or horizon failure|Report failure causes and test order permutations.|
|Single 658.89 kB minified JS chunk and repeated draw calls|Profile, lazy-load and instance before scaling.|
|Chrome timing, dynamic viewport changes and pin rounding|Allow native scroll to settle. Recheck rapid keyboard input, small landscape screens and additional engines.|
|Generated reflection lighting and transparent surfaces|Check mobile texture limits, contrast and layer ordering with real devices.|
|Reload on motion preference change, no live context recovery|Add in-place reconfiguration and context lifecycle tests.|
|Deferred framework and Python dependencies|Lock and test upon adoption. Review distribution terms before publication.|
