# Performance report

[Production build](../evidence/phase02/build.txt) · [Raw measurements](../evidence/phase02/browser.json)

The workstation exposed Intel UHD and NVIDIA RTX 3050 Laptop adapters. Chrome reported ANGLE on Intel UHD via Direct3D 11 for both tests. Mobile means a touch-enabled desktop emulation with device scale factor 2 and render ratio capped at 1.

## Measured browser update throughput

The test swept the document three times with 120 increments per pass. After the warm-up, it timed 240 scroll requests through requestAnimationFrame until the director reported the intended progress. Resets are excluded. This measures browser update throughput. GPU completion, physical display presentation and headset or phone frame rates were not measured.

|Metric|1280 × 800 desktop|390 × 844 emulation|
|---|---:|---:|
|Mean accepted updates per second|79.59|155.93|
|Median latency, ms|7.0|6.4|
|95th percentile, ms|32.5|7.2|
|Peak renderer calls sampled|354|221|
|Peak triangles sampled|118,554|89,008|
|End-of-pass geometries, all three passes|310|309|
|End-of-pass textures, all three passes|28|26|

Counts stabilized over the measured traversals. This is a bounded check of renderer counters, not a full heap or VRAM leak test. Desktop tail latency exceeds the 16.7 ms budget for 60 Hz. Do not claim sustained 60 FPS or physical mobile 30 FPS. Depth-of-field postprocessing was deferred to preserve frame time and annotation clarity.

## Loading and rendering decisions

The Phase 01 production script was 658.89 kB minified. Before splitting, the expanded shared chunk was 680.68 kB. The final build groups Three.js core, WebGL and GSAP separately. Largest output is 352.40 kB, about 46.5% below the old single file. There is no raised warning threshold. Quick View loads the 3.87 kB entry and 0.67 kB preload helper before activating 3D. Documentation loads separately. A full cinematic visit requests approximately 711 kB of minified JS in total, more than Phase 01. Splitting improves selective loading and caching, without eliminating that cost.

The director caps pixel ratio at 1.35 on desktop and 1 on smaller layouts. Desktop arm shadows use one 512-square map during the close study. Repeated boxes use shared materials and instance matrices. Text panels use local canvas textures. The three later sets are constructed on demand. Rendering pauses without changes, on document hide and while Quick View covers the stage. No extra runtime dependencies were installed.

## Phase 03 + 04 · full application

The earlier table is historical. The following results use the current build on Windows with Chrome 158.0.8127.109, Intel UHD via ANGLE Direct3D 11, 1280 × 800. The discrete RTX adapter was present but not selected. No physical mobile device was available.

### Compositor measurements

A separate Playwright run enabled Chrome tracing for a 12-second native scroll sweep. The [trace extract](../evidence/phase03_04/benchmarks/render.json) includes raw timestamps by process and thread. Over 724 intervals, compositor DrawFrame averaged 60.63 draws/s, median 13.93 ms and p95 25.58 ms. Display draw-and-swap averaged 60.59/s with 13.95 ms median and 24.66 ms p95. These are headless Chrome presentation-pipeline observations. They do not measure panel refresh, physical scan-out or guaranteed sustained 60 FPS. An earlier development trace before title batching averaged about 30 draws/s. Workload variation prevents attribution of that difference to one code change.

The separate tour regression measured 67.65 accepted scroll updates/s on desktop and 162.56/s in touch emulation. These are throughput figures only. The final three-pass endpoint counters stayed at 332 geometries and 31 textures on desktop, 330 and 29 in emulation. This does not rule out long-session memory leaks.

### Compute measurements

[Loopback timings](../evidence/phase03_04/benchmarks/api.json) include request transport, server compute and serialization. One warm-up and ten measured calls per endpoint. The archive verification script refreshes these readings when rerun.

|Request|Median ms|p95 ms|
|---|---:|---:|
|FK|1.02|1.26|
|5 s trajectory|26.96|34.92|
|PID|6.57|8.10|
|Cross A2|1.67|1.85|
|104-case study|232.97|269.84|

The separate search-only timing excludes auditing and JSON. See the [research report](RESEARCH_RESULTS.md). The [build log](../evidence/phase03_04/benchmarks/build.txt) shows a 352.38 kB WebGL chunk versus the prior 352.40 kB. The deferred React and uPlot workspace is 295.14 kB minified. The director is 35.67 kB. Loading a laboratory incurs the additional chunk. No size warning threshold was changed.

A single Three.js context serves the lab and the cinematic view. The reusable workspace cloud is decimated and cached. Instanced map batches are replaced only for a new result. Charts dispose on data change. Audio shares one generated buffer and a bounded voice set. The server runs on the same workstation and the UI awaits asynchronous fetches.
