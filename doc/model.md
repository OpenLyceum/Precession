# Model — Rigid Body Precession

Educator-facing description of the physics and behavior across the three screens of **Rigid Body Precession**. Developer notes live in [implementation-notes.md](./implementation-notes.md).

## Overview

The simulation splits rigid-body gyroscopic dynamics into three screens:

1. **Steady Precession** (`src/steady-precession-screen/`) isolates the idealized fast-top case where a symmetric gyroscope on a pivoted axle precesses smoothly about the vertical at a constant rate. The central insight is vectorial: gravity pulls the weight **down**, but the axle moves **sideways** because torque is perpendicular to angular momentum (\(\boldsymbol{\tau} = \mathrm{d}\mathbf{L}/\mathrm{d}t\)), not aligned with the weight.
2. **Nutation** (`src/nutation-screen/`) integrates the full Lagrangian equations of a heavy symmetric top so tilt \(\theta\) is dynamical: releasing the top produces cusps, loops, or smooth waves, a critical spin separates steady/sleeping motion from toppling, and optional friction damps the wobble.
3. **Torque-Free Tumbling** (`src/torque-free-screen/`) removes gravity and breaks rotational symmetry with an asymmetric rectangular block, demonstrating Euler's equations and the intermediate-axis (tennis-racket) flip while conserving \(T\) and \(\mathbf{L}\).

## Screen 1 — Steady Precession

Students should leave Screen 1 understanding:

- Precession direction follows \(\boldsymbol{\tau} = \mathrm{d}\mathbf{L}/\mathrm{d}t\).
- Faster spin means **slower** precession — the counterintuitive \(\Omega \propto 1/\omega\) relation.
- Steady precession rate is **independent of axle tilt \(\theta\)** because the \(\sin\theta\) factors in \(\tau\) and \(L\sin\theta\) cancel.
- Moving the pivot to the center of mass eliminates torque and stops precession entirely.

### Quantities and units

All model quantities are SI (lecture-hall gyroscope apparatus). Ranges are enforced in `src/PrecessionConstants.ts`.

| Quantity | Symbol | Units | Range | Default |
|---|---|---|---|---|
| Spin rate (displayed) | \(f\) | Hz | 3 – 20 | 8 |
| Spin rate (internal) | \(\omega\) | rad/s | \(6\pi\) – \(40\pi\) | \(16\pi\) |
| Arm counterweight mass | \(m\) | kg | 0.10 – 1.00 | 0.40 |
| Pivot-to-mass distance | \(L\) | m | 0.45 – 0.78 | 0.58 |
| Axle tilt from vertical | \(\theta\) | deg (rad internal) | 25° – 75° | 45° (\(\pi/4\)) |
| Disk mass | \(M_d\) | kg | fixed | 3.0 |
| Disk radius | \(R\) | m | fixed | 0.25 |
| Disk spin inertia | \(I_d = \frac{1}{2}M_d R^2\) | kg·m² | fixed | 0.09375 |
| Disk position from pivot | \(a_d\) | m | fixed | 0.30 |
| Gravity | \(g\) | m/s² | fixed | 9.81 |

### Governing equations

**Center of mass** along the axle (distance from pivot):

\[
d_{\mathrm{cm}} = \frac{M_d a_d + m L}{M_d + m}
\]

When **Pivot at center of mass** is enabled, \(d_{\mathrm{cm}} = 0\).

**Gravitational torque** magnitude about the pivot:

\[
\tau = (M_d + m)\, g\, d_{\mathrm{cm}} \sin\theta
\]

**Spin angular momentum** (symmetric top, spin about axle):

\[
L = I_{\mathrm{spin}}\,\omega, \qquad I_{\mathrm{spin}} = I_d = \frac{1}{2} M_d R^2
\]

The counterweight sits *on* the symmetry axis, so its distance from the spin axis is zero and it contributes nothing to \(I_{\mathrm{spin}}\) (sliding it outward changes torque, not spin inertia).

**Steady precession rate** (nutation neglected):

