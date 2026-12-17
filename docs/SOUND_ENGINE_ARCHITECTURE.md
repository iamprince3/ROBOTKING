# Mechanical audio engine

[Source](../frontend/src/story/sound.ts) · [Signal checks](../evidence/phase03_04/audio/validation.json) · [Audio manifest](AUDIO_ASSET_MANIFEST.md)

A user click creates or resumes one Web Audio context. Ambience, mechanics and interface buses feed master gain, a compressor and an analyser. Audio is silent before activation. Gain changes use short time constants. Mute attenuates the master while the application retains its mixer settings. Visibility changes suspend the context and terminal page exit closes it. No soundtrack or external request is required.

The listener takes world position, forward direction and rotated up vector from the stage camera. Equal-power panners use inverse distance with 3 m reference distance and 0.62 rolloff. Doors, base, shoulder, elbow, separation, exhibit, console and R1–R3 have independent voice state. Each moving voice combines three oscillator components and filtered noise. The noise buffer is a shared three-second pseudorandom signal.

On draw, a displacement change above 0.00002 updates direction and speed. The interval is clamped to 12–120 ms. Voice-specific pitch follows normalized speed, with a different return ratio. Door travel crosses eight rail segments. Disassembly has five contact bands. Starting, changing direction and settling trigger resonant transients. The absence of a movement update for 105 ms starts a 42 ms exponential motor release. A 170 ms per-key cooldown and a budget of four events per 100 ms limit cascading clicks during jumps. Pauses and chapter changes can produce a final impact. No audio state feeds the scroll evaluator.

The laboratory sends explicit start, pause, completion, grip, release, charge, switch and experiment events. Rendered joint and carrier positions drive the same motion voices during numerical replay. Status, position, progress and mixer labels provide visible cues. Ambient ventilation and two low tones continue at rest while enabled. The sounds are synthetic and have no calibrated relation to torque, current or acoustic pressure.

The capture harness connects a MediaStream destination after compression only for the capture URL. MediaRecorder writes the app mix, without microphone or system capture. Playwright records the Chrome viewport independently. FFmpeg uses wall-clock start offsets for the combined video. Frame-level synchronization is approximate. The [W3C Web Audio specification](https://www.w3.org/TR/webaudio/) is the API reference.
