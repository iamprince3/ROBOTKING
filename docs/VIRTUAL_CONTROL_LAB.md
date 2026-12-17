# Virtual control laboratory

The example is a separate single-axis angular plant. Its parameters are illustrative and independent of RK-03 link dynamics. With normalized unit inertia, damping 2 and stiffness 1, the equation is ẍ = u − 2ẋ − x. All states start at zero. The input is a constant position reference in radians.

At each 5 ms step compute e=r−x and u=Kp e+Ki I−Kd v. Update I by e Δt, velocity by (u−2v−x)Δt, then position using the updated velocity. The derivative acts on measured velocity. Integrate for ten seconds, return every fourth sample and keep the prior run for comparison. Keep the reference fixed to isolate gain changes.

Overshoot is max(0,max(x/r−1)) × 100 for nonzero r. Settling uses the first sample after the final excursion outside max(2% of |r|,1e−5 rad), provided at least one second remains. Steady error is the mean error over the last second only when its peak-to-peak span is smaller than the band. A dash means undefined or unsettled. A separate final error is always reported on a completed trace.

With all gains zero and r=1 the error remains one. With Kp=4, Ki=0, Kd=3 the equilibrium error is 1/(1+4)=0.2, verified to 1e−4. These tests do not validate any industrial controller. No saturation, anti-windup, friction beyond linear damping or actuator delays are modelled.

The [University of Michigan PID tutorial](https://ctms.engin.umich.edu/CTMS/index.php?example=Introduction&section=ControlDigital&section=ControlPID) provides introductory context. Its indexed overview was available. Parameters and discretization here are project choices.
