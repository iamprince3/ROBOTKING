# Scroll and inspection engine

The native document contains one pinned stage. GSAP ScrollTrigger drives a linear scalar tween with scrub=true over approximately 18 viewport heights rounded to a multiple of 400 CSS pixels. There is no wheel interception, smoothing proxy, Lenis or independent story clock.

Global p is the tween scalar in [0,1]. For chapter i use u=(p−cuts[i])/(cuts[i+1]−cuts[i]). A shared boundary selects the incoming chapter's text. Each camera row stores p, eye xyz, target xyz and vertical FOV in degrees. Smoothstep between adjacent rows gives zero endpoint velocity. Earlier shots aim at the interpolated target. From the side exit onwards, spherical quaternion interpolation connects authored orientations and avoids a flip near the overhead shot. A responsive view offset reserves editorial space.

Door travel, key intensity, mesh rotations, separated offsets, opacity, clipping plane, technical overlays, vehicle travel and console panels are absolute functions of progress. World labels project active pivots after updating the camera matrix. Lens width increases during disassembly. Captions change at chapter boundaries. The title drifts horizontally and closing controls translate in staggered order.

## Interaction ownership

- Cinematic follows document position. Chapter controls jump to a representative view, with Arrival and Command using the start and finish.
- Explorer uses pointer capture and a spherical camera around the arm, or around the grid if entered from Warehouse. Horizontal angle is unbounded. Elevation is clamped.
- Anatomy owns an inspection framing, two range controls and a part selector. Selecting a part moves the orbit centre and highlights the component. Select it again to release focus.
- Blueprint frames the arm trace, axes and technical material state. These inspection modes leave native scroll position unchanged. Selecting Cinematic evaluates the saved scroll pose. Native timeline movement exits inspection.
- Quick View opens an accessible modal. The /#quick route and reduced-motion preference defer the 3D import. Reduced motion uses discrete unpinned chapter frames. A preference change reloads the page. WebGL initialization failure preserves summaries.

The director redraws on input, resize, visibility restoration and modal close. There is no perpetual scene animation. Synthetic angles and paths exist only for illustration. The future simulation clock remains independent.
