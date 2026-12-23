/**
 * NutationControlPanel.ts
 *
 * Launch controls for the heavy top — spin, release tilt, release mode, friction —
 * plus readouts of the nutation band, the two frequencies, and the critical spin.
 * Every slider here is an initial condition, so moving one re-releases the top.
 */

import { DerivedProperty, type NumberProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { Dimension2, Range, roundSymmetric, toFixed } from "scenerystack/dot";
import { type Color, GridBox, HBox, Line, type Node, RichText, Text, VBox } from "scenerystack/scenery";
import { NumberControl } from "scenerystack/scenery-phet";
import { Checkbox, ComboBox, RectangularPushButton } from "scenerystack/sun";
import {
  FLAT_RECTANGULAR_BUTTON_OPTIONS,
  LIGHT_SURFACE_TEXT_FILL,
  PRECESSION_COMBO_BOX_OPTIONS,
} from "../../common/PrecessionButtonOptions.js";
import { PrecessionPanel } from "../../common/PrecessionPanel.js";
import type { ReleaseMode } from "../../common/rigid-body/HeavySymmetricTopPhysics.js";
import { createUnitProxy } from "../../common/view/UnitProxyProperty.js";
import { StringManager } from "../../i18n/StringManager.js";
import PrecessionColors from "../../PrecessionColors.js";
import {
  CONTROL_DIMENSIONS,
  NUTATION_PANEL_WIDTH,
  NUTATION_SPIN_RANGE,
  NUTATION_TILT_RANGE,
  PRECESSION_FONTS,
  VIEW_SPACING,
} from "../../PrecessionConstants.js";
import type { NutationModel } from "../model/NutationModel.js";

const SLIDER_WIDTH = NUTATION_PANEL_WIDTH - CONTROL_DIMENSIONS.SLIDER_WIDTH_OFFSET;

const HZ_PER_RAD_S = 1 / (2 * Math.PI);
const DEGREES_PER_RADIAN = 180 / Math.PI;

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
  label: string | TReadOnlyProperty<string>,
  valueProperty: TReadOnlyProperty<string>,
  colorProperty: TReadOnlyProperty<Color>,
): Node {
  return new HBox({
    spacing: VIEW_SPACING.READOUT_ROW_SPACING,
    children: [
      new Text(label, { font: PRECESSION_FONTS.READOUT_LABEL, fill: PrecessionColors.textColorProperty }),
      new Text(valueProperty, { font: PRECESSION_FONTS.READOUT, fill: colorProperty }),
    ],
  });
}

