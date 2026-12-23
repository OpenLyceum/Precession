/**
 * SteadyPrecessionControlPanel.ts
 *
 * Controls for spin rate, arm mass, pivot distance, and pivot-at-COM toggle,
 * plus structured τ / Ω readouts.
 */

import { DerivedProperty, type NumberProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { Dimension2, Range, toFixed } from "scenerystack/dot";
import { HBox, Line, type Node, RichText, Text, VBox } from "scenerystack/scenery";
import { NumberControl } from "scenerystack/scenery-phet";
import { Checkbox } from "scenerystack/sun";
import { FLAT_RECTANGULAR_BUTTON_OPTIONS } from "../../common/PrecessionButtonOptions.js";
import { PrecessionPanel } from "../../common/PrecessionPanel.js";
import { createUnitProxy } from "../../common/view/UnitProxyProperty.js";
import { StringManager } from "../../i18n/StringManager.js";
import PrecessionColors from "../../PrecessionColors.js";
import {
  ARM_MASS_RANGE,
  CONTROL_DIMENSIONS,
  PIVOT_DISTANCE_RANGE,
  PRECESSION_FONTS,
  SPIN_RATE_RANGE,
  STEADY_PRECESSION_PANEL_WIDTH,
  TILT_ANGLE_RANGE,
  VIEW_SPACING,
} from "../../PrecessionConstants.js";
import type { SteadyPrecessionModel } from "../model/SteadyPrecessionModel.js";

const SLIDER_WIDTH = STEADY_PRECESSION_PANEL_WIDTH - CONTROL_DIMENSIONS.SLIDER_WIDTH_OFFSET;

function createNumberControl(
  title: TReadOnlyProperty<string>,
  property: NumberProperty,
  range: Range,
  delta: number,
  decimalPlaces: number,
  accessibleName: TReadOnlyProperty<string>,
  accessibleHelpText: TReadOnlyProperty<string>,
): NumberControl {
  const titleNode = new Text(title, { font: PRECESSION_FONTS.TITLE, fill: PrecessionColors.textColorProperty });
  return new NumberControl(titleNode, property, range, {
    delta,
    layoutFunction: NumberControl.createLayoutFunction1({
      align: "center",
      ySpacing: CONTROL_DIMENSIONS.NUMBER_CONTROL_Y_SPACING,
    }),
    numberDisplayOptions: {
      decimalPlaces,
      textOptions: { font: PRECESSION_FONTS.READOUT },
    },
    sliderOptions: {
      trackSize: new Dimension2(SLIDER_WIDTH, CONTROL_DIMENSIONS.SLIDER_TRACK_HEIGHT),
      thumbSize: new Dimension2(CONTROL_DIMENSIONS.SLIDER_THUMB_WIDTH, CONTROL_DIMENSIONS.SLIDER_THUMB_HEIGHT),
    },
    arrowButtonOptions: FLAT_RECTANGULAR_BUTTON_OPTIONS,
    accessibleName,
    accessibleHelpText,
  });
}

function readoutRow(
  label: string,
  valueProperty: TReadOnlyProperty<string>,
  colorProperty: typeof PrecessionColors.textColorProperty,
): Node {
  return new HBox({
    spacing: VIEW_SPACING.READOUT_ROW_SPACING,
    children: [
      new Text(label, { font: PRECESSION_FONTS.READOUT_LABEL, fill: PrecessionColors.textColorProperty }),
      new Text(valueProperty, { font: PRECESSION_FONTS.READOUT, fill: colorProperty }),
    ],
  });
}

export class SteadyPrecessionControlPanel extends PrecessionPanel {
  public constructor(model: SteadyPrecessionModel) {
    const strings = StringManager.getInstance().getSteadyPrecessionStrings();
    const a11y = StringManager.getInstance().getSteadyPrecessionA11yStrings();

    const spinHzRange = new Range(SPIN_RATE_RANGE.min / (2 * Math.PI), SPIN_RATE_RANGE.max / (2 * Math.PI));
    const spinHzProperty = createUnitProxy(model.spinRateProperty, 1 / (2 * Math.PI), spinHzRange, "Hz");

    const spinControl = createNumberControl(
      strings.spinRateStringProperty,
      spinHzProperty,
      spinHzRange,
      1,
      0,
      a11y.controls.spinRateStringProperty,
      a11y.controls.spinRateHelpTextStringProperty,
    );

    const armMassControl = createNumberControl(
      strings.armMassStringProperty,
      model.armMassProperty,
      new Range(ARM_MASS_RANGE.min, ARM_MASS_RANGE.max),
      0.01,
      2,
      a11y.controls.armMassStringProperty,
      a11y.controls.armMassHelpTextStringProperty,
    );

    const pivotDistanceControl = createNumberControl(
      strings.pivotDistanceStringProperty,
      model.pivotToMassDistanceProperty,
      new Range(PIVOT_DISTANCE_RANGE.min, PIVOT_DISTANCE_RANGE.max),
      0.01,
      2,
      a11y.controls.pivotDistanceStringProperty,
      a11y.controls.pivotDistanceHelpTextStringProperty,
    );

    // Tilt is in degrees on screen but radians in the model.
    const tiltDegreesRange = new Range((TILT_ANGLE_RANGE.min * 180) / Math.PI, (TILT_ANGLE_RANGE.max * 180) / Math.PI);
    const tiltDegreesProperty = createUnitProxy(model.tiltAngleProperty, 180 / Math.PI, tiltDegreesRange, "°");

    const tiltControl = createNumberControl(
      strings.tiltAngleStringProperty,
      tiltDegreesProperty,
      tiltDegreesRange,
      1,
      0,
      a11y.controls.tiltAngleStringProperty,
      a11y.controls.tiltAngleHelpTextStringProperty,
    );

    model.pivotAtCenterOfMassProperty.link((atCom) => {
      // Balanced on its center of mass, the assembly feels no torque whatever the weight.
      armMassControl.enabledProperty.value = !atCom;
      pivotDistanceControl.enabledProperty.value = !atCom;
    });

    const pivotAtComCheckbox = new Checkbox(
      model.pivotAtCenterOfMassProperty,
      new Text(strings.pivotAtComStringProperty, {
        font: PRECESSION_FONTS.READOUT,
        fill: PrecessionColors.textColorProperty,
        maxWidth: STEADY_PRECESSION_PANEL_WIDTH - CONTROL_DIMENSIONS.CHECKBOX_LABEL_WIDTH_OFFSET,
      }),
      {
        checkboxColor: PrecessionColors.textColorProperty,
        checkboxColorBackground: PrecessionColors.panelBackgroundColorProperty,
        accessibleName: a11y.controls.pivotAtComStringProperty,
        accessibleHelpText: a11y.controls.pivotAtComHelpTextStringProperty,
        accessibleContextResponseChecked: a11y.responses.pivotAtComEnabledStringProperty,
        accessibleContextResponseUnchecked: a11y.responses.pivotAtComDisabledStringProperty,
        boxWidth: CONTROL_DIMENSIONS.CHECKBOX_BOX_WIDTH,
      },
    );

    const torqueValueProperty = new DerivedProperty(
      [
        model.armMassProperty,
        model.pivotToMassDistanceProperty,
        model.pivotAtCenterOfMassProperty,
        model.tiltAngleProperty,
      ],
      () => `${toFixed(model.getVectors().torqueMagnitude, 2)} N·m`,
    );
    const predictedValueProperty = new DerivedProperty([model.predictedPrecessionRateProperty], (omega) => {
      return `${toFixed(omega / (2 * Math.PI), 3)} Hz`;
    });
    const measuredValueProperty = new DerivedProperty([model.measuredPrecessionRateProperty], (omega) => {
      return `${toFixed(omega / (2 * Math.PI), 3)} Hz`;
    });

    const contentWidth = STEADY_PRECESSION_PANEL_WIDTH - CONTROL_DIMENSIONS.PANEL_CONTENT_WIDTH_OFFSET;
    const separator = new Line(0, 0, contentWidth, 0, {
      stroke: PrecessionColors.panelBorderColorProperty,
      lineWidth: 1,
    });

    const readoutHeader = new Text(strings.readoutsTitleStringProperty, {
      font: PRECESSION_FONTS.SECTION,
      fill: PrecessionColors.accentColorProperty,
    });

    // RichText, not Text: a long sentence given only a maxWidth is scaled down to
    // fit on one line, which at this size is unreadable. lineWrap wraps it instead.
    const formulaHint = new RichText(strings.formulaHintStringProperty, {
      font: PRECESSION_FONTS.NOTE,
      fill: PrecessionColors.textColorProperty,
      lineWrap: contentWidth,
      opacity: 0.85,
    });

    // Ω = Mgl/(I₃ω) drops the angular momentum the precession itself carries. The
    // ratio Ω/ω says how big that omission is, and the warning fires when the answer
    // stops being trustworthy — which is precisely the regime Screen 2 integrates.
    const ratioValueProperty = new DerivedProperty([model.gyroscopicRatioProperty], (ratio) =>
      Number.isFinite(ratio) && ratio > 0 ? `1 : ${toFixed(1 / ratio, 0)}` : "—",
    );

    const validityWarning = new RichText(strings.validityWarningStringProperty, {
      font: PRECESSION_FONTS.NOTE,
      fill: PrecessionColors.warningColorProperty,
      lineWrap: contentWidth,
    });
    model.idealizationValidProperty.link((valid) => {
      validityWarning.visible = !valid;
    });

    const content = new VBox({
      spacing: VIEW_SPACING.STEADY_CONTROL_PANEL_SPACING,
      align: "left",
      children: [
        spinControl,
        armMassControl,
        pivotDistanceControl,
        tiltControl,
        pivotAtComCheckbox,
        separator,
        readoutHeader,
        readoutRow("τ", torqueValueProperty, PrecessionColors.torqueColorProperty),
        readoutRow("Ω_pred", predictedValueProperty, PrecessionColors.precessionColorProperty),
        readoutRow("Ω_meas", measuredValueProperty, PrecessionColors.graphTraceColorProperty),
        readoutRow("Ω : ω", ratioValueProperty, PrecessionColors.textColorProperty),
        formulaHint,
        validityWarning,
      ],
    });

    super(content, { minWidth: STEADY_PRECESSION_PANEL_WIDTH });
  }
}
