# RK-03 · educational position arm

A synthetic three-revolute-joint chain for explaining reach. Model version 1. The base frame sits at the centre of the display deck. All axes follow the right-hand rule. Zero pose points east with both links level.

|Frame|Parent and origin in parent metres|Local rotation|Inclusive display limits|Proposed speed bound|
|---|---|---|---|---|
|Yaw|deck (0,0,0)|+Z by a|−170° to 170°|60°/s|
|Shoulder|yaw (0,0,0.58)|−Y by b|−30° to 135°|45°/s|
|Elbow|shoulder (1.22,0,0)|−Y by c|−145° to 145°|75°/s|
|Endpoint|elbow (1.04,0,0)|fixed|position only|derived|

Use radians internally. Convert UI degrees once. The endpoint is the wrist centre. The demo's downward-facing display tool is a decorative child with a counter-rotation, excluded from IK, reach and degrees of freedom. Its visual pivot and shell dimensions are illustrative. The proof uses local +Y meshes, hence shoulder mesh rotation = b − π/2 and elbow mesh rotation = c. For example the starting b is π/2 + 0.68 rad.

## Assembly and inspection

Parent each casing to its own pivot. Maintain separate child nodes for structural core, ring, cover, fasteners and annotation anchors. Local offsets in inspection mode move covers ±0.28 m, rings ±0.16 m and fasteners ±0.38 m along the joint axis. Stagger from outside inward. Keep both link origins fixed. Select by stable frame ID. Show the complete part name, parent and angle in accessible text. Hide obscured leaders upon projection overlap and retain their list entries.

Conceptual layers explain the distinction between shell, rotating interface and reference axis. No manufacturing tolerances, dynamics, contacts, load capacity, motor specifications or device interfaces are implied. Ground clearance applies to the centreline only. Flag possible mesh intersections separately.
