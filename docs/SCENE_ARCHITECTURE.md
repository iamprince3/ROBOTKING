# Scene architecture · Phase 02

Both entry pages share the Phase 01 chamber factory. The archived proof still uses its own draw routine. The main experience requests its renderer, camera, reflection environment, lighting, materials, deck and articulated hierarchy. It detaches the proof backdrop and batches the tick marks. Each page owns one renderer. The Quick View entry can display all summaries before WebGL initialization.

~~~mermaid
flowchart LR
  Entry[entry.ts] --> Index[Quick View]
  Entry -->|dynamic import| Director[director.ts]
  Scroll[ScrollTrigger scalar] --> Director
  Modes[Mode and selection] --> Director
  Proof[proof.html] --> Chamber[chamber.ts]
  Director --> Chamber
  Director --> Kit[kit.ts]
  Kit --> Rooms[Procedural scene factories]
  Director --> Tracks[Camera and object evaluation]
  Tracks --> Draw[One WebGL draw per update]
  Tracks --> DOM[Navigation and projected labels]
~~~

|Global range|Scene file|Spatial handoff|
|---|---|---|
|0–12%|arrival.ts|Start under the exterior canopy at z=19. Sliding leaves at z=8.38 open before the camera reaches the interior.|
|12–27%|genesis.ts|Orbit the common deck at the origin, with lighting rings and panel lettering in world space.|
|27–42%|anatomy.ts|Continue around the same arm. Move parts along local axes, then return to the assembled state.|
|42–57%|motion.ts|Overlay a technical scaffold and leave through the right opening in the back wall.|
|57–73%|warehouse.ts|Descend toward the north aisle of a grid centred at z=−12. Rise to an overhead view.|
|73–88%|research.ts|Approach the exhibits around z=−22, then sweep past the panels to the doorway.|
|88–100%|command.ts and modules.ts|Frame the console at z=−32 while eight entries settle into place.|

The revised brief sets these ranges and supersedes the original storyboard timings. The arm studies share a physical chamber. Warehouse, gallery and command geometry are constructed on first approach or direct seek and retained for reverse travel. Their factory code lives in the deferred director bundle. Resource counts are bounded by the fixed sets. Invisible groups and frustum culling reduce work. Geometry, material, instance, shadow and canvas texture resources are released on terminal page hide. The browser back/forward cache retains the page.

No simulation service is mounted. The warehouse fixture is bundled as data. Technical Documentation loads the Phase 01 mathematical contracts as text on demand. The proposed later software stack remains deferred.