\[
\Omega = \frac{\tau}{I_{\mathrm{spin}}\,\omega \sin\theta} = \frac{(M_d + m)\, g\, d_{\mathrm{cm}}}{I_d\,\omega}
\]

The \(\sin\theta\) factors cancel, so \(\Omega\) does not depend on \(\theta\). The fast-top idealization holds while the gyroscopic ratio \(\Omega/\omega \le 0.08\) (`GYROSCOPIC_RATIO_LIMIT`); above that threshold, the panel flags that the real top would nutate and points to Screen 2.

The simulation integrates \(\dot\phi = \Omega\) and compares the measured slope of \(\phi(t)\) on the graph to \(\Omega\) once spin-up has settled.

**Spin-up transient:** the actual spin rate \(\omega(t)\) starts at the default target and approaches slider changes with a first-order time constant of 1.5 s, so the \(\phi\)–\(t\) graph curves briefly before settling to a line.

### Model / View / Property map (Screen 1)

#### Model (`SteadyPrecessionModel`)

| Property | Type | Role |
|---|---|---|
| `timer` | `TimeModel` | Play/pause and simulation clock (`initiallyPlaying: true`) |
| `timeSpeedProperty` | `EnumerationProperty<TimeSpeed>` | Normal or slow motion (0.25×) |
| `spinRateProperty` | `NumberProperty` | Target spin rate \(\omega\) (rad/s) |
| `armMassProperty` | `NumberProperty` | Counterweight mass \(m\) (kg) |
| `pivotToMassDistanceProperty` | `NumberProperty` | Lever arm \(L\) (m) |
| `pivotAtCenterOfMassProperty` | `BooleanProperty` | Zero-torque demonstration |
| `tiltAngleProperty` | `NumberProperty` | Axle tilt \(\theta\) (rad) |
| `precessionAngleProperty` | `NumberProperty` | Integrated \(\phi\) |
| `spinAngleProperty` | `NumberProperty` | Disk spin phase (visual) |
| `actualSpinRateProperty` | `NumberProperty` | Spin rate during spin-up |
| `predictedPrecessionRateProperty` | `DerivedProperty` | \(\Omega = (M_d+m)g d_{\mathrm{cm}} / (I_d\omega)\) |
| `measuredPrecessionRateProperty` | `NumberProperty` | Slope of \(\phi(t)\) updated from rolling buffer |
| `gyroscopicRatioProperty` | `DerivedProperty` | \(\Omega/\omega\) |
| `idealizationValidProperty` | `DerivedProperty` | True while \(\Omega/\omega \le 0.08\) |
| `torqueReadoutProperty` | `DerivedProperty` | Formatted \(\tau\) |
| `precessionComparisonProperty` | `DerivedProperty` | \(\Omega_{\mathrm{pred}}\) vs \(\Omega_{\mathrm{meas}}\) |

Pure physics: `src/common/rigid-body/SteadyPrecessionPhysics.ts`.

#### View (`SteadyPrecessionScreenView`)

| Node | Binds to |
|---|---|
| `GyroscopeSceneNode` | \(\phi\), \(L\), \(\theta\) — 3-D projected axle, wheel, counterweight, stand |
| `VectorDiagramNode` | \(\mathbf{L}\), \(m\mathbf{g}\), \(\boldsymbol{\tau}\), \(\boldsymbol{\Omega}\) |
| `PrecessionAngleGraphNode` | Rolling \(\phi\) vs \(t\) |
| `SteadyPrecessionControlPanel` | Sliders + COM toggle + readouts + fast-top warning |
| `TimeControlNode` | `timer.isPlayingProperty`, `timeSpeedProperty`, `model.stepOnce` |
| `ResetAllButton` | `model.reset()` |

### Simplifications (Screen 1)

- Steady-precession kinematics only — \(\theta\) is held at the slider value and nutation is deferred to Screen 2.
- Symmetric rotor with spin inertia \(I_d = \frac{1}{2}M_d R^2\) (axle and counterweight thickness neglected about the spin axis).
- Visual spin rate is rate-capped (`SpinPhase`) above `MAX_LEGIBLE_SPIN_RAD_S` with rotational blur so fast wheels do not strobe at 60 fps.

