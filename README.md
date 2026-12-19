# ROBOTKING

**A cinematic, interactive robotics simulation by Prince Kumar**

[![Four original screenshots from the ROBOTKING chapter tour](evidence/chapter-preview.gif)](#evidence-gallery)

*This four-frame loop uses genuine Chrome stills, not a continuous recording.* [Play the 9.6-second MP4 montage](evidence/chapter-preview.mp4).

**[Project case study](docs/CASE_STUDY.md) · [All seven captures](#evidence-gallery) · [Local launch](#run-locally-on-windows) · [Verification](#verification)**

**Python · FastAPI · React · TypeScript · Three.js · GSAP**
Academic software prototype. No hardware control or industrial deployment.

ROBOTKING brings together a seven-chapter 3D tour and interactive engineering labs. The tour uses scroll-driven camera motion and procedurally constructed environments. The labs expose arm kinematics and PID examples, virtual warehouse planning, synthetic energy estimates and reproducible experiments.

## Evidence gallery

These seven 1440×900 screenshots were captured from a fresh production build served locally in Chrome. Select a chapter to expand its original screenshot.

<details open>
<summary>Arrival · the entry rail frames the Genesis chamber.</summary>

![Arrival · the entry rail frames the Genesis chamber.](evidence/screenshots/01-arrival.png)

</details>

<details>
<summary>Genesis Chamber · procedural robotic arm and joint landmarks.</summary>

![Genesis Chamber · procedural robotic arm and joint landmarks.](evidence/screenshots/02-genesis.png)

</details>

<details>
<summary>Robot Anatomy · conceptual exploded assembly, not a production CAD model.</summary>

![Robot Anatomy · conceptual exploded assembly, not a production CAD model.](evidence/screenshots/03-anatomy.png)

</details>

<details>
<summary>Motion Laboratory · illustrated arm motion and workspace.</summary>

![Motion Laboratory · illustrated arm motion and workspace.](evidence/screenshots/04-motion.png)

</details>

<details>
<summary>Autonomous Warehouse · virtual carriers and navigation routes.</summary>

![Autonomous Warehouse · virtual carriers and navigation routes.](evidence/screenshots/05-warehouse.png)

</details>

<details>
<summary>Research Centre · grid-search and experiment visuals.</summary>

![Research Centre · grid-search and experiment visuals.](evidence/screenshots/06-research.png)

</details>

<details>
<summary>Command Centre · access to the software simulation modules.</summary>

![Command Centre · access to the software simulation modules.](evidence/screenshots/07-command.png)

</details>

## Architecture

```mermaid
flowchart LR
  Browser["Browser · tour and interactive labs"]
  API["FastAPI · typed JSON endpoints"]
  Model["Kinematics, PID, navigation and energy models"]
  Cases["Versioned, synthetic warehouse scenarios"]
  Browser --> API
  API --> Model
  Model --> Cases
```

- `frontend/src/scenes` and `frontend/src/story`: 3D scenes, camera behavior and original synthesized audio.
- `frontend/src/labs`: React engineering interfaces and visualizations.
- `backend/robotking`: FastAPI, arm models, warehouse planner, energy model and experiments.
- `scenarios`: input fixtures for repeatable simulation.

## Run locally on Windows

Install Python 3.14 and Node.js with npm. From PowerShell in the repository:

```powershell
.\Launch-ROBOTKING.ps1
```

The launcher creates a Python virtual environment, installs the pinned dependencies, builds the frontend and starts the app at `http://127.0.0.1:8765/`. Open the URL in Chrome and scroll through the seven chapters. Use Labs or Command Centre for the simulation interfaces.

## Verification

- Production TypeScript check and Vite build passed.
- **17 Python tests passed**, with one dependency deprecation warning from Starlette's HTTPX test integration.
- Fresh Chrome WebGL runtime reached all seven chapters; the capture run recorded no browser errors and `/api/config` returned HTTP 200.
- See the [capture log](evidence/runtime-check.json) and [capture script](frontend/src/tests/capture-release.mjs). To repeat the capture with the server running, run `node src/tests/capture-release.mjs` from `frontend`.

```powershell
$env:PYTHONPATH = "$PWD/backend"
.\.venv\Scripts\python.exe -m pytest -q backend/tests
```

## Technical documentation

[System architecture](docs/SYSTEM_ARCHITECTURE.md) · [API reference](docs/API_REFERENCE.md) · [Mathematical models](docs/MATHEMATICAL_MODELS.md) · [Known limitations](docs/KNOWN_LIMITATIONS.md)

The robotics behavior and results use synthetic inputs. The visual geometry is instructional, not certified CAD. This release does not verify real robot delivery, hardware safety, factory performance or broad cross-device compatibility. Third-party dependencies retain their own terms. No project license is assigned.
