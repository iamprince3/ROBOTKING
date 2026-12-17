# Preregistered comparison design · draft 1

**Question.** How do coordination and energy-aware path planning affect completion time, estimated energy consumption and conflict-free performance in a synthetic multi-robot warehouse?

Primary contrast A2 minus A1 for fleet joules and makespan on paired feasible cases. Secondary contrast A1 versus A0 for validity. A0 can propose shorter routes that conflict. A2 can increase time, block a later agent or tie A1. Do not presume the direction of any result.

## Run contract

1. Freeze the [scenario](../scenarios/warehouse-v1.json), code revision, protocol, model coefficients, priority and tie rules. Record SHA-256 of input bytes, interpreter, dependency lock, OS, CPU, power mode and UTC timestamp. Seed 17 is reserved. The fixtures and searches consume no randomness.
2. Run all four cases × three strategies in isolated fresh planner state. Same endpoints, headings, map, time budget in ticks, terminal rules and metric implementation. No live interaction. For timing use one warm-up per combination and 21 measured rounds. Rotate A0,A1,A2 cyclically each round. Keep case order fixed. Disable animation during measurement.
3. Measure monotonic perf_counter_ns around planning including reservation creation, excluding parsing, audit, diagnosis, visualization and disk writes. Report ms as median and quartiles (linear interpolation). Log interrupted rounds separately. A timer must never truncate logical search.
4. Independently audit emitted paths against the grid and pair rules. Recompute energy from action traces. Compare canonical sorted-key compact UTF-8 JSON hashes of paths, outcomes and integer totals across repeats, excluding volatile metadata. Quarantine divergent runs.
5. Archive each combination under evidence/experiments/{run_id}/ with manifest.json, paths.json, events.json, metrics.json and timings.csv. Include schema, case, strategy, run index and input hash in the manifest. Preserve partial paths on failure.

## Outcomes

Let t_i be first arrival tick, n_i moves and w_i pre-arrival waits. Check n_i+w_i=t_i. Exclude padded holds from charges and waits.

|Output|Definition|
|---|---|
|Distance and wait|Per agent n_i × 1 m and w_i × 1 s, summed across agents|
|Completion|Per agent t_i × 1 s and fleet max_i(t_i) × 1 s. Report sum of arrival times separately.|
|Estimated energy|Per agent and total integer J from step model. Wh for display only.|
|Conflicts|Raw counts by type and ordered event list (tick, lower ID, higher ID, type, cells) using [pair rules](WAREHOUSE_SCENARIO_DESIGN.md)|
|Task success|A valid on-time arrival with no incident conflict through tick 64. Count /3 for complete proposals. Fleet success iff all three succeed.|
|Planning failure|Any missing required path. Count failed batches / attempted batches by cause. An invalid emitted path is an implementation error. A conflicting complete proposal is a coordination failure.|
|Conflict-free rate|Valid complete batches with zero events / all attempted batches. Also report coverage of complete proposals.|

On missing paths mark fleet efficiency, task counts and conflict totals unavailable. Count fleet success as false. On conflicting complete plans retain proposed metrics clearly flagged infeasible. Never impute zero cost or compare infeasible efficiencies as executed outcomes.

## Analysis

Show paired dots per feasible case and connecting lines, plus a separate success and failure table including all denominators. Report signed absolute differences and paired sample size. Keep blocked separate as a negative control. Repeated timings estimate runtime variability only. No significance tests or generalization from three fixed layouts. Prespecified sensitivity work can rotate all six priorities and vary turn cost over {0,4,8,16} J in distinct matched blocks with the evaluation model held common within each block. Label separately. No results are available in Phase 01.
