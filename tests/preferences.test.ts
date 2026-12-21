import { ArrowNode } from "scenerystack/scenery-phet";
import { describe, expect, it } from "vitest";
import { NutationModel } from "../src/nutation-screen/model/NutationModel.js";
import { PrecessionPreferencesModel } from "../src/preferences/PrecessionPreferencesModel.js";
import precessionQueryParameters from "../src/preferences/precessionQueryParameters.js";
import { SteadyPrecessionModel } from "../src/steady-precession-screen/model/SteadyPrecessionModel.js";
import { GyroscopeSceneNode } from "../src/steady-precession-screen/view/GyroscopeSceneNode.js";
import { TorqueFreeModel } from "../src/torque-free-screen/model/TorqueFreeModel.js";
import { TumbleSceneNode } from "../src/torque-free-screen/view/TumbleSceneNode.js";

describe("query parameters", () => {
  it("default to vectors shown, a cusp release and an intermediate-axis launch", () => {
    expect(precessionQueryParameters.showVectors).toBe(true);
    expect(precessionQueryParameters.releaseMode).toBe("cusp");
    expect(precessionQueryParameters.spinAxis).toBe("intermediate");
  });

  it("seed the models' launch presets, which Reset All returns to", () => {
    const nutation = new NutationModel();
    const torqueFree = new TorqueFreeModel();
    try {
      expect(nutation.releaseModeProperty.value).toBe(precessionQueryParameters.releaseMode);
      expect(torqueFree.spinAxisProperty.value).toBe(precessionQueryParameters.spinAxis);
      nutation.releaseModeProperty.value = "loop";
      torqueFree.spinAxisProperty.value = "minInertia";
      nutation.reset();
      torqueFree.reset();
      expect(nutation.releaseModeProperty.value).toBe(precessionQueryParameters.releaseMode);
      expect(torqueFree.spinAxisProperty.value).toBe(precessionQueryParameters.spinAxis);
    } finally {
      nutation.dispose();
      torqueFree.dispose();
    }
  });
});

describe("showVectors preference", () => {
  it("hides and shows the vector arrows on both 3-D scenes live", () => {
    const preferences = new PrecessionPreferencesModel();
    const steady = new SteadyPrecessionModel();
    const torqueFree = new TorqueFreeModel();
    const gyroscope = new GyroscopeSceneNode(steady, preferences.showVectorsProperty);
    const tumble = new TumbleSceneNode(torqueFree, preferences.showVectorsProperty);
    const vectorLayer = (scene: GyroscopeSceneNode | TumbleSceneNode) =>
      scene.children.find((child) => child.children.length > 0 && child.children[0] instanceof ArrowNode);
    try {
      expect(vectorLayer(gyroscope)?.children).toHaveLength(8);
      expect(vectorLayer(tumble)?.children).toHaveLength(4);
      expect(vectorLayer(gyroscope)?.visible).toBe(true);
      preferences.showVectorsProperty.value = false;
      expect(vectorLayer(gyroscope)?.visible).toBe(false);
      expect(vectorLayer(tumble)?.visible).toBe(false);
      preferences.reset();
      expect(vectorLayer(tumble)?.visible).toBe(true);
    } finally {
      gyroscope.dispose();
      tumble.dispose();
      steady.dispose();
      torqueFree.dispose();
    }
  });
});
