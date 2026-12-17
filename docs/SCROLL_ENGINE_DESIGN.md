# Native scroll engine

## Implemented slice

The document scrolls normally. A single ScrollTrigger pins the section from top alignment for three viewport heights. Browser scrolling supplies y. GSAP uses scrub=true and a linear tween over a scalar p. No scroll listeners cancel events, no smooth-scroll proxy, no snap, Lenis or autonomous time loop.

    p = clamp((y − start)/(end − start), 0, 1)
    eye = (2.5 − 4p, 2.45 − .7p, 5.7 − .8p)
    target = (.14 + .18p, 1.14 + .12p, 0)
    yaw = −.38 + .69p
    shoulder mesh = .68 − .42p
    elbow mesh = −2.22 + .57p

LookAt uses Y up. The wrist counter-rotates to keep the tool down. Key intensity is 2.3+p, title translation −1.2p vw and the progress bar fills to 100p percent. The renderer draws on updates and resize. GSAP refresh recomputes the end distance. The current state has no velocity or accumulated deltas. Reverse input evaluates the identical function. At rest there is no continuing arm animation.

One canvas, one renderer, procedural room reflection map, capped pixel ratio 1.5. Portrait changes field of view and framing. Reduced motion displays a stationary midpoint in normal flow with no pin. WebGL initialization failure leaves explanatory text and a notes link. Changing the motion preference reloads the proof. Production should rebind in place.

## Extension contract

Map each native section range to its [story interval](ANIMATION_STORYBOARD.md). For any effect define x=clamp((u−in)/(out−in),0,1), weight=x²(3−2x). Blend door offsets, local part separation, title alpha, key intensities and adjacent visibility using these weights. Use 1−weight for exits. Sample position and orientation from the authored camera track. Resolve both rooms at the same progress. No delayed callbacks may mutate a later frame. Door, explosion and room tracks are specifications only.

A presentation frame contains eye, quaternion, lens, base pose ID, part offsets, light weights and DOM opacity. A scientific replay samples recorded ticks at u × lastTick. Interpolate display positions only. Report discrete events at their audited tick. Scroll never edits experiments.

## Acceptance

Run npm run build then npm test from frontend. The test uses local Vite preview, Playwright and installed Chrome. It sends real browser wheel input at 600 CSS px per checkpoint in a 1280 × 800 viewport. Require p within 1e−5, pin drift under 0.01 CSS px, exact label, unchanged sampled state after a second read and exact reverse pose equality. A measured subpixel pin offset of 0.0009765625 px at the boundary motivated the tolerance. Key tests allow 850 ms between native actions after a back-to-back End/Home timeout. See [evidence](../evidence/browser.json). Approval covers this slice in Chrome only.
