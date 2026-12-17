# Headquarters · seven connected sequences

**BEYOND MACHINES. BEYOND IMAGINATION.** The visitor follows one amber floor seam from entrance to arm, warehouse overlook and research desk. Graphite structure frames warm work lights. Glass partitions preserve sightlines. Use brushed titanium at contact surfaces and teal only for selected measurements. Oversized tightly spaced sans-serif headings sit on a dark margin. Monospaced labels show quantities with units. Keep headings in the DOM.

## Spatial continuity

Planned Three.js coordinates in metres, Y up, looking down −Z along the spine. Deck at y=0. Genesis, anatomy and motion share the same arm at the origin. Entrance at z=8, warehouse centred at z=−12, research at −21, command at −28. Allow 4.5 m clear height in the chamber and 8 m in the hall. Doors clear 3.2 × 3.0 m. Service aisle 1.8 m. The warehouse grid is a separate local transform. The proof uses its own compact set.

Each row lists global progress, camera eye waypoints, look target at exit and vertical FOV at exit. Start each row with the preceding exit pose and target. Use shape-preserving cubic interpolation of position with zero velocity at stops and shortest quaternion interpolation between authored aim frames. Set intermediate targets where indicated. At every seam inherit the preceding light, pose and visibility before blending. Local u runs from 0 to 1.

|Sequence|Camera path and framing|Action, text and handoff|
|---|---|---|
|01 Arrival · 0–.14|(0,1.65,14) → (0,1.65,10) → (0,1.65,6). Aim at door centre then (0,1.3,0), 42°|0–.25 wordmark and tagline. .25–.70 split panels ±1.65 m, raise interior key. .70–1 pass threshold after clearance. Retain floor seam.|
|02 Genesis · .14–.30|(2.5,2.45,5.7) → (−1.5,1.75,4.9), aim (.32,1.26,0), 36°|0–.2 reveal plinth. .2–.85 turn and extend arm on validated presentation track. .85–1 hold pose, dim room and title. Pin.|
|03 Anatomy · .30–.44|(−1,2.1,3.2) → (0,2,2.4), aim at elbow pivot, 32°|0–.2 isolate elbow. .2–.72 separate covers and rings by local offsets. .72–.88 label axes. Return parts home before exit. Pin.|
|04 Motion · .44–.58|(2,2.8,4) → (3,2.3,1) → (3,2,−3), aim down aisle at (0,1,−10), 44°|Restore key, draw sampled joint arcs and wrist trace from immutable frames. Replace reach envelope with matching arc in glass. Clear the side of the arm before passing.|
|05 Warehouse · .58–.76|(2,3,−5) → (0,6,−9) → (4,3,−16), aim first at grid centre then (0,1.5,−21), 49°|0–.25 show three IDs. .25–.78 scrub an audited trace, freeze and label conflicts on infeasible proposals. .78–1 descend past glazing. Pin only replay.|
|06 Research · .76–.90|(1,1.7,−18) → (0,1.5,−20), aim (0,1.5,−22), 38°|Align grid lines to chart axes. Show paired outcomes, accessible table and method link. With no data show protocol only. Chart fades while doorway remains visible.|
|07 Command · .90–1|(0,1.6,−24) → (0,1.6,−26), aim (0,1.5,−28), 40°|Reveal workspace choices in normal flow. End on stable room with keyboard links. Navigation requires explicit activation.|

## Scene graph

~~~mermaid
graph TD
  Stage --> Camera
  Stage --> Lights
  Stage --> Shell
  Shell --> EntranceLeaves
  Shell --> Chamber
  Shell --> GlassGallery
  Shell --> CommandDesk
  Chamber --> Deck --> Yaw --> Shoulder --> Elbow --> Wrist
  Elbow --> ExplodedParts
  GlassGallery --> GridRoot
  GridRoot --> RackInstances
  GridRoot --> RobotTracks
  Camera --> Projection
  Projection --> DOMAnnotations
~~~

Keep only the current room and adjacent handoff assets resident. Restore unloaded assets before reverse entry. Use local absolute transforms at every sample. Do not trigger one-way door events. Require an occlusion and clipping pass at narrow and wide aspect ratios before approving future tracks.
