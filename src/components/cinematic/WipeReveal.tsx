"use client";

import { useEffect, useRef, useState } from "react";
import { MoveHorizontal } from "lucide-react";

interface WipeRevealProps {
  beforeSrc: string;
  afterSrc: string;
  beforeLabel?: string;
  afterLabel?: string;
  accent?: string;
  scrollDriven?: boolean;
}

export function WipeReveal({
  beforeSrc,
  afterSrc,
  beforeLabel = "Before · Road Grime & Swirls",
  afterLabel = "After · Obsidian Ceramic Mirror",
  accent = "#38bdf8",
  scrollDriven = true,
}: WipeRevealProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [percent, setPercent] = useState(52);
  const [manual, setManual] = useState(false);

  useEffect(() => {
    if (!scrollDriven || manual) return;
    const onScroll = () => {
      const el = boxRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const raw = (vh - rect.top) / (vh + rect.height * 0.4);
      const clamped = Math.max(8, Math.min(92, Math.round(raw * 100)));
      setPercent(clamped);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [scrollDriven, manual]);

  const handlePointer = (clientX: number) => {
    const el = boxRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const p = Math.max(4, Math.min(96, ((clientX - rect.left) / rect.width) * 100));
    setManual(true);
    setPercent(Math.round(p));
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/65">
        <span className="font-mono uppercase tracking-[0.2em]">
          {manual ? "Manual Drag Active" : "Scroll-Driven Wipe Active"}
        </span>
        {manual && (
          <button
            type="button"
            onClick={() => setManual(false)}
            className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-white/80 hover:border-white/35"
          >
            Resume Scroll Scrub
          </button>
        )}
      </div>

      <div
        ref={boxRef}
        role="slider"
        tabIndex={0}
        aria-label="Before and after comparison wipe"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            setManual(true);
            setPercent((p) => Math.max(4, p - 5));
          } else if (e.key === "ArrowRight") {
            setManual(true);
            setPercent((p) => Math.min(96, p + 5));
          }
        }}
        onMouseMove={(e) => {
          if (e.buttons === 1) handlePointer(e.clientX);
        }}
        onClick={(e) => handlePointer(e.clientX)}
        onTouchMove={(e) => {
          if (e.touches[0]) handlePointer(e.touches[0].clientX);
        }}
        className="relative aspect-[16/9] w-full cursor-ew-resize select-none overflow-hidden rounded-3xl border border-white/15 bg-black shadow-2xl"
      >
        <img
          src={beforeSrc}
          alt={beforeLabel}
          className="absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />

        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: "inset(0 " + (100 - percent) + "% 0 0)" }}
        >
          <img
            src={afterSrc}
            alt={afterLabel}
            className="h-full w-full object-cover"
            draggable={false}
          />
        </div>

        <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-white/20 bg-black/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white backdrop-blur-md">
          {afterLabel}
        </div>
        <div className="pointer-events-none absolute right-4 top-4 rounded-full border border-white/20 bg-black/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] text-white/75 backdrop-blur-md">
          {beforeLabel}
        </div>

        <div
          className="pointer-events-none absolute inset-y-0 w-0.5"
          style={{ left: percent + "%", backgroundColor: accent, boxShadow: "0 0 18px " + accent }}
        >
          <div
            className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-black/85 text-white shadow-xl"
            style={{ borderColor: accent }}
          >
            <MoveHorizontal className="h-4 w-4" />
          </div>
        </div>
      </div>
    </div>
  );
}
