/**
 * PrecessionPreferencesNode.ts
 *
 * Custom preferences UI shown in Preferences → Simulation. Controls are bound
 * to PrecessionPreferencesModel Properties (whose initial values come from
 * precessionQueryParameters).
 */

import { Text, VBox } from "scenerystack/scenery";
import { Checkbox } from "scenerystack/sun";
import type { Tandem } from "scenerystack/tandem";
import { StringManager } from "../i18n/StringManager.js";
import PrecessionColors from "../PrecessionColors.js";
import { PRECESSION_FONTS, VIEW_SPACING } from "../PrecessionConstants.js";
import PrecessionNamespace from "../PrecessionNamespace.js";
import type { PrecessionPreferencesModel } from "./PrecessionPreferencesModel.js";

/** Preferences dialog content sits on a light background regardless of color profile. */
const PREFERENCES_TEXT_FILL = PrecessionColors.controlSurfaceTextColorProperty;

export class PrecessionPreferencesNode extends VBox {
  public constructor(preferencesModel: PrecessionPreferencesModel, tandem?: Tandem) {
    const prefStrings = StringManager.getInstance().getPreferences();

    const header = new Text(prefStrings.titleStringProperty, {
      font: PRECESSION_FONTS.PREFERENCES_HEADING,
      fill: PREFERENCES_TEXT_FILL,
    });

    const showVectorsCheckbox = new Checkbox(
      preferencesModel.showVectorsProperty,
      new Text(prefStrings.showVectorsStringProperty, {
        font: PRECESSION_FONTS.PREFERENCES_LABEL,
        fill: PREFERENCES_TEXT_FILL,
        maxWidth: 500,
      }),
      {
        checkboxColor: PREFERENCES_TEXT_FILL,
        checkboxColorBackground: PrecessionColors.controlSurfaceColorProperty,
        spacing: 8,
        ...(tandem && { tandem: tandem.createTandem("showVectorsCheckbox") }),
      },
    );

    super({
      align: "left",
      spacing: VIEW_SPACING.PREFERENCES_VBOX_SPACING,
      children: [header, showVectorsCheckbox],
    });
  }
}

PrecessionNamespace.register("PrecessionPreferencesNode", PrecessionPreferencesNode);
