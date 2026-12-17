# Research results · seed 17

[Full traces](../evidence/phase03_04/experiments/study.json) · [CSV](../evidence/phase03_04/experiments/results.csv) · [Distributions](../evidence/phase03_04/experiments/summary.json) · [Method](EXPERIMENT_METHODOLOGY.md)

104 matched cases produced 312 runs. All strategies used the same scenarios, including the blocked negative control. No run timed out. A timeout budget was not imposed.

|Strategy|Successful fleets|Conflict status|Battery status|Disconnected|Missing path batches|Median planning ms, all runs|
|---|---:|---:|---:|---:|---:|---:|
|A0|37 / 104 (35.6%)|59|7|1|1|0.07185|
|A1|95 / 104 (91.3%)|0|8|1|1|0.14775|
|A2|95 / 104 (91.3%)|0|8|1|9|0.24190|

Status precedence on complete proposals is battery before conflict. Some A0 depleted proposals also have conflicts. The separate event list is authoritative. A0 produced 73 vertex events and 38 swaps over 103 complete proposals. A1 produced none over 103 complete proposals and A2 none over 95. A2 rejected eight battery-limited searches before emitting a complete fleet, while A1 emitted eight energy-infeasible proposals. Missing-path counts overlap failure causes.

## Successful fleets only

|Strategy|n|Median metres|Median wait s|Median makespan s|Min / median / max J|IQR J|
|---|---:|---:|---:|---:|---|---:|
|A0|37|17|0|7|182 / 550 / 852|258|
|A1|95|21|0|9|182 / 710 / 1,030|271|
|A2|95|21|0|9|182 / 686 / 994|245|

A0 succeeds on a different subset. Comparing its energy median directly with the coordinated medians would mix case difficulty with algorithm effects.

## Within-case A2 minus A1

|Metric|Lower / tied / higher|Min|Median|Max|Mean|
|---|---|---:|---:|---:|---:|
|Energy J|49 / 43 / 3|−160|−8|88|−24.97|
|Distance m|23 / 71 / 1|−4|0|2|−0.55|
|Waiting s|2 / 72 / 21|−1|0|6|0.56|
|Makespan s|3 / 87 / 5|−1|0|3|0.05|

Both coordinated strategies succeeded on the same 95 cases. A2 often traded additional waiting for a lower synthetic energy cost. It also increased cost in three cases. The difference between two medians differs from the median of paired differences. Per-agent priority can shift costs to later agents. These observations apply only to this generator and cost model.

The fixed lanes case produced 18 m, 6 s and 540 J for each strategy. The direct crossing baseline included a vertex conflict at tick 3. The swap fixture generated an exchange during interval 3–4. The blocked case failed for R1 in all strategies. No experimental hardware observations were used.
