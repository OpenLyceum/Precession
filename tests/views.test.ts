/**
 * views.test.ts
 *
 * View-level checks that need no layout engine: which way the overhead inset turns, and
 * that the Nutation and Torque-Free pictures follow the model when it changes while paused.
 */

import { BooleanProperty } from "scenerystack/axon";
import { Vector2, Vector3 } from "scenerystack/dot";
import { Node, Path } from "scenerystack/scenery";
import { describe, expect, it } from "vitest";
import { createCamera, projectDirection } from "../src/common/view/Camera3D.js";
import { NutationModel } from "../src/nutation-screen/model/NutationModel.js";
import { NutationAngleGraphNode } from "../src/nutation-screen/view/NutationAngleGraphNode.js";
import { NutationControlPanel } from "../src/nutation-screen/view/NutationControlPanel.js";
import { TipPathViewNode } from "../src/nutation-screen/view/TipPathViewNode.js";
import { TopSceneNode } from "../src/nutation-screen/view/TopSceneNode.js";
import { fromAbovePoint } from "../src/steady-precession-screen/view/GyroscopeSceneNode.js";
import { TorqueFreeModel } from "../src/torque-free-screen/model/TorqueFreeModel.js";
import { OmegaGraphNode } from "../src/torque-free-screen/view/OmegaGraphNode.js";
import { TumbleSceneNode } from "../src/torque-free-screen/view/TumbleSceneNode.js";

/** The geometry of every Path under a node, in order: what is drawn, minus the paint. */
function drawnShapes(node: Node): string[] {
  const own = node instanceof Path ? [node.visible ? (node.shape?.getSVGPath() ?? "") : "hidden"] : [];
  return [...own, ...node.children.flatMap(drawnShapes)];
}

describe("from-above inset", () => {
  it("puts φ = 90° at the back, as the 3-D scene does", () => {
    const center = new Vector2(50, 50);
    const quarterTurn = fromAbovePoint(center, 10, Math.PI / 2);
    expect(quarterTurn.x).toBeCloseTo(50, 9);
    expect(quarterTurn.y).toBeCloseTo(40, 9);

    const inScene = projectDirection(createCamera(Vector2.ZERO, 100, 24), new Vector3(0, 1, 0));
    expect(Math.sign(inScene.y)).toBe(Math.sign(quarterTurn.y - center.y));
  });
});

describe("nutation control panel", () => {
  it("does not grow by more than a line or two when the below-critical warning shows", () => {
    const model = new NutationModel();
    const panel = new NutationControlPanel(model, new Node());
    const normalHeight = panel.height;
    model.spinRateProperty.value = 2;
    expect(model.aboveCriticalSpinProperty.value).toBe(false);
    expect(panel.height - normalHeight).toBeLessThan(30);
    // Reset All starts 547 px down the 618 px layout; the panel's top is at the 20 px margin.
    expect(panel.height).toBeLessThan(520);
  });
});

describe("release while paused", () => {
  it.each([
    ["TopSceneNode", (model: NutationModel) => new TopSceneNode(model)],
    ["TipPathViewNode", (model: NutationModel) => new TipPathViewNode(model)],
    ["NutationAngleGraphNode", (model: NutationModel) => new NutationAngleGraphNode(model)],
  ])("%s redraws from the released state", (_name, create) => {
    const model = new NutationModel();
    const view = create(model);
    for (let i = 0; i < 300; i++) {
      model.step(1 / 60);
    }
    model.timer.isPlayingProperty.value = false;
    const beforeRelease = drawnShapes(view);

    model.release();
    expect(drawnShapes(view)).not.toEqual(beforeRelease);
    expect(drawnShapes(view)).toEqual(drawnShapes(create(model)));

    // A different spin moves the turning points but leaves θ and φ where they were.
    model.spinRateProperty.value = 2;
    expect(drawnShapes(view)).toEqual(drawnShapes(create(model)));
  });

  it.each([
    ["TumbleSceneNode", (model: TorqueFreeModel) => new TumbleSceneNode(model, new BooleanProperty(true))],
    ["OmegaGraphNode", (model: TorqueFreeModel) => new OmegaGraphNode(model)],
  ])("%s redraws from the launched state", (_name, create) => {
    const model = new TorqueFreeModel();
    const view = create(model);
    for (let i = 0; i < 300; i++) {
      model.step(1 / 60);
    }
    model.timer.isPlayingProperty.value = false;

    // Repeated launches at t = 0 must not build up a trail either.
    for (const rate of [4, 8, 10]) {
      model.spinRateProperty.value = rate;
    }
    expect(drawnShapes(view)).toEqual(drawnShapes(create(model)));
  });
});
