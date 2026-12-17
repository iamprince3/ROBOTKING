# Integrated validation · 14 December 2026

[Evidence viewer](../evidence/phase03_04/index.html) · [Build log](../evidence/phase03_04/benchmarks/build.txt)

## Preservation and scientific checks

Before integration the existing source and documentation were saved in [source.zip](../evidence/phase03_04/baseline/source.zip). Original proof and tour tests were run with new output locations. The [baseline tour](../evidence/phase03_04/baseline/browser.json) includes the old eight command destinations. The integrated test replaces provisional dialog expectations with checks for the twelve live destinations. The [hash verification](../evidence/phase03_04/mathematical-validation/archive-checks.txt) matched all 121 tracked earlier files.

[17 Pytest cases](../evidence/phase03_04/mathematical-validation/pytest.txt) passed, including invalid input checks, reference poses, 439 valid IK round trips, central differences, sampled profiles, controller reference behaviour, known conflicts, obstacle rejection, the blocked fixture, horizon and reservation failure, energy, battery bounds, sensitivity and reproducibility. The [independent Phase 01 arithmetic script](../evidence/phase03_04/mathematical-validation/design.txt) also passed. One upstream deprecation warning was retained. See [tolerances](KINEMATICS_VALIDATION.md).

The initial browser and Python archives represented 100% charge as different JSON number types. The generator now normalizes charge and capacity before hashing. The full deterministic archive, 312 CSV rows and browser export were compared, excluding volatile planning time. The browser additionally verified the exported success CSV against the three reported percentages.

## Browser

|Suite|Observed result|
|---|---|
|[Proof](../evidence/phase03_04/browser/regression/browser.json)|Original forward, reverse, keyboard, anchor, fallback and reduced-motion checks passed.|
|[Tour](../evidence/phase03_04/browser/browser.json)|70 settled stops across all seven chapters, 35 identical reverse state arrays and 35 byte-identical PNG pairs. Six camera seams passed. Twelve final-room actions opened expected destinations.|
|[Laboratories](../evidence/phase03_04/browser/labs.json)|FK/IK basis mapping, cloud, trajectory, playback control, PID comparison, A0–A2 replay and cell positions, battery, custom jobs, blocked control, research, downloads, challenge and mobile layout passed.|
|[Study interactions](../evidence/phase03_04/browser/studies.json)|21 chart selections and explicit grip, release, start, pause, completion and charge cues passed.|
|[Audio](../evidence/phase03_04/audio/validation.json)|Gesture activation, opening and closing, at-rest gain decay, servo, disassembly, three distinct drive positions, rapid-scroll cooldown bounds, master control and mute passed.|

At each checkpoint the test waits for the requested scalar, checks the settled pose over 115 ms and uses 1e−6 absolute reverse tolerance. Observed maximum reverse difference was zero. Boundary offsets one CSS pixel either side were below 0.00031 m and 0.000069 rad. Native navigation checks include fast wheel reversal, PageDown, End, Home, Escape, direct jumps, resizing and seven touch destinations. Portrait checks use Chrome emulation. The final monitored runs logged no page or console errors.

An early pass found 17 title-only PNG mismatches. The updated title uses rounded horizontal displacement and stable per-letter transforms. A fresh comparison met the full pixel criterion. A separate first-pass challenge used a deliberately unreachable example, causing an expected 422 resource error. The interactive challenge now uses a valid two-branch target. The negative IK cases remain in the numerical suite.

The browser analyser measured normalized RMS about 0.0232 during door motion, 0.00393 with only ambience after settling, and zero after mute. These values represent digital samples. Event spacing can suppress a very fast action during simultaneous mode-change cues. The cue test allows the entry transient to finish before testing grip. The [walkthrough](../evidence/phase03_04/recordings/ROBOTKING.mp4) decoded successfully at 1280 × 800, 25 fps, with 48 kHz stereo AAC. Its 69.36-second duration includes initial loading and endpoint holds. Video encoding rate is unrelated to the [render benchmark](PERFORMANCE_REPORT.md).

These are developer-run checks, separate from future independent validation.
