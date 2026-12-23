/**
 * TorqueFreeControlPanel.ts
 *
 * Launch controls for Screen 3, plus the readouts that make the flip believable:
 * the two invariants, which hold through every flip, and the growth rate that says
 * how quickly the instability builds.
 */

import { DerivedProperty, type NumberProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { Dimension2, Range, toFixed } from "scenerystack/dot";
import { HBox, Line, type Node, RichText, Text, VBox } from "scenerystack/scenery";
import { NumberControl } from "scenerystack/scenery-phet";
import { Checkbox, ComboBox, type ComboBoxItem } from "scenerystack/sun";
import { LIGHT_SURFACE_TEXT_FILL, PRECESSION_COMBO_BOX_OPTIONS } from "../../common/PrecessionButtonOptions.js";
import { PrecessionPanel } from "../../common/PrecessionPanel.js";
import { StringManager } from "../../i18n/StringManager.js";
import PrecessionColors from "../../PrecessionColors.js";
import {
  CONTROL_DIMENSIONS,
  PRECESSION_FONTS,
  TORQUE_FREE_PANEL_WIDTH,
  TUMBLE_SPIN_RANGE,
  VIEW_SPACING,
} from "../../PrecessionConstants.js";
import type { SpinAxis, TorqueFreeModel } from "../model/TorqueFreeModel.js";

const SLIDER_WIDTH = TORQUE_FREE_PANEL_WIDTH - CONTROL_DIMENSIONS.SLIDER_WIDTH_OFFSET;

function readoutRow(
  label: string | TReadOnlyProperty<string>,
  valueProperty: TReadOnlyProperty<string>,
  colorProperty: typeof PrecessionColors.textColorProperty | TReadOnlyProperty<string>,
): Node {
  return new HBox({
    spacing: VIEW_SPACING.READOUT_ROW_SPACING,
    children: [
      new Text(label, { font: PRECESSION_FONTS.READOUT_LABEL, fill: PrecessionColors.textColorProperty }),
      new Text(valueProperty, { font: PRECESSION_FONTS.READOUT, fill: colorProperty }),
    ],
  });
}

export class TorqueFreeControlPanel extends PrecessionPanel {
  public constructor(model: TorqueFreeModel, listParent: Node) {
    const strings = StringManager.getInstance().getTorqueFreeStrings();
    const a11y = StringManager.getInstance().getTorqueFreeA11yStrings();

    const axisLabel = new Text(strings.spinAxisStringProperty, {
      font: PRECESSION_FONTS.TITLE,
      fill: PrecessionColors.textColorProperty,
    });

    const axisItems: ComboBoxItem<SpinAxis>[] = [
      {
        value: "maxInertia",
        createNode: () =>
          new Text(strings.axisMaxStringProperty, { font: PRECESSION_FONTS.READOUT, fill: LIGHT_SURFACE_TEXT_FILL }),
        accessibleName: strings.axisMaxStringProperty,
      },
      {
        value: "intermediate",
        createNode: () =>
          new Text(strings.axisIntermediateStringProperty, {
            font: PRECESSION_FONTS.READOUT,
            fill: LIGHT_SURFACE_TEXT_FILL,
          }),
        accessibleName: strings.axisIntermediateStringProperty,
      },
      {
        value: "minInertia",
        createNode: () =>
          new Text(strings.axisMinStringProperty, { font: PRECESSION_FONTS.READOUT, fill: LIGHT_SURFACE_TEXT_FILL }),
        accessibleName: strings.axisMinStringProperty,
      },
    ];

    const axisComboBox = new ComboBox<SpinAxis>(model.spinAxisProperty, axisItems, listParent, {
      ...PRECESSION_COMBO_BOX_OPTIONS,
      accessibleName: a11y.controls.spinAxisStringProperty,
      accessibleHelpText: a11y.controls.spinAxisHelpTextStringProperty,
      listPosition: "below",
    });

    const spinControl = new NumberControl(
      new Text(strings.spinRateStringProperty, {
        font: PRECESSION_FONTS.TITLE,
        fill: PrecessionColors.textColorProperty,
      }),
      model.spinRateProperty as NumberProperty,
      new Range(TUMBLE_SPIN_RANGE.min, TUMBLE_SPIN_RANGE.max),
      {
        delta: 0.5,
        layoutFunction: NumberControl.createLayoutFunction1({
          align: "center",
          ySpacing: CONTROL_DIMENSIONS.NUMBER_CONTROL_Y_SPACING,
        }),
        numberDisplayOptions: { decimalPlaces: 1, textOptions: { font: PRECESSION_FONTS.READOUT } },
        sliderOptions: {
          trackSize: new Dimension2(SLIDER_WIDTH, CONTROL_DIMENSIONS.SLIDER_TRACK_HEIGHT),
          thumbSize: new Dimension2(CONTROL_DIMENSIONS.SLIDER_THUMB_WIDTH, CONTROL_DIMENSIONS.SLIDER_THUMB_HEIGHT),
        },
        accessibleName: a11y.controls.spinRateStringProperty,
        accessibleHelpText: a11y.controls.spinRateHelpTextStringProperty,
      },
    );

    const nudgeCheckbox = new Checkbox(
      model.nudgeEnabledProperty,
      new Text(strings.nudgeStringProperty, {
        font: PRECESSION_FONTS.READOUT,
        fill: PrecessionColors.textColorProperty,
        maxWidth: TORQUE_FREE_PANEL_WIDTH - CONTROL_DIMENSIONS.CHECKBOX_LABEL_WIDTH_OFFSET,
      }),
      {
        checkboxColor: PrecessionColors.textColorProperty,
        checkboxColorBackground: PrecessionColors.panelBackgroundColorProperty,
        accessibleName: a11y.controls.nudgeStringProperty,
        accessibleHelpText: a11y.controls.nudgeHelpTextStringProperty,
        accessibleContextResponseChecked: a11y.responses.nudgeEnabledStringProperty,
        accessibleContextResponseUnchecked: a11y.responses.nudgeDisabledStringProperty,
        boxWidth: CONTROL_DIMENSIONS.CHECKBOX_BOX_WIDTH,
      },
    );

    const contentWidth = TORQUE_FREE_PANEL_WIDTH - CONTROL_DIMENSIONS.PANEL_CONTENT_WIDTH_OFFSET;
    const separator = new Line(0, 0, contentWidth, 0, {
      stroke: PrecessionColors.panelBorderColorProperty,
      lineWidth: 1,
    });

    const readoutHeader = new Text(strings.readoutsTitleStringProperty, {
      font: PRECESSION_FONTS.SECTION,
      fill: PrecessionColors.accentColorProperty,
    });

    const energyValueProperty = new DerivedProperty([model.energyProperty], (energy) => `${toFixed(energy, 4)} J`);
    const momentumValueProperty = new DerivedProperty(
      [model.momentumProperty],
      (momentum) => `${toFixed(momentum, 4)} kg·m²/s`,
    );
    const stabilityValueProperty = new DerivedProperty(
      [model.axisStableProperty, strings.stableStringProperty, strings.unstableStringProperty],
      (stable, stableText, unstableText) => (stable ? stableText : unstableText),
    );
    const stabilityColorProperty = new DerivedProperty(
      [model.axisStableProperty, PrecessionColors.precessionColorProperty, PrecessionColors.warningColorProperty],
      (stable, stableColor, warningColor) => (stable ? stableColor.toCSS() : warningColor.toCSS()),
    );
    const growthValueProperty = new DerivedProperty([model.growthRateProperty], (rate) =>
      rate > 0 ? `${toFixed(rate, 2)} /s` : "—",
    );

    // The stability readout above is a prediction from the inertia tensor alone. These
    // two are the measurement: a stable axis sits at zero flips for as long as the sim
    // runs, and the intermediate one keeps ticking up at a period the student can time
    // against the ω₂ sign changes on the graph.
    const flipCountValueProperty = new DerivedProperty([model.flipCountProperty], (count) => `${count}`);
    const flipPeriodValueProperty = new DerivedProperty(
      [
        model.flipPeriodProperty,
        model.flipCountProperty,
        strings.noFlipsYetStringProperty,
        strings.oneFlipSoFarStringProperty,
      ],
      (period, count, noneYet, oneSoFar) => {
        if (period > 0) {
          return `${toFixed(period, 2)} s`;
        }
        // Timing a period takes two flips, so a single one is reported as just that.
        return count > 0 ? oneSoFar : noneYet;
      },
    );

    // RichText, not Text: a long sentence given only a maxWidth is scaled down to fit
    // on one line, which at this size is unreadable. lineWrap wraps it instead.
    const explanation = new RichText(strings.stabilityRuleStringProperty, {
      font: PRECESSION_FONTS.NOTE,
      fill: PrecessionColors.textColorProperty,
      lineWrap: contentWidth,
      opacity: 0.85,
    });

    const conservedNote = new RichText(strings.conservedNoteStringProperty, {
      font: PRECESSION_FONTS.CAPTION,
      fill: PrecessionColors.textColorProperty,
      lineWrap: contentWidth,
      opacity: 0.7,
    });

    const content = new VBox({
      spacing: VIEW_SPACING.CONTROL_PANEL_SPACING,
      align: "left",
      children: [
        new VBox({
          spacing: VIEW_SPACING.CONTROL_GROUP_SPACING,
          align: "left",
          children: [axisLabel, axisComboBox],
        }),
        spinControl,
        nudgeCheckbox,
        separator,
        readoutHeader,
        readoutRow(strings.axisLabelStringProperty, stabilityValueProperty, stabilityColorProperty),
        readoutRow(strings.growthLabelStringProperty, growthValueProperty, PrecessionColors.warningColorProperty),
        readoutRow(strings.flipsLabelStringProperty, flipCountValueProperty, PrecessionColors.precessionColorProperty),
        readoutRow(
          strings.flipPeriodLabelStringProperty,
          flipPeriodValueProperty,
          PrecessionColors.precessionColorProperty,
        ),
        readoutRow("T", energyValueProperty, PrecessionColors.textColorProperty),
        readoutRow("|L|", momentumValueProperty, PrecessionColors.textColorProperty),
        conservedNote,
        explanation,
      ],
    });

    super(content, { minWidth: TORQUE_FREE_PANEL_WIDTH });
  }
}
