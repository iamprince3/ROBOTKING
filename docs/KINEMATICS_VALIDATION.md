# Arm validation

[Tests](../backend/tests/test_arm.py) · [Pytest output](../evidence/phase03_04/mathematical-validation/pytest.txt) · [Independent arithmetic checks](../evidence/phase03_04/mathematical-validation/design.txt)

- Zero angles return (2.26,0,0.58) m at extension. A yaw and shoulder of 90° with elbow −90° give (0,1.04,1.8) m. The vertical extension test exercises free yaw.
- A seeded uniform sample of 500 in-limit angle triples produced 439 deck-valid poses. For each, seed-selected IK recovered the original angles within 1e−8 rad absolute. Rotation orthogonality was checked within 1e−12. Analytical Jacobian columns were checked against symmetric differences at 1e−6 rad within 1e−8 m/rad.
- Shell and cosine tolerance 1e−9, joint snap tolerance 1e−10 rad, minimum allowed deck height −1e−9 m, maximum IK residual 1e−8 m. Flag singularity for |r| below 1e−6 m or |sin c| below 1e−6. Out-of-range, nonfinite and deck-invalid cases fail.
- The test profile checks exact repeatability, endpoints, speed bounds, short-duration rejection and velocity agreement against sampled numerical position derivatives within 1e−4 m/s. The browser independently compares the rendered wrist to target (1.5,0,1.8) m after basis conversion within 1e−7 m.
- These are finite reference and property checks. There is no continuous swept-volume or self-collision certification.
