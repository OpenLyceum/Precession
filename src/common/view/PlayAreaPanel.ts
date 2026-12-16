/**
 * PlayAreaPanel.ts
 *
 * A titled panel wrapper for play-area sections.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { Text, VBox } from "scenerystack/scenery";
import PrecessionColors from "../../PrecessionColors.js";
import { PRECESSION_FONTS, VIEW_SPACING } from "../../PrecessionConstants.js";
import { PrecessionPanel } from "../PrecessionPanel.js";

export class PlayAreaPanel extends PrecessionPanel {
  public constructor(title: TReadOnlyProperty<string> | string, content: Node) {
    const titleNode = new Text(title, {
      font: PRECESSION_FONTS.TITLE,
      fill: PrecessionColors.accentColorProperty,
    });
    const inner = new VBox({
      spacing: VIEW_SPACING.PLAY_AREA_PANEL_SPACING,
      align: "left",
      children: [titleNode, content],
    });
    super(inner, {
      xMargin: VIEW_SPACING.PLAY_AREA_PANEL_MARGIN,
      yMargin: VIEW_SPACING.PLAY_AREA_PANEL_MARGIN,
    });
  }
}
