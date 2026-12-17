# Synthetic electrical model

[Energy ledger](../backend/robotking/energy/model.py) · [Research protocol](EXPERIMENT_PROTOCOL.md)

One active interval consumes E = P₀ × 1 s + m Cₘ + k Cₜ. Defaults are P₀=12 W, Cₘ=18 J per 1 m move and Cₜ=8 J per quarter turn. The move flag m is zero on a wait. Heading is retained on a wait. The turn count k is 0, 1 or 2. Turning shares the movement interval. Straight, wait, right-angle and reversal costs are 30, 12, 38 and 46 J. These are assumptions, with no empirical calibration.

Power is interval-average W for the preceding second. At t=0 it is zero. Cumulative Wh equals joules / 3600. Default battery capacity is 0.2 Wh per carrier. With initial percentage S and capacity B Wh, available energy is 36 B S joules. Display SOC as max(0,S−used_J/(36B)) percent. The ledger also retains any deficit. No post-arrival energy is charged. Each robot has one task, so per-task and per-robot totals coincide.

The charge control sets initial SOC to 100% before the next plan. This is an instantaneous pre-run reset. The charger pads and connection cue do not imply mid-route charging, charging losses or a model of electrochemistry. Proposed A0/A1 routes can exceed the budget and are explicitly marked infeasible. A2 prunes paths exceeding the budget. Battery failure and planning failure can overlap.

The UI gives a meter for each carrier, a power-driven flow indicator and time histories of SOC, cumulative energy and power. For an independent ledger check, a straight move, wait, right turn and reversal consume 126 J or 0.035 Wh. From a full 1 Wh battery this leaves 96.5%.
