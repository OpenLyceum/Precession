# Rigid Body Precession — Implementation Notes

Developer notes for the three-screen gyroscope simulation. Educator-facing equations, ranges and
simplifications are in [model.md](./model.md).

## Architecture

Each screen owns an independent model and view; pure rigid-body solvers and 2D projected-3D
rendering helpers live under `src/common/`:

```
src/main.ts
  ├─ src/steady-precession-screen/   SteadyPrecessionModel / View (closed-form Ω = τ/(Iω sin θ))
  ├─ src/nutation-screen/            NutationModel / View (Lagrangian z-x-z Euler angles, 0.5 ms RK4)
  └─ src/torque-free-screen/         TorqueFreeModel / View (Euler + unit quaternion, 1 ms RK4)

src/common/
  ├─ rigid-body/   SteadyPrecessionPhysics, HeavySymmetricTopPhysics, TorqueFreePhysics,
  │                FlipTracker, TopTipTrace, PrecessionDataSeries
  ├─ view/         Camera3D, GyroStageNode, SpinningWheelNode, TumblingBoxNode, SpinPhase,
  │                CylinderShapes, BambooChartUtils, PlayAreaPanel, UnitProxyProperty
  └─ PrecessionScreenIcons.ts, PrecessionPanel.ts, PrecessionButtonOptions.ts, TimeModel.ts
```

All three screen models compose `TimeModel` (`1×` and `0.25×` slow motion), gating `step(dt)` on
`timer.isPlayingProperty` and routing manual steps through `stepOnce(dt)`. `src/preferences/`
declares the sim's query parameters and the Preferences → Simulation tab (see below).

## Query parameters and preferences

Declared in `src/preferences/precessionQueryParameters.ts`. The enum values come from
`RELEASE_MODES` (`HeavySymmetricTopPhysics.ts`) and `SPIN_AXES` (`TorqueFreePhysics.ts`), the same
lists the models validate against.

| Parameter | Type | Default | Effect |
|---|---|---|---|
| `showVectors` | boolean | `true` | Draws L, mg, τ and Ω on the Steady Precession gyroscope and L and ω on the Torque-Free block. Live preference: `PrecessionPreferencesModel.showVectorsProperty`, a Preferences → Simulation checkbox. `main.ts` passes the preferences model to those two screens; `GyroscopeSceneNode` and `TumbleSceneNode` bind a wrapper Node's `visibleProperty` to it. The Vector Diagram panel is unaffected. |
| `releaseMode` | `cusp` \| `loop` \| `smooth` \| `steady` | `cusp` | Initial value of `NutationModel.releaseModeProperty`. |
| `spinAxis` | `maxInertia` \| `intermediate` \| `minInertia` | `intermediate` | Initial value of `TorqueFreeModel.spinAxisProperty`. |

`releaseMode` and `spinAxis` are startup presets, not preferences: each screen already has a combo
box for them, so a second control in the dialog would only duplicate it. The models read the query
parameter directly as the Property's initial value, so Reset All returns to the preset.

## Key design decisions

- **Scenery-free physics modules (`src/common/rigid-body/`).** Closed-form steady precession, the
  Lagrangian heavy top (including cubic turning-point bisection and critical/sleeping spin
  thresholds) and quaternion-coupled Euler equations are pure functions over plain numbers/records,
  keeping numerical conservation tests independent of Scenery.
- **`UnitProxyProperty` at the UI boundary.** Models store angles in radians and spin rates in
  `rad/s`; sliders and readouts that work in degrees or `Hz` bind through `UnitProxyProperty` so
  conversions never leak into physics formulas.
- **Projected-3D stage (`Camera3D` + `SpinPhase`).** `Camera3D` projects 3D axle, wheel and block
  geometry onto 2D Kite shapes (`SpinningWheelNode`, `TumblingBoxNode`, `CylinderShapes`). Because
  a wheel spinning at `20 Hz` aliases badly at `60 fps`, `SpinPhase` caps visual spoke advancement
  above `MAX_LEGIBLE_SPIN_RAD_S` and blends rotational blur while leaving the physics `ω` untouched.
- **Hysteretic flip counting (`FlipTracker`).** Near the separatrix on Torque-Free Tumbling, tiny
  numerical jitter around alignment zero would double-count intermediate-axis flips; `FlipTracker`
  requires opposite-hemisphere threshold crossings before recording a flip and updating the mean
  period.

## Accessibility

Every screen ships localized PDOM names, a live `*ScreenSummaryContent`, an explicit `pdomOrder` on
a child wrapper, and a per-screen `*KeyboardHelpContent` combining slider, playback, checkbox and
(on Torque-Free Tumbling) launch-axis combo-box sections.

## Testing

- Pure physics and helper suites: `tests/SteadyPrecessionPhysics.test.ts`,
  `tests/HeavySymmetricTopPhysics.test.ts` (energy, `p_φ`, `p_ψ` conservation and turning points),
  `tests/TorqueFreePhysics.test.ts` (`T` and `|L|` conservation, intermediate-axis instability),
  `tests/FlipTracker.test.ts`, `tests/Camera3D.test.ts`, `tests/UnitProxyProperty.test.ts`,
  `tests/BambooChartUtils.test.ts` and `tests/TimeModel.test.ts`.
- Screen-model and disposal suites: `tests/SteadyPrecessionModel.test.ts`,
  `tests/NutationModel.test.ts`, `tests/TorqueFreeModel.test.ts` and `tests/memory-leak.test.ts`.
- `tests/views.test.ts`: the from-above inset direction, scenes and graphs following a release made
  while paused, and the Nutation panel height with the below-critical warning shown.
- `tests/preferences.test.ts`: query-parameter defaults, the launch presets surviving Reset All,
  and the `showVectors` preference hiding and showing the arrows on both 3-D scenes.
