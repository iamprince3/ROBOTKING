# Robot visual models

RK-03 reuses the yaw group, shoulder, elbow, wrist, joint caps, covers and decorative tool from the [Phase 01 model](ROBOT_MODEL_SPECIFICATION.md). The shoulder is 0.58 m above the deck. Links measure 1.22 and 1.04 m between pivots. Display angles are radians internally. The shoulder mesh uses b−π/2. The tool counter-rotates and the wrist centre defines the marker.

## Inspection

Anatomy records each moved object's original local coordinate. Offset = original + separation × travel. Caps and bolts fan along axle-local Y. Covers move along link-local Z. The tool translates 0.32 m along its local axis. Axle spacing is exaggerated for visibility. Procedural rings, teeth, copper windings, teal sensors and routed tubes illustrate internal interfaces. These are conceptual, with no manufacturing or controller validation.

The X-ray control reduces housing opacity to 18% at full scale and moves a world-space clipping plane from x=2.5 to x=0.25 m. It affects designated covers and drums. This exposes interior surfaces without generating solid cut caps. The blueprint material changes colour and switches selected meshes to wireframe. A focus ring, labels and named controls provide alternative selection paths.

## Motion study

The scripted motion uses (a,b,c)=(0.31−1.68t, π/2+0.26−0.52t, −1.65+0.68t) for eased t in [0,1]. A 61-point demonstration trace uses the link projections in the Phase 01 forward-position expression and the (x,z,−y) basis change. The marker follows the actual wrist group. The 2.26 m spherical envelope illustrates an outer bound. It ignores hard-stop exclusions and clearance. Neither a numerical inverse solver nor a measured workspace is provided.
