/**
 * PrecessionPreferencesNode.ts
 *
 * Custom preferences UI shown in Preferences → Simulation. Currently empty —
 * add controls here when the sim gains real preferences.
 */

import { Text, VBox } from "scenerystack/scenery";
import type { Tandem } from "scenerystack/tandem";
import { StringManager } from "../i18n/StringManager.js";
import PrecessionColors from "../PrecessionColors.js";
import { PRECESSION_FONTS, VIEW_SPACING } from "../PrecessionConstants.js";
import PrecessionNamespace from "../PrecessionNamespace.js";
import type { PrecessionPreferencesModel } from "./PrecessionPreferencesModel.js";

/** Preferences dialog content sits on a light background regardless of color profile. */
const PREFERENCES_TEXT_FILL = PrecessionColors.controlSurfaceTextColorProperty;

export class PrecessionPreferencesNode extends VBox {
  public constructor(_preferencesModel: PrecessionPreferencesModel, _tandem?: Tandem) {
    const prefStrings = StringManager.getInstance().getPreferences();

    const header = new Text(prefStrings.titleStringProperty, {
      font: PRECESSION_FONTS.PREFERENCES_HEADING,
      fill: PREFERENCES_TEXT_FILL,
    });

    super({
      align: "left",
      spacing: VIEW_SPACING.PREFERENCES_VBOX_SPACING,
      children: [header],
    });
  }
}

PrecessionNamespace.register("PrecessionPreferencesNode", PrecessionPreferencesNode);
