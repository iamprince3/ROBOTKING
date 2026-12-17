# Warehouse fixtures · version 1

[Canonical JSON](../scenarios/warehouse-v1.json) stores equal-width ASCII rows from north to south. # is blocked and . is free. Zero-based x increases east, y south. World cell centre is (x+0.5, H−y−0.5, 0) m. A job tuple gives start x,y, initial heading, delivery x,y in robot ID order. Three loaded robots start at tick 0. Validate exactly three unique starts and unique destinations on free cells, legal headings and rectangular grids. No reassignment, pickup dwell, random arrivals or charging.

|Case|Purpose|Hand check|
|---|---|---|
|lanes|Separated straight trips|Each direct route has 6 moves. Fleet 18 m, 6 s makespan, 540 J.|
|cross|Shared horizontal aisle and centre crossing|R1 and R3 reach (3,2) together at tick 3 on shortest paths. R2 passes there at tick 2.|
|swap|Even-width aisle plus alternate passages|R1 and R2 traverse (3,2) ↔ (4,2) in opposite directions from tick 3 to 4.|
|blocked|Disconnected negative control|R1 cannot cross column 3. Report separately from efficiency cases.|

## Common rules

One cardinal step or wait per second. Check bounds and occupancy at every tick through Ht=64 inclusive. First arrival is terminal. Pad each completed path with its last cell through Ht. For each unordered pair i<j count one vertex event per tick with equal cells. Count one swap per interval when starts differ and both endpoints exchange. Following into a vacated cell is legal. Persisting overlap counts repeatedly. These are point agents. Visual body widths carry no continuous-clearance guarantee.

Use successor order N,E,S,W,wait and heap key (g+h,h,insertion_serial), starting serial at zero per search. Keep the first equal-cost parent, reopen strictly improved states and discard stale entries. Goal acceptance occurs on pop. Cut off expansions at tick 64 while allowing arrival at 64. Distinguish disconnected via common static flood fill, horizon exhaustion and reservation failure via a same-horizon unreserved feasibility check outside timing.

|Strategy|State and objective|Reservation policy|
|---|---|---|
|A0|Independent (x,y), cost one per move, Manhattan h. Omit dominated waits. Reject paths longer than horizon.|Ignore others, retain even conflicting proposals for audit.|
|A1|(x,y,t), one per interval including wait, Manhattan h.|Plan R1 then R2 then R3. Reject occupied destination at t+1 and reverse traversal of an earlier edge at t.|
|A2|(x,y,t,heading), cost in J per model, h=30 × Manhattan.|Same as A1. Include initial heading and retain heading during waits.|

Manhattan distance decreases by at most one per action. Each move costs at least the corresponding heuristic unit, and all waits are positive. Both heuristics are consistent. A1/A2 must reject entry to a goal if it cannot be held through the horizon. Reserve vertices and directed edges immediately after each accepted plan. Abort the batch on failure and mark later jobs unattempted. Fixed priority may fail even when a joint solution exists. CBS remains a future comparator.
