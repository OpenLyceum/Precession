/**
 * TumbleSceneNode.ts
 *
 * The tumbling block, with the two vectors that tell the story.
 *
 * **L never moves.** No torque acts, so the angular momentum is fixed in space, both
 * in size and in direction — it is drawn as a stationary arrow, and the fact that it
 * stays put while the block thrashes around it is the single most useful thing on the
 * screen. **ω does move**: it wanders around L, and during a flip it swings right
 * over. The two arrows are not parallel except when the block spins about a principal
 * axis, which is exactly why "the axis of rotation" is a slippery idea for an
 * asymmetric body.
 *
 * A short trail follows the tip of ω, so the polhode — the closed loop for a stable
 * axis, the long sweeping excursion for the unstable one — is visible as a shape
 * rather than having to be inferred from an arrow that keeps moving.
 */

import { Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import { Bounds2, toFixed, Vector2, Vector3 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { HBox, Node, Path, Rectangle, Text, VBox } from "scenerystack/scenery";
import { ArrowNode } from "scenerystack/scenery-phet";
import { type Camera3D, createCamera, project } from "../../common/view/Camera3D.js";
import { type BoxGeometry, TumblingBoxNode } from "../../common/view/TumblingBoxNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import PrecessionColors from "../../PrecessionColors.js";
import { PRECESSION_FONTS, TUMBLE_BOX_SIZE_M, TUMBLE_SPIN_RANGE, VIEW_SPACING } from "../../PrecessionConstants.js";
import type { TorqueFreeModel } from "../model/TorqueFreeModel.js";

export const TUMBLE_SCENE_WIDTH = 600;
const TUMBLE_SCENE_HEIGHT = 290;

const CAMERA: Camera3D = createCamera(new Vector2(TUMBLE_SCENE_WIDTH / 2 - 40, TUMBLE_SCENE_HEIGHT / 2 + 4), 300, 20);

const BOX_GEOMETRY: BoxGeometry = {
  size: new Vector3(TUMBLE_BOX_SIZE_M.x, TUMBLE_BOX_SIZE_M.y, TUMBLE_BOX_SIZE_M.z),
};

/** Metres of arrow drawn per rad/s, chosen so the fastest launch still fits. */
const OMEGA_SCALE_M = 0.42 / TUMBLE_SPIN_RANGE.max;

/** Samples kept in the ω-tip trail (about 3 s at 60 Hz). */
const TRAIL_SAMPLES = 190;

const ARROW = { headHeight: 11, headWidth: 10, tailWidth: 3 } as const;

/**
 * The three principal moments, in order, colored to match the faces they belong to.
 *
 * "Intermediate axis" is meaningless until you can see that there *is* an ordering,
 * and which of the block's three visibly different faces sits in the middle of it.
 * The numbers come straight from the model's inertia tensor, so they stay honest.
 */
function createInertiaCard(model: TorqueFreeModel): Node {
  const torqueFree = StringManager.getInstance().getTorqueFreeStrings();
  const rows: Node[] = [];
  const entries: [TReadOnlyProperty<string>, number, typeof PrecessionColors.textColorProperty][] = [
    [torqueFree.inertiaI1StringProperty, model.inertia.i1, PrecessionColors.wheelBodyColorProperty],
    [torqueFree.inertiaI2StringProperty, model.inertia.i2, PrecessionColors.torqueColorProperty],
    [torqueFree.inertiaI3StringProperty, model.inertia.i3, PrecessionColors.weightColorProperty],
  ];

  for (const [label, value, color] of entries) {
    rows.push(
      new HBox({
        spacing: VIEW_SPACING.CARD_ROW_SPACING,
        align: "center",
        children: [
          new Rectangle(0, 0, 10, 10, { fill: color, cornerRadius: 2 }),
          new Text(label, { font: PRECESSION_FONTS.CAPTION, fill: PrecessionColors.textColorProperty }),
          new Text(toFixed(value, 4), { font: PRECESSION_FONTS.CAPTION, fill: PrecessionColors.textColorProperty }),
        ],
      }),
    );
  }

  const heading = new Text(torqueFree.inertiaHeadingStringProperty, {
    font: PRECESSION_FONTS.CAPTION,
    fill: PrecessionColors.accentColorProperty,
  });

  const content = new VBox({
    spacing: VIEW_SPACING.COMPACT_LEGEND_SPACING,
    align: "left",
    children: [heading, ...rows],
  });
  const card = new Rectangle(0, 0, content.width + 16, content.height + 14, {
    fill: PrecessionColors.sceneInsetCardColorProperty,
    stroke: PrecessionColors.panelBorderColorProperty,
    lineWidth: 1,
    cornerRadius: 6,
  });
  content.center = card.center;

  return new Node({
    children: [card, content],
    right: TUMBLE_SCENE_WIDTH - 4,
    top: 4,
  });
}

export class TumbleSceneNode extends Node {
  private trail: Vector3[] = [];

  /**
   * @param showVectorsProperty - whether L and ω are drawn on the block
   */
  public constructor(model: TorqueFreeModel, showVectorsProperty: TReadOnlyProperty<boolean>) {
    super();
    const torqueFree = StringManager.getInstance().getTorqueFreeStrings();
    this.localBounds = new Bounds2(0, 0, TUMBLE_SCENE_WIDTH, TUMBLE_SCENE_HEIGHT);

    const origin = project(CAMERA, Vector3.ZERO);

    /** The plane ⊥ L through the center: a horizon to judge the block's tilt against. */
    const referencePlane = new Path(null, {
      stroke: PrecessionColors.angularMomentumColorProperty,
      lineWidth: 1,
      lineDash: [4, 5],
      opacity: 0.3,
    });

    const omegaTrail = new Path(null, {
      stroke: PrecessionColors.precessionColorProperty,
      lineWidth: 2,
      lineJoin: "round",
      opacity: 0.75,
    });

    const box = new TumblingBoxNode(CAMERA, BOX_GEOMETRY, this.palette());

    const momentumArrow = new ArrowNode(0, 0, 0, 0, {
      ...ARROW,
      fill: PrecessionColors.angularMomentumColorProperty,
      stroke: PrecessionColors.angularMomentumColorProperty,
    });
    const omegaArrow = new ArrowNode(0, 0, 0, 0, {
      ...ARROW,
      fill: PrecessionColors.precessionColorProperty,
      stroke: PrecessionColors.precessionColorProperty,
    });

    const momentumLabel = new Text(torqueFree.angularMomentumStringProperty, {
      font: PRECESSION_FONTS.TITLE,
      fill: PrecessionColors.angularMomentumColorProperty,
    });
    const omegaLabel = new Text(torqueFree.angularVelocityStringProperty, {
      font: PRECESSION_FONTS.TITLE,
      fill: PrecessionColors.precessionColorProperty,
    });

    this.children = [
      referencePlane,
      omegaTrail,
      box,
      new Node({
        visibleProperty: showVectorsProperty,
        children: [momentumArrow, omegaArrow, momentumLabel, omegaLabel],
      }),
      createInertiaCard(model),
    ];

    const update = (): void => {
      box.update(model.orientationProperty.value);

      const momentum = model.getWorldAngularMomentum();
      const omega = model.getWorldOmega();

      // L is drawn at a fixed length: its magnitude never changes, so a length that
      // wobbled would be a lie about the physics.
      const momentumLength = 0.42;
      const momentumDirection = momentum.magnitude > 1e-9 ? momentum.normalized() : new Vector3(0, 0, 1);
      const momentumTip = project(CAMERA, momentumDirection.timesScalar(momentumLength));
      momentumArrow.setTailAndTip(origin.x, origin.y, momentumTip.x, momentumTip.y);
      momentumLabel.centerX = momentumTip.x + 12;
      momentumLabel.centerY = momentumTip.y - 8;

      const omegaWorld = omega.timesScalar(OMEGA_SCALE_M);
      const omegaTip = project(CAMERA, omegaWorld);
      omegaArrow.setTailAndTip(origin.x, origin.y, omegaTip.x, omegaTip.y);
      omegaLabel.centerX = omegaTip.x - 12;
      omegaLabel.centerY = omegaTip.y + 10;

      // Trail of the ω tip — the polhode, traced in space.
      if (this.trail.length > 1) {
        const shape = new Shape();
        this.trail.forEach((point, index) => {
          const projected = project(CAMERA, point);
          if (index === 0) {
            shape.moveToPoint(projected);
          } else {
            shape.lineToPoint(projected);
          }
        });
        omegaTrail.shape = shape;
      } else {
        omegaTrail.shape = null;
      }

      // Disc of radius `momentumLength` in the plane ⊥ L, drawn as a polygon through
      // an orthonormal pair spanning that plane.
      const helper = Math.abs(momentumDirection.z) < 0.9 ? new Vector3(0, 0, 1) : new Vector3(1, 0, 0);
      const u = momentumDirection.cross(helper).normalized();
      const v = momentumDirection.cross(u).normalized();
      const ring = new Shape();
      const samples = 48;
      for (let i = 0; i <= samples; i++) {
        const angle = (i / samples) * 2 * Math.PI;
        const point = project(
          CAMERA,
          u
            .timesScalar(momentumLength * 0.82 * Math.cos(angle))
            .plus(v.timesScalar(momentumLength * 0.82 * Math.sin(angle))),
        );
        if (i === 0) {
          ring.moveToPoint(point);
        } else {
          ring.lineToPoint(point);
        }
      }
      referencePlane.shape = ring;
    };

    // One trail point per model step. A launch puts the clock back to zero, which is the
    // signal to start the trail again — also when it was already at zero.
    const recordAndUpdate = (): void => {
      if (model.timer.timeProperty.value === 0) {
        this.trail = [];
      }
      this.trail.push(model.getWorldOmega().timesScalar(OMEGA_SCALE_M));
      if (this.trail.length > TRAIL_SAMPLES) {
        this.trail.shift();
      }
      update();
    };
    model.stateChangedEmitter.addListener(recordAndUpdate);

    Multilink.multilink(
      [
        PrecessionColors.wheelBodyColorProperty,
        PrecessionColors.torqueColorProperty,
        PrecessionColors.weightColorProperty,
        PrecessionColors.gyroscopeColorProperty,
        PrecessionColors.wheelMarkingColorProperty,
      ],
      () => {
        box.setPalette(this.palette());
        update();
      },
    );

    recordAndUpdate();
  }

  private palette() {
    return {
      faceX: PrecessionColors.wheelBodyColorProperty.value,
      faceY: PrecessionColors.torqueColorProperty.value,
      faceZ: PrecessionColors.weightColorProperty.value,
      edge: PrecessionColors.gyroscopeColorProperty.value,
      mark: PrecessionColors.wheelMarkingColorProperty.value,
    };
  }
}
