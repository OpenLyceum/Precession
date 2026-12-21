/**
 * PrecessionPreferencesModel.ts
 *
 * Model for the simulation-specific preferences shown in Preferences →
 * Simulation. Each preference Property takes its initial value from the
 * corresponding query parameter in precessionQueryParameters.
 *
 * The sim's one live preference is whether the 3-D apparatus carries its vector
 * arrows. `releaseMode` and `spinAxis` are startup presets read by the models.
 */

import { BooleanProperty } from "scenerystack/axon";
import type { Tandem } from "scenerystack/tandem";
import PrecessionNamespace from "../PrecessionNamespace.js";
import precessionQueryParameters from "./precessionQueryParameters.js";

export class PrecessionPreferencesModel {
  /** Whether the gyroscope and the tumbling block draw their vector arrows. */
  public readonly showVectorsProperty: BooleanProperty;

  public constructor(tandem?: Tandem) {
    this.showVectorsProperty = new BooleanProperty(
      precessionQueryParameters.showVectors,
      tandem ? { tandem: tandem.createTandem("showVectorsProperty") } : undefined,
    );
  }

  public reset(): void {
    this.showVectorsProperty.reset();
  }
}

PrecessionNamespace.register("PrecessionPreferencesModel", PrecessionPreferencesModel);
