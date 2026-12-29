import type { CinematicManifest, HotspotItem } from "./types";

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function lerp(start: number, end: number, factor: number): number {
  return start + (end - start) * clamp01(factor);
}

export function progressToFrameIndex(progress: number, frameCount: number): number {
  if (frameCount <= 1) return 0;
  const p = clamp01(progress);
  return Math.min(frameCount - 1, Math.round(p * (frameCount - 1)));
}

export function formatFrameUrl(
  pattern: string,
  zeroBasedIndex: number,
  indexPad = 4,
  indexStart = 1
): string {
  const num = String(zeroBasedIndex + indexStart).padStart(indexPad, "0");
  return pattern.replace("{index}", num);
}

export function computePreloadOrder(frameCount: number): number[] {
  if (frameCount <= 0) return [];
  const seen = new Set<number>();
  const order: number[] = [];
  const add = (idx: number) => {
    if (idx >= 0 && idx < frameCount && !seen.has(idx)) {
      seen.add(idx);
      order.push(idx);
    }
  };
  add(0);
  add(frameCount - 1);
  for (const stride of [8, 4, 2, 1]) {
    for (let i = 0; i < frameCount; i += stride) {
      add(i);
    }
  }
  return order;
}

export type SequenceMode = "desktop" | "mobile" | "poster";

export function selectSequenceVariant(opts: {
  viewportWidth: number;
  prefersReducedMotion: boolean;
  lowBandwidth: boolean;
  saveData?: boolean;
}): SequenceMode {
  if (opts.prefersReducedMotion) return "poster";
  if (opts.lowBandwidth || opts.saveData) return "poster";
  if (opts.viewportWidth < 768) return "mobile";
  return "desktop";
}

export function getActivePatternAndCount(
  manifest: CinematicManifest,
  mode: SequenceMode
): { pattern: string; frameCount: number; width: number; height: number } {
  if (mode === "mobile") {
    return {
      pattern: manifest.mobilePattern,
      frameCount: manifest.mobileFrameCount,
      width: manifest.mobileWidth,
      height: manifest.mobileHeight,
    };
  }
  return {
    pattern: manifest.desktopPattern,
    frameCount: manifest.frameCount,
    width: manifest.width,
    height: manifest.height,
  };
}

export function isHotspotVisible(hotspot: HotspotItem, progress: number): boolean {
  const start = hotspot.startProgress ?? 0;
  const end = hotspot.endProgress ?? 1;
  return progress >= start && progress <= end;
}

export function calculateMonthlyFinance(input: {
  price: number;
  downPayment: number;
  aprPercent: number;
  termMonths: number;
}): {
  principal: number;
  monthlyPayment: number;
  totalPaid: number;
  totalInterest: number;
} {
  const principal = Math.max(0, input.price - input.downPayment);
  const months = Math.max(1, Math.round(input.termMonths));
  const monthlyRate = Math.max(0, input.aprPercent) / 100 / 12;

  let monthlyPayment: number;
  if (monthlyRate === 0) {
    monthlyPayment = principal / months;
  } else {
    const factor = Math.pow(1 + monthlyRate, months);
    monthlyPayment = (principal * (monthlyRate * factor)) / (factor - 1);
  }

  const totalPaid = monthlyPayment * months + input.downPayment;
  const totalInterest = Math.max(0, monthlyPayment * months - principal);

  return {
    principal: Math.round(principal),
    monthlyPayment: Math.round(monthlyPayment),
    totalPaid: Math.round(totalPaid),
    totalInterest: Math.round(totalInterest),
  };
}
