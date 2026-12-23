/**
 * BambooChartUtils.test.ts
 */

import { describe, expect, it } from "vitest";
import { calculateTickSpacing, visibleYRange } from "../src/common/view/BambooChartUtils.js";

describe("calculateTickSpacing", () => {
  it("returns a positive spacing for typical ranges", () => {
    expect(calculateTickSpacing(10)).toBeGreaterThan(0);
    expect(calculateTickSpacing(4)).toBeGreaterThan(0);
  });

  it("handles invalid input", () => {
    expect(calculateTickSpacing(0)).toBe(1);
    expect(calculateTickSpacing(Number.NaN)).toBe(1);
  });
});

describe("visibleYRange", () => {
  it("follows a steadily growing quantity without flattening its slope", () => {
    const slope = 2.4;
    const run = (duration: number) =>
      Array.from({ length: duration * 30 + 1 }, (_, i) => ({ x: i / 30, y: (slope * i) / 30 }));
    const early = visibleYRange(run(10), 0, 1);
    const late = visibleYRange(run(300), 290, 1);
    expect(late.getLength()).toBeCloseTo(early.getLength(), 6);
    expect(late.min).toBeGreaterThan(slope * 280);
    expect(late.max).toBeGreaterThan(slope * 300);
  });

  it("keeps a minimum span for a flat trace and for no samples", () => {
    const flat = visibleYRange([{ x: 5, y: 100 }], 0, 1);
    expect(flat.getLength()).toBeGreaterThanOrEqual(1);
    expect(flat.contains(100)).toBe(true);
    expect(visibleYRange([], 0, 1).getLength()).toBeGreaterThanOrEqual(1);
  });
});
