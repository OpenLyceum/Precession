/**
 * precessionQueryParameters.ts
 *
 * Sim-specific startup query parameters. This is the single place where every
 * sim-specific query parameter is declared and documented. Public-facing
 * parameters (intended for end users / sharing links) must set `public: true`.
 *
 * ── How to add a query parameter ──────────────────────────────────────────────
 * 1. Add an entry below with a `type`, `defaultValue`, and (if user-facing)
 *    `public: true`. Add `isValidValue` to bound numeric ranges.
 * 2. If it should also be user-editable at runtime, surface it as a preference
 *    in PrecessionPreferencesModel (initialize that Property from this query parameter).
 *
 * Usage: append e.g. `?showVectors=false&releaseMode=loop&spinAxis=maxInertia` to the sim URL.
 */

import { logGlobal } from "scenerystack/phet-core";
import { QueryStringMachine } from "scenerystack/query-string-machine";
import { RELEASE_MODES } from "../common/rigid-body/HeavySymmetricTopPhysics.js";
import { SPIN_AXES } from "../common/rigid-body/TorqueFreePhysics.js";
import PrecessionNamespace from "../PrecessionNamespace.js";

const precessionQueryParameters = QueryStringMachine.getAll({
  /**
   * Whether the 3-D apparatus carries its vector arrows: L, mg, τ and Ω on the
   * Steady Precession gyroscope, L and ω on the Torque-Free block. On by default:
   * the arrows are what explain the motion. Turn it off to have students watch
   * the bare apparatus and predict which way it will go before the vectors are
   * shown. The Vector Diagram panel on Steady Precession is not affected.
   */
  showVectors: {
    type: "boolean",
    defaultValue: true,
    public: true,
  },

  /**
   * How the Nutation top is first released: `cusp` (from rest), `loop` (pushed
   * against the precession), `smooth` (a gentle forward push) or `steady` (the
   * exact steady-precession rate, so no nutation). Lets a teacher share a link
   * that opens on the tip-path shape they want to discuss. Startup only: Reset
   * All returns to it, and the "Release the top" combo box still changes it.
   */
  releaseMode: {
    type: "string",
    defaultValue: "cusp",
    validValues: RELEASE_MODES,
    public: true,
  },

  /**
   * Which principal axis the Torque-Free block is first launched about:
   * `maxInertia`, `intermediate` or `minInertia`. The default, `intermediate`,
   * shows the tennis-racket flip straight away; a link with a stable axis sets up
   * the contrast. Startup only: Reset All returns to it, and the "Spin it about"
   * combo box still changes it.
   */
  spinAxis: {
    type: "string",
    defaultValue: "intermediate",
    validValues: SPIN_AXES,
    public: true,
  },
});

PrecessionNamespace.register("precessionQueryParameters", precessionQueryParameters);

// Log query parameters (for the console / PhET-iO).
logGlobal("phet.chipper.queryParameters");

export default precessionQueryParameters;
