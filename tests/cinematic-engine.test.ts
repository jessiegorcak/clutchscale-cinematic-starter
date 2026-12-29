import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  calculateMonthlyFinance,
  clamp01,
  computePreloadOrder,
  formatFrameUrl,
  getActivePatternAndCount,
  isHotspotVisible,
  lerp,
  progressToFrameIndex,
  selectSequenceVariant,
} from "../src/components/cinematic/sequenceMath";
import type { CinematicManifest } from "../src/components/cinematic/types";

describe("Cinematic Engine · sequenceMath", () => {
  test("clamp01 bounds values and guards NaN/Infinity", () => {
    expect(clamp01(-0.5)).toBe(0);
    expect(clamp01(0.42)).toBe(0.42);
    expect(clamp01(2.5)).toBe(1);
    expect(clamp01(Number.NaN)).toBe(0);
  });

  test("lerp interpolates smoothly", () => {
    expect(lerp(0, 10, 0.5)).toBe(5);
    expect(lerp(10, 20, 0.25)).toBe(12.5);
  });

  test("progressToFrameIndex maps [0, 1] to [0, frameCount - 1]", () => {
    expect(progressToFrameIndex(0, 60)).toBe(0);
    expect(progressToFrameIndex(0.5, 60)).toBe(30);
    expect(progressToFrameIndex(1, 60)).toBe(59);
    expect(progressToFrameIndex(1.5, 60)).toBe(59);
    expect(progressToFrameIndex(0.5, 1)).toBe(0);
  });

  test("formatFrameUrl pads 1-based indices cleanly", () => {
    expect(formatFrameUrl("/cinematic/automotive/desktop/frame-{index}.webp", 0)).toBe(
      "/cinematic/automotive/desktop/frame-0001.webp"
    );
    expect(formatFrameUrl("/cinematic/automotive/desktop/frame-{index}.webp", 59)).toBe(
      "/cinematic/automotive/desktop/frame-0060.webp"
    );
  });

  test("computePreloadOrder prioritizes frame 0, last frame, and strided keyframes without duplicates", () => {
    const order = computePreloadOrder(60);
    expect(order.length).toBe(60);
    expect(new Set(order).size).toBe(60);
    expect(order[0]).toBe(0);
    expect(order[1]).toBe(59);
    expect(order.slice(0, 10)).toContain(8);
    expect(order.slice(0, 10)).toContain(16);
  });

  test("selectSequenceVariant respects reduced-motion, low-bandwidth, saveData, and mobile breakpoints", () => {
    expect(selectSequenceVariant({ viewportWidth: 1440, prefersReducedMotion: true, lowBandwidth: false })).toBe("poster");
    expect(selectSequenceVariant({ viewportWidth: 1440, prefersReducedMotion: false, lowBandwidth: true })).toBe("poster");
    expect(selectSequenceVariant({ viewportWidth: 1440, prefersReducedMotion: false, lowBandwidth: false, saveData: true })).toBe("poster");
    expect(selectSequenceVariant({ viewportWidth: 390, prefersReducedMotion: false, lowBandwidth: false })).toBe("mobile");
    expect(selectSequenceVariant({ viewportWidth: 1440, prefersReducedMotion: false, lowBandwidth: false })).toBe("desktop");
  });

  test("isHotspotVisible filters by resting-frame progress window", () => {
    const spot = {
      id: "s1",
      number: 1,
      label: "Penthouse",
      x: 50,
      y: 50,
      startProgress: 0.7,
      endProgress: 1.0,
      description: "Top floor",
    };
    expect(isHotspotVisible(spot, 0.2)).toBe(false);
    expect(isHotspotVisible(spot, 0.75)).toBe(true);
    expect(isHotspotVisible(spot, 1.0)).toBe(true);
  });

  test("calculateMonthlyFinance computes accurate amortized and zero-APR payments", () => {
    const zeroApr = calculateMonthlyFinance({ price: 120000, downPayment: 20000, aprPercent: 0, termMonths: 50 });
    expect(zeroApr.principal).toBe(100000);
    expect(zeroApr.monthlyPayment).toBe(2000);
    expect(zeroApr.totalInterest).toBe(0);

    const std = calculateMonthlyFinance({ price: 300000, downPayment: 60000, aprPercent: 6, termMonths: 60 });
    expect(std.principal).toBe(240000);
    expect(std.monthlyPayment).toBeGreaterThan(4600);
    expect(std.monthlyPayment).toBeLessThan(4700);
    expect(std.totalInterest).toBeGreaterThan(35000);
  });
});

describe("Cinematic Asset Pipeline · Generated Manifests & Frames", () => {
  const slugs = ["automotive", "real-estate", "detailing", "tower", "restaurant", "spa", "product"];

  for (const slug of slugs) {
    test("manifest and frame assets exist for " + slug, () => {
      const manifestPath = join(process.cwd(), "public", "cinematic", slug, "manifest.json");
      expect(existsSync(manifestPath)).toBe(true);
      const manifest = JSON.parse(readFileSync(manifestPath, "utf8")) as CinematicManifest;
      expect(manifest.frameCount).toBeGreaterThanOrEqual(40);
      expect(manifest.mobileFrameCount).toBeGreaterThanOrEqual(20);
      expect(manifest.mobileFrameCount).toBeLessThan(manifest.frameCount);

      const desktop = getActivePatternAndCount(manifest, "desktop");
      const firstFrame = join(process.cwd(), "public", formatFrameUrl(desktop.pattern, 0));
      const mobile = getActivePatternAndCount(manifest, "mobile");
      const firstMobileFrame = join(process.cwd(), "public", formatFrameUrl(mobile.pattern, 0));
      expect(existsSync(firstFrame)).toBe(true);
      expect(existsSync(firstMobileFrame)).toBe(true);
      expect(existsSync(join(process.cwd(), "public", manifest.poster))).toBe(true);
    });
  }
});
