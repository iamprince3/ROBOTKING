# Animation validation · 14 December 2026

[Evidence viewer](../evidence/phase02/index.html) · [Machine-readable results](../evidence/phase02/browser.json) · [Phase 01 rerun](../evidence/phase02/regression/browser.json)

The existing browser suite was first run against the original page with output redirected. It now targets proof.html and writes to phase02/regression. No original assertion was removed. All ten PNGs in that rerun matched the archived Phase 01 hashes. The independent Python design checks also passed.

Each chapter first passed an incremental gate at local 0, 50, 100, 50 and 0 using the Vite development server. Gate images are intermediate development evidence. Use the forward and reverse directories for the final production build.

## Production suite

Chrome 158.0.8127.109 via Playwright, 1280 × 800. The runner seeks the native document in ascending and descending order. It also tests wheel, touch and keys separately. Local percentages 0, 25, 50, 75 and 100 for seven chapters produce 35 pairs. Adjacent chapters share a boundary frame, so the 35 checkpoints cover 29 unique positions per direction.

|Check|Acceptance|Result|
|---|---|---|
|Progress and settling|Absolute scalar error below 0.000002 and identical pose after 115 ms|70 of 70|
|Camera and objects|Maximum absolute difference below 0.000001 on each pair|35 of 35, maximum 0|
|Supplementary PNG comparison|Byte equality on the same browser|35 of 35|
|Camera seams|One CSS pixel on either side, position gap below 0.05 m and quaternion distance below 0.02 rad|6 of 6, maxima under 0.00031 m and 0.000069 rad|
|Inputs|Fast wheel both ways, PageDown, End, Home, chapter buttons and Quick View|Passed|
|Modes|Orbit drag changes pose, exit restores state, sliders, Motor focus and wireframe mode|Passed|
|Command|Four visual destinations, three status dialogs and technical text|8 of 8|
|Responsive|900 × 680 canvas resize, touch event swipe, seven touch destinations at 390 × 844|Passed under emulation|
|Accessibility fallback|Unpinned reduced motion and simulated missing canvas context|Passed|
|Console|No page exceptions or console errors on monitored main, mobile and reduced-motion pages|Passed|

Each 140-number pose starts with eye xyz, quaternion xyzw, FOV, door factor, key intensity, yaw, shoulder, elbow, separation, X-ray and wireframe. Next are three vehicle x coordinates, four gallery values, local separation coordinates, a closing panel height, assembly weight, door x and wrist xyz. Position units are scene metres. Rotations use radians except for FOV. Identical PNG files within one configuration do not imply cross-GPU pixel equality.

Run instructions are in the [README](../README.md). The screen recording uses a separate Playwright context at 1280 × 720. The recorder advances native scroll over 56 seconds with endpoint holds. No autoplay is installed in the application.
