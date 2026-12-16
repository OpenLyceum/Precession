# Implementation Notes — Rigid Body Precession

Developer notes for the three-screen gyroscope. Educator-facing physics for all three screens is in [model.md](./model.md).

## Architecture

Each screen owns its model and view. Shared rigid-body math and the 3-D drawing helpers live under `src/common/`.

```
main.ts
  ├─ steady-precession-screen/   idealized Ω = τ/(Iω)
  ├─ nutation-screen/            heavy symmetric top (Lagrangian, RK4)
  ├─ torque-free-screen/         Euler's equations, the tennis-racket flip
  └─ preferences/                PrecessionPreferencesModel, PrecessionPreferencesNode, precessionQueryParameters

src/common/
  ├─ rigid-body/                 physics shared by the screens
  ├─ view/                       camera, wheel, charts, stage
  ├─ PrecessionScreenIcons.ts
  ├─ PrecessionPanel.ts
  ├─ PrecessionButtonOptions.ts
  └─ TimeModel.ts
```

`src/preferences/` is wired into `src/main.ts` (`PrecessionPreferencesModel` and `PrecessionPreferencesNode`) as a placeholder ready for future sim-specific preferences; currently only framework Preferences (projector mode, interactive highlights, dynamic locale) expose user controls.

New screens should copy `src/steady-precession-screen/`.

## Screens

| Folder | Model | Integration |
|---|---|---|
| `src/steady-precession-screen/` | `SteadyPrecessionModel` | Closed form in `SteadyPrecessionPhysics.ts` |
| `src/nutation-screen/` | `NutationModel` | `HeavySymmetricTopPhysics.ts` (Lagrangian RK4) |
| `src/torque-free-screen/` | `TorqueFreeModel` | `TorqueFreePhysics.ts` (Euler + quaternion RK4) |

`TimeModel` (`src/common/TimeModel.ts`, options API — e.g. `new TimeModel({ initiallyPlaying: true })`) is composed into all three screen models. Each model gates `step(dt)` on `timer.isPlayingProperty` and routes step-forward to `stepOnce(dt)`. Screen icons live in `src/common/PrecessionScreenIcons.ts`.

## Accessibility

Every screen ships PDOM names, a live `*ScreenSummaryContent`, an explicit `pdomOrder`, and a `*KeyboardHelpContent`. In particular, `TorqueFreeKeyboardHelpContent` documents its sliders (`SliderControlsKeyboardHelpSection`), playback (`TimeControlsKeyboardHelpSection`), launch-axis selector (`ComboBoxKeyboardHelpSection`), and checkboxes/basic actions (`BasicActionsKeyboardHelpSection({ withCheckboxContent: true })`).

## Adding a screen

Follow [SceneryStackTemplate `doc/multi-screen.md`](https://github.com/OpenLyceum/SceneryStackTemplate/blob/main/doc/multi-screen.md). Mirror `src/steady-precession-screen/`, register the screen in `src/main.ts`, add the locale keys, and wire `homeScreenIcon` and `navigationBarIcon` from `src/common/PrecessionScreenIcons.ts`.

## Testing and runtime

- **Runtime.** Node >= 26 (`engines` / `devEngines`), TypeScript 7, Biome, dependency-cruiser (`npm run check:architecture`), and knip (`npm run check:unused`).
- **Unit & leak tests (`npm test`).** Vitest (`happy-dom`, `tests/setup.ts`, `--expose-gc`) covers physics, `Camera3D`, `TimeModel`, `FlipTracker`, `UnitProxyProperty`, `BambooChartUtils`, screen models, and `tests/memory-leak.test.ts`.
- **Fuzz & soak.** Playwright runs pointer/keyboard fuzz (`tests/fuzz/fuzz.spec.ts` via `npm run test:fuzz[:quick|:long]`) and headless + browser memory soaks (`tests/soak/headless.soak.ts` and `tests/soak/browser.spec.ts` via `npm run test:soak`).

## PWA

After `npm run build`, the sim is installable offline via Workbox (`dist/manifest.webmanifest`).
