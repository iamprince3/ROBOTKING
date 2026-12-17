# Asset and material plan

|ID|Source or owner|Use and lifecycle|Status|
|---|---|---|---|
|RK-ID|Original inline SVG in index.html and system fonts|Amber cut-line monogram, tracked wordmark, DOM headings, no font download|Proof|
|RK-LAB|Original chamber.ts primitives|Graphite wall bays, structural ribs, task lights and circular graduated stage|Proof|
|RK-ARM|Original nested procedural geometry|Ivory covers, joint drums, metallic fasteners, orange rings, teal indicators and display tool|Proof|
|RK-ENV|Three.js RoomEnvironment, RoundedBoxGeometry and PMREMGenerator via installed package|Generated reflections, rounded covers. Dispose temporary room and generator after baking, release target on teardown.|Proof|
|RK-DOOR|Proposed procedural leaf pair|Shared patterned ribs, inset warm edge and floor registration line|Planned|
|RK-CUT|Proposed original arm child nodes|Inspection covers, internal conceptual rings and text anchors|Planned|
|RK-TRACE|Derived only from versioned simulation files|Reusable line buffers, shaded reach samples and axis labels|Planned|
|RK-GRID|Proposed procedural warehouse kit|Instanced racks and floor, three original low-profile carriers with ID stripes and distinct numerals|Planned|
|RK-HQ|Proposed procedural shell|Transparent gallery, research wall and command bench with real HTML overlays|Planned|

Palette uses graphite #181D22, wall #343B40, alloy #AAAAA6, ivory #EEE8DC, amber #FF9D32 and teal #79FFF0. Reserve brushed anisotropy for close metal shots. Use opaque windows at distance, limit overlapping transparent panes and keep large text clear of bright fixtures.

No imported robot meshes, stock media or remote textures. Third-party code retains package terms. Check distribution and attribution obligations including GSAP before any release. Keep the project private without a project license. Future external assets require author, source, terms, acquisition date and content hash.

## Phase 02 implementation update

The table above records the original proof and plan. This inventory supersedes its planned statuses for the cinematic experience. All geometry and procedural material maps are local.

|Asset|Implementation|Use|
|---|---|---|
|RK-ID and HQ|index.html, universe.css, kit.ts and arrival.ts|Inline monogram, graphite and ivory typography, titanium slats, glazed facade and sliding leaves|
|RK-FINISH|kit.ts|128-square procedural brushed-metal and carbon weave maps, concrete and tinted glass materials|
|RK-LAB and RK-ARM|chamber.ts and genesis.ts|Shared proof arm, instanced graduation marks, ring lights, shaded deck and wall lettering|
|RK-CUT|anatomy.ts|Original windings, gear teeth, concentric bearings, sensor discs, wiring and moveable casings|
|RK-TRACE|motion.ts|Axes, angular arcs, scripted wrist trace and outer-radius mesh|
|RK-GRID|warehouse.ts|Fixture-based shelves, station markers, packages, rollers and three carriers|
|RK-STUDY|research.ts|Two canvas diagrams, a rotating geometric wireframe reference and illuminated gallery|
|RK-COMMAND|command.ts and modules.ts|Control desks, hinged screens and module destinations|

Phase 02 interface colours use #101419, #F4F1EA, #A5AFB8, #FFB454 and #40BFB3 with warm and cool derivatives under lighting. Room reflections use the existing RoomEnvironment helper. System fonts remain local. The camera recording and screenshots come directly from Chrome.
