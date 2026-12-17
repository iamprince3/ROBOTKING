# Mathematical contracts · v1

Follow R1 in the [register](RESEARCH_REGISTER.md) for frame conventions and [RK-03](ROBOT_MODEL_SPECIFICATION.md) for parameters. Scientific functions consume finite float64 SI values. Reject malformed lengths and nonfinite values before calculation. Errors return a status and diagnostics, never a surrogate pose.

## Forward position and differential motion

Right-handed world X east, Y north, Z up. Use column vectors. T_parent_child maps child coordinates into parent coordinates with block rows [R t] and [0 0 0 1]. Invert with Rᵀ and −Rᵀt. Multiply along the chain. The view adapter maps (x,y,z) to Three.js (x,z,−y), a proper rotation with determinant +1. Conjugate rotations by the same basis change. Store matrices by rows in JSON.

For q=(a,b,c), h=0.58 m, L=1.22 m and M=1.04 m,

    T = Rz(a) Tz(h) Ry(−b) Tx(L) Ry(−c) Tx(M)
    r = L cos b + M cos(b+c)
    v = L sin b + M sin(b+c)
    p = (r cos a, r sin a, h+v)

fk(q_rad) returns each frame transform, p_m and constraint flags. The translational Jacobian in m/rad has columns

    Ja = (−r sin a, r cos a, 0)
    Jb = (−v cos a, −v sin a, r)
    Jc = M (−sin(b+c) cos a, −sin(b+c) sin a, cos(b+c))

Then velocity = J q̇ in m/s. Rank drops when r sin c = 0. Report near singular for |r| < 1e−6 m or |sin c| < 1e−6. Avoid inverting J there.

## Position inverse and reach

ik(target_m, seed_rad) returns valid solutions, chosen index, residuals and singular flags. Let ρ=hypot(x,y), v=z−h. A necessary shell test is 0.18 ≤ hypot(ρ,v) ≤ 2.26 m within 1e−9 m. For each signed r=±ρ use a=atan2(y,x) for positive and a+π for negative. On axis use the in-limit seed yaw or zero and mark yaw free.

    D = (r² + v² − L² − M²)/(2LM)
    c = ±acos(clamp(D,−1,1))
    b = atan2(v,r) − atan2(M sin c,L+M cos c)

Reject |D|>1+1e−9 before clamping. Enumerate equivalent angles by 2π within each closed limit with 1e−10 rad tolerance. Snap only roundoff at bounds. Reject negative elbow or wrist height below −1e−9 m, then FK residual >1e−8 m. Deduplicate within 1e−8 rad. Minimize squared direct joint displacement from a valid seed (default zero), then lexicographic q. No wrapping through hard stops. Distinguish outside_shell, joint_limit, below_deck and numerical_failure via the last filter reached. A singular pose can be reachable.

Sample the joint box on a 5° lattice including endpoints, filter as above and bin wrist positions in 0.05 m voxels by floor. Display as sampled reach. Empty voxels cannot prove impossibility. Query IK independently. No self-collision or obstacle guarantee.

## Trajectory

Input ordered (time_s, q_rad) knots with strictly increasing time from zero. For adjacent knots define u=(t−t0)/Δt and s=10u³−15u⁴+6u⁵. Use q=q0+sΔq, q̇=s′Δq/Δt, q̈=s″Δq/Δt². End velocity and acceleration vanish. Hold the endpoints outside the interval. Since s′=30u²(1−u)²≥0, limits hold on straight joint segments. Require Δt≥1.875 max_i(|Δq_i|/speed_i). Reject too-short inputs. Check deck clearance at knots and 0.01 s intervals, label as sampled only. This interpolation does not prescribe a straight Cartesian path.

## Warehouse and energy

Use [grid conventions](WAREHOUSE_SCENARIO_DESIGN.md). For one pre-arrival tick let m=1 on a move and 0 on wait, k the shortest cardinal heading change in quarter turns (0,1,2), zero on wait. Keep previous heading on wait. Charge

    E_step [J] = P_idle [W] Δt [s] + e_move [J] m + e_turn [J] k
    E_fleet [Wh] = Σagents Σactive steps E_step / 3600

Set P_idle=12, e_move=18, e_turn=8 for fixed 1 m steps. A straight step costs 30 J, a right-angle step 38 J, a reversal 46 J and a wait 12 J. Turning occurs within a step. Stationary target occupancy is logically reserved but powered down after arrival. Aggregate control and sensing into idle draw. All coefficients are synthetic, with no regeneration, payload variation, acceleration, thermal or battery state model. A2 minimizes integer joules per ordered agent. More waiting can erase turn savings. Joint fleet optimality is unproven.

[Experiment protocol](EXPERIMENT_PROTOCOL.md) defines metric denominators and missing values. No camera state, animation time or rendered position enters a scientific calculation.