export class NutationControlPanel extends PrecessionPanel {
  public constructor(model: NutationModel, listParent: Node) {
    const strings = StringManager.getInstance().getNutationStrings();
    const a11y = StringManager.getInstance().getNutationA11yStrings();

    const spinHzRange = new Range(NUTATION_SPIN_RANGE.min * HZ_PER_RAD_S, NUTATION_SPIN_RANGE.max * HZ_PER_RAD_S);
    const spinControl = createNumberControl(
      strings.spinRateStringProperty,
      createUnitProxy(model.spinRateProperty, HZ_PER_RAD_S, spinHzRange, "Hz"),
      spinHzRange,
      0.05,
      2,
      a11y.controls.spinRateStringProperty,
      a11y.controls.spinRateHelpTextStringProperty,
    );

    const tiltDegreeRange = new Range(
      roundSymmetric(NUTATION_TILT_RANGE.min * DEGREES_PER_RADIAN),
      roundSymmetric(NUTATION_TILT_RANGE.max * DEGREES_PER_RADIAN),
    );
    const tiltControl = createNumberControl(
      strings.initialTiltStringProperty,
      createUnitProxy(model.initialTiltProperty, DEGREES_PER_RADIAN, tiltDegreeRange, "°"),
      tiltDegreeRange,
      1,
      0,
      a11y.controls.initialTiltStringProperty,
      a11y.controls.initialTiltHelpTextStringProperty,
    );

    const releaseLabel = new Text(strings.releaseModeStringProperty, {
      font: PRECESSION_FONTS.TITLE,
      fill: PrecessionColors.textColorProperty,
    });

    const releaseItems: Array<{
      value: ReleaseMode;
      createNode: () => Node;
      accessibleName: TReadOnlyProperty<string>;
    }> = [
      {
        value: "cusp",
        createNode: () =>
          new Text(strings.releaseCuspStringProperty, {
            font: PRECESSION_FONTS.READOUT,
            fill: LIGHT_SURFACE_TEXT_FILL,
          }),
        accessibleName: strings.releaseCuspStringProperty,
      },
      {
        value: "loop",
        createNode: () =>
          new Text(strings.releaseLoopStringProperty, {
            font: PRECESSION_FONTS.READOUT,
            fill: LIGHT_SURFACE_TEXT_FILL,
          }),
        accessibleName: strings.releaseLoopStringProperty,
      },
      {
        value: "smooth",
        createNode: () =>
          new Text(strings.releaseSmoothStringProperty, {
            font: PRECESSION_FONTS.READOUT,
            fill: LIGHT_SURFACE_TEXT_FILL,
          }),
        accessibleName: strings.releaseSmoothStringProperty,
      },
      {
        value: "steady",
        createNode: () =>
          new Text(strings.releaseSteadyStringProperty, {
            font: PRECESSION_FONTS.READOUT,
            fill: LIGHT_SURFACE_TEXT_FILL,
          }),
        accessibleName: strings.releaseSteadyStringProperty,
      },
    ];

    const releaseComboBox = new ComboBox<ReleaseMode>(model.releaseModeProperty, releaseItems, listParent, {
      ...PRECESSION_COMBO_BOX_OPTIONS,
      accessibleName: a11y.controls.releaseModeStringProperty,
      accessibleHelpText: a11y.controls.releaseModeHelpTextStringProperty,
      listPosition: "below",
    });

    const frictionCheckbox = new Checkbox(
      model.frictionEnabledProperty,
      new Text(strings.frictionStringProperty, {
        font: PRECESSION_FONTS.READOUT,
        fill: PrecessionColors.textColorProperty,
        maxWidth: NUTATION_PANEL_WIDTH - CONTROL_DIMENSIONS.CHECKBOX_LABEL_WIDTH_OFFSET,
      }),
      {
        checkboxColor: PrecessionColors.textColorProperty,
        checkboxColorBackground: PrecessionColors.panelBackgroundColorProperty,
        accessibleName: a11y.controls.frictionStringProperty,
        accessibleHelpText: a11y.controls.frictionHelpTextStringProperty,
        accessibleContextResponseChecked: a11y.responses.frictionEnabledStringProperty,
        accessibleContextResponseUnchecked: a11y.responses.frictionDisabledStringProperty,
        boxWidth: CONTROL_DIMENSIONS.CHECKBOX_BOX_WIDTH,
      },
    );

    const releaseButton = new RectangularPushButton({
      ...FLAT_RECTANGULAR_BUTTON_OPTIONS,
      content: new Text(strings.releaseAgainStringProperty, {
        font: PRECESSION_FONTS.READOUT,
        fill: LIGHT_SURFACE_TEXT_FILL,
      }),
      baseColor: PrecessionColors.controlSurfaceColorProperty,
      accessibleName: a11y.controls.releaseAgainStringProperty,
      accessibleHelpText: a11y.controls.releaseAgainHelpTextStringProperty,
      accessibleContextResponse: a11y.responses.releasedStringProperty,
      listener: () => model.release(),
    });

    const bandValueProperty = new DerivedProperty([model.nutationBandProperty], (band) => {
      const min = toFixed((band.thetaMin * 180) / Math.PI, 1);
      const max = toFixed((band.thetaMax * 180) / Math.PI, 1);
      return `${min}° – ${max}°`;
    });
    const nutationValueProperty = new DerivedProperty([model.nutationFrequencyProperty], (rate) =>
      rate > 0 ? `${toFixed(rate * HZ_PER_RAD_S, 2)} Hz` : "—",
    );
    const precessionValueProperty = new DerivedProperty(
      [model.meanPrecessionRateProperty],
      (rate) => `${toFixed(rate * HZ_PER_RAD_S, 3)} Hz`,
    );
    const criticalValueProperty = new DerivedProperty(
      [model.criticalSpinProperty],
      (rate) => `${toFixed(rate * HZ_PER_RAD_S, 2)} Hz`,
    );
    const criticalColorProperty = new DerivedProperty(
      [
        model.aboveCriticalSpinProperty,
        PrecessionColors.precessionColorProperty,
        PrecessionColors.warningColorProperty,
      ],
      (above, okColor, warningColor) => (above ? okColor : warningColor),
    );

    // A sleeping top is the one classic regime the tilt slider can now actually reach:
    // wind θ₀ down to its minimum and a top above the critical spin holds itself
    // upright, while one below it flops straight over to the mechanical stop.
    const sleepValueProperty = new DerivedProperty(
      [model.sleepingStableProperty, strings.sleepsStringProperty, strings.topplesStringProperty],
      (sleeps, sleepsText, topplesText) => (sleeps ? sleepsText : topplesText),
    );
    const sleepColorProperty = new DerivedProperty(
      [model.sleepingStableProperty, PrecessionColors.precessionColorProperty, PrecessionColors.warningColorProperty],
      (sleeps, okColor, warningColor) => (sleeps ? okColor : warningColor),
    );

    // The two constants of the motion. With friction off they hold to many decimal
    // places for as long as the sim runs, which is the most convincing evidence a
    // student can get that the integrator is solving the real Lagrangian; switch
    // friction on and watching them bleed away is the point of that checkbox.
    const energyValueProperty = new DerivedProperty([model.energyProperty], (energy) => `${toFixed(energy, 3)} J`);
    const momentumValueProperty = new DerivedProperty(
      [model.verticalMomentumProperty],
      (momentum) => `${toFixed(momentum, 3)} kg·m²/s`,
    );

    const contentWidth = NUTATION_PANEL_WIDTH - CONTROL_DIMENSIONS.PANEL_CONTENT_WIDTH_OFFSET;
    const separator = new Line(0, 0, contentWidth, 0, {
      stroke: PrecessionColors.panelBorderColorProperty,
      lineWidth: 1,
    });

    const readoutHeader = new Text(strings.readoutsTitleStringProperty, {
      font: PRECESSION_FONTS.SECTION,
      fill: PrecessionColors.accentColorProperty,
    });

    const criticalWarning = new RichText(strings.belowCriticalStringProperty, {
      font: PRECESSION_FONTS.NOTE,
      fill: PrecessionColors.warningColorProperty,
      lineWrap: contentWidth,
      visibleProperty: DerivedProperty.not(model.aboveCriticalSpinProperty),
    });

    const sleepNote = new RichText(strings.sleepNoteStringProperty, {
      font: PRECESSION_FONTS.CAPTION,
      fill: PrecessionColors.textColorProperty,
      lineWrap: contentWidth,
      opacity: 0.7,
    });

    // Once the axle has hit its stop E is visibly lower, so say why in the same place.
    const conservedTextProperty = new DerivedProperty(
      [model.hasHitStopProperty, strings.conservedNoteStringProperty, strings.stopContactNoteStringProperty],
      (hasHitStop, conservedText, stopText) => (hasHitStop ? stopText : conservedText),
    );
    const conservedNote = new RichText(conservedTextProperty, {
      font: PRECESSION_FONTS.CAPTION,
      fill: PrecessionColors.textColorProperty,
      lineWrap: contentWidth,
      opacity: 0.7,
    });

    // RichText, not Text: a long sentence given only a maxWidth is scaled down to fit
    // on one line, which at this size is unreadable. lineWrap wraps it instead.
    const insight = new RichText(strings.insightStringProperty, {
      font: PRECESSION_FONTS.NOTE,
      fill: PrecessionColors.textColorProperty,
      lineWrap: contentWidth,
      opacity: 0.85,
      // The warning takes this note's place, so the panel does not grow when it appears.
      visibleProperty: model.aboveCriticalSpinProperty,
    });

    // Two columns, which keeps the panel clear of the Reset All button below it.
    const readouts = new GridBox({
      xSpacing: VIEW_SPACING.READOUT_COLUMN_SPACING,
      ySpacing: VIEW_SPACING.CONTROL_PANEL_SPACING,
      xAlign: "left",
      columns: [
        [
          readoutRow("θ range", bandValueProperty, PrecessionColors.nutationBandColorProperty),
          readoutRow("f_nut", nutationValueProperty, PrecessionColors.tipTraceColorProperty),
          readoutRow("Ω_mean", precessionValueProperty, PrecessionColors.precessionColorProperty),
        ],
        [
          readoutRow("E", energyValueProperty, PrecessionColors.textColorProperty),
          readoutRow("ω₃ min (θ₀)", criticalValueProperty, criticalColorProperty),
          readoutRow("p_φ", momentumValueProperty, PrecessionColors.textColorProperty),
        ],
      ],
    });

    const content = new VBox({
      spacing: VIEW_SPACING.CONTROL_PANEL_SPACING,
      align: "left",
      children: [
        spinControl,
        tiltControl,
        new VBox({
          spacing: VIEW_SPACING.CONTROL_GROUP_SPACING,
          align: "left",
          children: [releaseLabel, releaseComboBox],
        }),
        frictionCheckbox,
        releaseButton,
        separator,
        readoutHeader,
        readouts,
        readoutRow(strings.sleepLabelStringProperty, sleepValueProperty, sleepColorProperty),
        sleepNote,
        conservedNote,
        criticalWarning,
        insight,
      ],
    });

    super(content, { minWidth: NUTATION_PANEL_WIDTH });
  }
}
