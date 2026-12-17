# Local API · schema 1

Start the Python server on loopback. The UI and API share an origin. Open /openapi.json for machine-readable schemas. Results are JSON. The Pydantic boundary rejects unexpected fields, invalid dimensions, out-of-range model settings and nonfinite typed inputs. Invalid requests and domain errors return HTTP 422. Infeasible planning returns HTTP 200 with an explicit status.

|Method and path|Input|Output|
|---|---|---|
|GET /api/config|None|Four original cases and default settings|
|GET /api/workspace|None|Sample count, occupied voxel count and decimated points|
|POST /api/arm|q in radians, optionally target in metres or end in radians with duration seconds|FK including frames, J and p, or ranked IK solutions, or quintic frames|
|POST /api/control|reference, kp, ki, kd|Step samples, gains, overshoot, settling and errors|
|POST /api/plan|case, strategy and settings|Case, costs, robot ticks, independent events, status, runtime and nullable metrics|
|POST /api/study|seed, count and settings|Raw matched runs, distributions, paired differences and trace hash|

Example arm request

~~~json
{"q":[0,0,0],"target":[1.5,0,1.8]}
~~~

Example study request

~~~json
{"seed":17,"count":104,"settings":{"horizon":64,"capacity_Wh":0.2,"soc":100,"energy":{"idle_W":12,"move_J":18,"quarter_turn_J":8}}}
~~~

The plan endpoint accepts A0, A1 or A2. Case rows contain periods and hashes. Jobs contain [start_x,start_y,heading,end_x,end_y]. Grid size is 2–12 columns and 2–10 rows. Three distinct free starts and three distinct free goals are required. Horizon is 1–100. Seed range is 0–2147483647. No per-user database, remote dispatch or persistent API jobs are provisioned. FastAPI runs synchronous handlers away from the browser thread. JSON downloads are made locally in the browser.
