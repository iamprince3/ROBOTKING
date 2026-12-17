# Navigation and coordination

[Search and audit code](../backend/robotking/navigation/planner.py) · [Fixture definitions](WAREHOUSE_SCENARIO_DESIGN.md)

Every job is one delivery. All three agents depart at tick zero on a four-connected grid with no diagonal moves. Each interval is a second and a move is one metre. Cell (0,0) is the north-west corner. The default horizon is 64 ticks. Reject duplicate starts or duplicate goals and blocked or invalid endpoints.

|Strategy|Search key|Cost and lower bound|
|---|---|---|
|A0|cell|Independent unit-cost A* with Manhattan distance. Wait is dominated.|
|A1|cell, tick|Prioritized time-expanded A*. Unit movement or wait, Manhattan lower bound.|
|A2|cell, tick, heading|Prioritized A* minimizing active joules for each ordered robot. Manhattan distance times idle plus move cost per step. Reject states where spent energy plus the bound exceeds available charge.|

Successor order is N,E,S,W,wait. Heap order is g+h, h and insertion serial. Keep the first equal-cost parent and reopen strict improvements. Each search uses fresh state. A1 and A2 plan R1, R2, R3. Earlier routes reserve destination cells and directed edges. Reverse traversal of a reserved edge in the same interval is forbidden. Accept first arrival only if the goal can remain occupied through the horizon. A visit before a later reservation is invalid because arrival is terminal.

The independent audit checks starts, first arrival, bounds, obstacles, cardinal steps, waits and horizon. It pads complete paths and inspects every unordered pair per tick for shared vertices and exchanges. Following into a vacated cell is allowed. A0 can emit unsafe proposals. A1 checks battery feasibility after routing. A2 enforces charge during search. Failed searches abort later jobs and preserve partial traces. Additional searches outside timed planning distinguish disconnected, horizon, battery and reservation failures. Priority ordering can exclude feasible joint plans.

The renderer places carriers at trace cell centres and interpolates adjacent positions for visual continuity. Heading turns use the shortest quarter-turn difference. Wheel angle derives from travelled path length. Cargo height represents loading and arrival. The 3D grid and rack geometry come from the returned case. Failed or conflicting proposals are diagnostic only.
