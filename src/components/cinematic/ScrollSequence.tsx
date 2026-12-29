"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { CinematicManifest } from "./types";
import {
  clamp01,
  computePreloadOrder,
  formatFrameUrl,
  getActivePatternAndCount,
  lerp,
  progressToFrameIndex,
  selectSequenceVariant,
  type SequenceMode,
} from "./sequenceMath";

interface ScrollSequenceProps {
  manifest: CinematicManifest;
  scrollHeightVh?: number;
  smoothing?: number;
  lowBandwidth?: boolean;
  accent?: string;
  ariaLabel?: string;
  onProgress?: (progress: number, frameIndex: number, totalFrames: number) => void;
  children?: (state: {
    progress: number;
    frameIndex: number;
    totalFrames: number;
    mode: SequenceMode;
    loadedRatio: number;
  }) => ReactNode;
}

export function ScrollSequence({
  manifest,
  scrollHeightVh = 300,
  smoothing = 0.14,
  lowBandwidth = false,
  accent = "#38bdf8",
  ariaLabel = "Cinematic scroll sequence",
  onProgress,
  children,
}: ScrollSequenceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>([]);
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const lastDrawnFrameRef = useRef(-1);

  const [mode, setMode] = useState<SequenceMode>("desktop");
  const [loadedCount, setLoadedCount] = useState(0);
  const [uiState, setUiState] = useState({ progress: 0, frameIndex: 0, totalFrames: manifest.frameCount });

  useEffect(() => {
    const updateMode = () => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const conn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection;
      const next = selectSequenceVariant({
        viewportWidth: window.innerWidth,
        prefersReducedMotion: reduced,
        lowBandwidth,
        saveData: Boolean(conn?.saveData),
      });
      setMode(next);
    };
    updateMode();
    window.addEventListener("resize", updateMode);
    return () => window.removeEventListener("resize", updateMode);
  }, [lowBandwidth]);

  useEffect(() => {
    if (mode === "poster") {
      setLoadedCount(1);
      return;
    }

    const { pattern, frameCount } = getActivePatternAndCount(manifest, mode);
    const images: (HTMLImageElement | null)[] = new Array(frameCount).fill(null);
    framesRef.current = images;
    lastDrawnFrameRef.current = -1;
    setLoadedCount(0);

    let cancelled = false;
    const order = computePreloadOrder(frameCount);
    let cursor = 0;
    let loaded = 0;
    const concurrency = mode === "mobile" ? 4 : 6;

    const loadNext = () => {
      if (cancelled || cursor >= order.length) return;
      const idx = order[cursor++];
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        images[idx] = img;
        loaded++;
        setLoadedCount(loaded);
        loadNext();
      };
      img.onerror = () => {
        if (cancelled) return;
        loadNext();
      };
      img.src = formatFrameUrl(pattern, idx, manifest.indexPad, manifest.indexStart);
    };

    for (let i = 0; i < Math.min(concurrency, order.length); i++) {
      loadNext();
    }

    return () => {
      cancelled = true;
    };
  }, [manifest, mode]);

  useEffect(() => {
    if (mode === "poster") return;
    const { frameCount } = getActivePatternAndCount(manifest, mode);

    const updateTarget = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      targetProgressRef.current = clamp01(-rect.top / scrollable);
    };

    const drawFrame = (idx: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      let img = framesRef.current[idx];
      if (!img) {
        for (let d = 1; d < frameCount; d++) {
          if (idx - d >= 0 && framesRef.current[idx - d]) {
            img = framesRef.current[idx - d];
            break;
          }
          if (idx + d < frameCount && framesRef.current[idx + d]) {
            img = framesRef.current[idx + d];
            break;
          }
        }
      }
      if (!img) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cw = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      const ch = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }

      const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
      const canvasAspect = cw / Math.max(1, ch);
      let dw = cw;
      let dh = ch;
      let dx = 0;
      let dy = 0;
      if (canvasAspect > imgAspect) {
        dh = cw / imgAspect;
        dy = (ch - dh) / 2;
      } else {
        dw = ch * imgAspect;
        dx = (cw - dw) / 2;
      }

      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(img, dx, dy, dw, dh);
    };

    let rafId = 0;
    let tickCount = 0;
    const tick = () => {
      updateTarget();
      smoothProgressRef.current = lerp(smoothProgressRef.current, targetProgressRef.current, smoothing);
      const frameIdx = progressToFrameIndex(smoothProgressRef.current, frameCount);

      if (frameIdx !== lastDrawnFrameRef.current || tickCount % 15 === 0) {
        drawFrame(frameIdx);
        lastDrawnFrameRef.current = frameIdx;
      }

      if (tickCount % 3 === 0) {
        const p = smoothProgressRef.current;
        setUiState((prev) =>
          Math.abs(prev.progress - p) > 0.002 || prev.frameIndex !== frameIdx
            ? { progress: p, frameIndex: frameIdx, totalFrames: frameCount }
            : prev
        );
        onProgress?.(p, frameIdx, frameCount);
      }

      tickCount++;
      rafId = requestAnimationFrame(tick);
    };

    const onResize = () => {
      lastDrawnFrameRef.current = -1;
    };

    updateTarget();
    rafId = requestAnimationFrame(tick);
    window.addEventListener("scroll", updateTarget, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateTarget);
      window.removeEventListener("resize", onResize);
    };
  }, [manifest, mode, smoothing, onProgress]);

  const activeTotal = mode === "mobile" ? manifest.mobileFrameCount : manifest.frameCount;
  const loadedRatio = mode === "poster" ? 1 : clamp01(loadedCount / Math.max(1, activeTotal));

  return (
    <section
      ref={containerRef}
      aria-label={ariaLabel}
      style={{ height: mode === "poster" ? "100vh" : scrollHeightVh + "vh" }}
      className="relative w-full bg-[#05070c]"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <picture className="pointer-events-none absolute inset-0 h-full w-full">
          {manifest.posterAvif && <source srcSet={manifest.posterAvif} type="image/avif" />}
          <img
            src={manifest.poster}
            alt={ariaLabel}
            className="h-full w-full object-cover"
            loading="eager"
          />
        </picture>

        {mode !== "poster" && (
          <canvas
            ref={canvasRef}
            className="absolute inset-0 h-full w-full object-cover"
            aria-hidden="true"
          />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070c] via-black/25 to-black/55" />

        <div className="pointer-events-none absolute bottom-4 left-4 z-30 flex items-center gap-3 rounded-full border border-white/15 bg-black/65 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/75 backdrop-blur-md">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: accent, boxShadow: "0 0 10px " + accent }}
          />
          <span>
            {mode === "poster"
              ? "Static Poster Mode"
              : "Frame " + String(uiState.frameIndex + 1).padStart(2, "0") + "/" + uiState.totalFrames}
          </span>
          {loadedRatio < 1 && mode !== "poster" && (
            <span className="text-white/45">{"· " + Math.round(loadedRatio * 100) + "% cached"}</span>
          )}
        </div>

        {children?.({
          progress: uiState.progress,
          frameIndex: uiState.frameIndex,
          totalFrames: activeTotal,
          mode,
          loadedRatio,
        })}
      </div>
    </section>
  );
}
