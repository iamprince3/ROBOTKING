# ROBOTKING: From the 3D tour to repeatable engineering labs

Start in [Genesis](../evidence/screenshots/02-genesis.png) to inspect a procedurally built robot. The [Motion Laboratory](../evidence/screenshots/04-motion.png) introduces the arm workspace and the [warehouse](../evidence/screenshots/05-warehouse.png) shifts the problem to virtual transport. The [Command Centre](../evidence/screenshots/07-command.png) is the entry point to the engineering interfaces.

| Stage | What the project delivers | Evidence |
|---|---|---|
| Establish a visual setting | Scroll-linked camera tour with seven chapters and original procedural scenes | [Chapter screenshots](../README.md#evidence-gallery) |
| Separate presentation from simulation | The React and Three.js interface calls FastAPI for model results | [Architecture](SYSTEM_ARCHITECTURE.md) |
| Expose repeatable experiments | Arm, PID, warehouse and energy models use defined inputs and synthetic fixtures | [Mathematical models](MATHEMATICAL_MODELS.md) |
| Check delivery | A production build and 17 Python tests passed in the release validation; Chrome reached all seven chapters | [Capture evidence](../evidence/runtime-check.json) |

The chapter preview is an edit of original captures, not a screen recording. The geometry does not certify a hardware design, and the synthetic cases do not establish physical robot performance or safety. [More limitations](KNOWN_LIMITATIONS.md).
