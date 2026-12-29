"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";

export interface MontageCut {
  id: string;
  label: string;
  caption?: string;
  videoSrc?: string;
  posterSrc: string;
  durationMs?: number;
}

export interface HeroVideoMontageProps {
  cuts: MontageCut[];
  mode?: "time" | "scroll";
  eyebrow?: string;
  headline: string;
  subheadline?: string;
  primaryCtaLabel?: string;
  onPrimaryCta?: () => void;
  secondaryCtaLabel?: string;
  onSecondaryCta?: () => void;
  className?: string;
}

/**
 * Full-bleed hero video montage supporting time-sequenced or scroll-sequenced cuts,
 * preloaded poster fallbacks, keyboard/reduced-motion safety, and editorial overlays.
 */
export function HeroVideoMontage({
  cuts,
  mode = "time",
  eyebrow,
  headline,
  subheadline,
  primaryCtaLabel,
  onPrimaryCta,
  secondaryCtaLabel,
  onSecondaryCta,
  className = "",
}: HeroVideoMontageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  // Preload all poster images so cut transitions are instantaneous
  useEffect(() => {
    if (typeof window === "undefined") return;
    cuts.forEach((c) => {
      const img = new window.Image();
      img.src = c.posterSrc;
    });
  }, [cuts]);

  // Time-sequenced progression
  useEffect(() => {
    if (mode !== "time" || !playing || reducedMotion || cuts.length <= 1) return;
    const duration = cuts[activeIndex]?.durationMs || 5500;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const pct = Math.min(1, (now - start) / duration);
      setProgress(pct);
      if (pct >= 1) {
        setActiveIndex((prev) => (prev + 1) % cuts.length);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [activeIndex, cuts, mode, playing, reducedMotion]);

  // Scroll-sequenced progression
  useEffect(() => {
    if (mode !== "scroll" || cuts.length <= 1) return;
    const onScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = Math.min(1, Math.max(0, -rect.top / scrollable));
      const idx = Math.min(cuts.length - 1, Math.floor(raw * cuts.length));
      setActiveIndex(idx);
      setProgress((raw * cuts.length) % 1);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [cuts.length, mode]);

  const activeCut = cuts[activeIndex] || cuts[0];

  return (
    <section
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-[#050609] ${mode === "scroll" ? "min-h-[180vh]" : "h-[92vh] min-h-[640px]"} ${className}`}
    >
      <div className={`${mode === "scroll" ? "sticky top-0 h-screen" : "absolute inset-0"} w-full overflow-hidden`}>
        {cuts.map((cut, idx) => {
          const isActive = idx === activeIndex;
          return (
            <div
              key={cut.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${isActive ? "opacity-100" : "pointer-events-none opacity-0"}`}
            >
              {cut.videoSrc && !reducedMotion ? (
                <video
                  src={cut.videoSrc}
                  poster={cut.posterSrc}
                  autoPlay
                  loop
                  muted={muted}
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                />
              ) : (
                <img
                  src={cut.posterSrc}
                  alt={cut.label}
                  className={`h-full w-full object-cover transition-transform duration-[6000ms] ease-out ${
                    isActive && playing && !reducedMotion ? "scale-105" : "scale-100"
                  }`}
                />
              )}
            </div>
          );
        })}

        {/* Editorial contrast gradients */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050609] via-[#050609]/35 to-[#050609]/55" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050609]/70 via-transparent to-transparent" />

        {/* Foreground editorial content */}
        <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-14 pt-28 md:px-10 md:pb-20">
          <div className="max-w-3xl">
            {eyebrow && (
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.34em] text-amber-300/90">
                {eyebrow}
              </p>
            )}
            <h1 className="font-serif text-4xl font-light tracking-[-0.02em] text-white sm:text-6xl md:text-7xl md:leading-[1.03]">
              {headline}
            </h1>
            {subheadline && (
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
                {subheadline}
              </p>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {primaryCtaLabel && (
                <button
                  type="button"
                  onClick={onPrimaryCta}
                  className="rounded-full bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-black transition hover:bg-amber-200"
                >
                  {primaryCtaLabel}
                </button>
              )}
              {secondaryCtaLabel && (
                <button
                  type="button"
                  onClick={onSecondaryCta}
                  className="rounded-full border border-white/25 bg-white/5 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md transition hover:border-white/50 hover:bg-white/10"
                >
                  {secondaryCtaLabel}
                </button>
              )}
            </div>
          </div>

          {/* Montage cut switcher & playback controls */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-5">
            <div className="flex flex-wrap items-center gap-3">
              {cuts.map((cut, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={cut.id}
                    type="button"
                    onClick={() => {
                      setActiveIndex(idx);
                      setProgress(0);
                    }}
                    className={`group flex flex-col items-start gap-1.5 text-left transition ${active ? "text-white" : "text-white/45 hover:text-white/80"}`}
                  >
                    <span className="text-[10px] font-semibold uppercase tracking-[0.22em]">
                      0{idx + 1} · {cut.label}
                    </span>
                    <span className="relative h-[2px] w-24 overflow-hidden bg-white/20">
                      <span
                        className="absolute inset-y-0 left-0 bg-amber-300 transition-[width] duration-100"
                        style={{ width: active ? `${Math.round(progress * 100)}%` : idx < activeIndex ? "100%" : "0%" }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              {activeCut?.caption && (
                <span className="hidden text-[11px] tracking-wide text-white/55 lg:inline">
                  {activeCut.caption}
                </span>
              )}
              <button
                type="button"
                aria-label={playing ? "Pause montage" : "Play montage"}
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/80 backdrop-blur-md hover:border-white/50 hover:text-white"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>
              <button
                type="button"
                aria-label={muted ? "Unmute montage" : "Mute montage"}
                onClick={() => setMuted((m) => !m)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/80 backdrop-blur-md hover:border-white/50 hover:text-white"
              >
                {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