## Screen 2 — Nutation (`HeavySymmetricTopPhysics.ts`)

Full heavy-symmetric-top Lagrangian in \(z\)-\(x\)-\(z\) Euler angles \((\theta, \phi, \psi)\):

\[
\mathcal{L} = \frac{1}{2}I_1(\dot\theta^2 + \dot\phi^2\sin^2\theta) + \frac{1}{2}I_3(\dot\psi + \dot\phi\cos\theta)^2 - M g l \cos\theta
\]

integrated with RK4 at a fixed 0.5 ms internal substep. Apparatus (`src/PrecessionConstants.ts`): demonstration rim wheel \(M = 3.0\text{ kg}\), \(R = 0.33\text{ m}\), \(l = 0.14\text{ m}\), \(I_3 = MR^2\), \(I_1 = \frac{1}{2}MR^2 + Ml^2\).

- **Controls:** body spin \(\omega_3 \in [2, 20]\text{ rad/s}\) (default 7), release tilt \(\theta_0 \in [3^\circ, 80^\circ]\) (default 45°), release mode (`cusp`: \(\dot\phi(0)=0\); `loop`: \(-\Omega_{\mathrm{slow}}\); `smooth`: \(\frac{1}{2}\Omega_{\mathrm{slow}}\); `steady`: \(\Omega_{\mathrm{slow}}\)), optional viscous friction (`tipDrag`, `spinDrag`), and normal/slow speed (0.25×).
- **Invariants and regimes:** without friction, \(E\), \(p_\phi\), and \(p_\psi = I_3\omega_3\) are conserved. Turning points \([\theta_{\min}, \theta_{\max}]\) come from bisecting the nutation cubic. Steady precession exists above the critical spin where \(I_3^2\omega_3^2 \ge 4 I_1 M g l \cos\theta\); upright *sleeping* stability requires \(I_3^2\omega_3^2 > 4 I_1 M g l\) (testable by lowering \(\theta_0\) to 3°). An inelastic mechanical stop sits at \(\theta_{\max} = 90^\circ\).

## Screen 3 — Torque-Free Tumbling (`TorqueFreePhysics.ts`)

Euler's equations in the principal-axis body frame with no external torque,

\[
I_1\dot\omega_1 = (I_2 - I_3)\omega_2\omega_3, \qquad I_2\dot\omega_2 = (I_3 - I_1)\omega_3\omega_1, \qquad I_3\dot\omega_3 = (I_1 - I_2)\omega_1\omega_2
\]

coupled to a unit quaternion carrying body orientation into world coordinates, integrated together with RK4 at a 1 ms substep (with per-substep quaternion renormalization).

- **Apparatus & controls:** uniform rectangular block of mass \(0.5\text{ kg}\) and sides \(0.10 \times 0.22 \times 0.34\text{ m}\) along body \(x, y, z\), giving \(I_1 > I_2 > I_3\) so body \(y\) is the unstable intermediate axis. Controls choose the launch axis (`maxInertia`, `intermediate`, `minInertia`), launch spin rate \(\omega_0 \in [2, 12]\text{ rad/s}\) (default 6), optional deterministic 4% transverse wobble (`TUMBLE_NUDGE_FRACTION = 0.04`), and normal/slow speed (0.25×).
- **Invariants and flips:** kinetic energy \(T = \frac{1}{2}\sum I_i\omega_i^2\) and world angular momentum \(\mathbf{L}\) are conserved throughout. `FlipTracker` watches the launch axis's alignment with \(\mathbf{L}\) using hysteresis to count periodic flips and measure the mean flip period.

## References

- Marion & Thornton, *Classical Dynamics of Particles and Systems*, rigid-body / gyroscope chapters.
- Taylor, *Classical Mechanics*, ch. 10 (Euler's equations, heavy symmetric top, intermediate-axis theorem).
