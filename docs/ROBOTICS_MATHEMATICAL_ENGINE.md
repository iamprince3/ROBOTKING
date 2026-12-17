# RK-03 mathematical engine

[Python implementation](../backend/robotking/kinematics/arm.py) · [Original contract](MATHEMATICAL_MODELS.md) · [Validation](KINEMATICS_VALIDATION.md)

The server maps three joint angles in radians to wrist-centre position in metres. Joint ranges in degrees are [−170,170], [−30,135] and [−145,145]. The gripper is cosmetic. IK cannot specify arbitrary orientation.

For q=(a,b,c), let r=1.22 cos b+1.04 cos(b+c) and v=1.22 sin b+1.04 sin(b+c). The endpoint is (r cos a,r sin a,0.58+v). Four homogeneous transforms map base, shoulder, elbow and endpoint into the right-handed Z-up frame. Rotation is Rz(a)Ry(−pitch), with pitches 0,b,b+c,b+c. The translational Jacobian columns are the partial derivatives of the endpoint with respect to a,b,c. The velocity field is J q̇ in m/s. The renderer maps (x,y,z) to (x,z,−y) and subtracts π/2 from b to orient the original vertical link mesh.

IK tests the 0.18–2.26 m shoulder-centred shell and computes both signed horizontal radii and both elbow bends. On axis it uses the seed yaw. Principal angles cover all allowed joint intervals. Candidates undergo limit, deck and FK checks. Ordering is by Euclidean joint displacement from seed followed by lexicographic angles. No six-axis pose is inferred.

The server samples the closed joint box on a 5° lattice. It rejects elbow or wrist positions below deck and keeps one representative per 0.05 m voxel. The point cloud transmits every eighth representative. Sparse regions are not proof of infeasibility.

Each requested two-knot trajectory uses u=t/T and s=10u³−15u⁴+6u⁵. Position is q₀+sΔq, derivatives use the analytical first and second derivatives of s. Sample spacing is at most 0.01 s. Duration must satisfy T≥1.875 max |Δqᵢ|/vᵢ with limits 60,45,75 degrees per second. The browser selects the nearest numerical frame from elapsed playback time. Scientific playback never advances from scroll input.
