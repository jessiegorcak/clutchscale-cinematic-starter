"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCw, Sparkles } from "lucide-react";
import type { ShowroomTurntableConfig } from "./types";

interface CyclesTurntableStageProps {
  productName: string;
  turntable: ShowroomTurntableConfig;
  overlaySide: "left" | "right";
  reducedMotion?: boolean;
}

function frameUrl(dir: string, index: number): string {
  const padded = String(index).padStart(2, "0");
  return `${dir}/frame-${padded}.webp`;
}

export function CyclesTurntableStage({
  productName,
  turntable,
  overlaySide,
  reducedMotion = false,
}: CyclesTurntableStageProps) {
  const [frame, setFrame] = useState(0);
  const [autoSpin, setAutoSpin] = useState(!reducedMotion);
  const [loadedCount, setLoadedCount] = useState(0);
  const dragRef = useRef<{ active: boolean; startX: number; startFrame: number }>({
    active: false,
    startX: 0,
    startFrame: 0,
  });

  // Preload all turntable frames in background for zero-stutter scrubbing
  useEffect(() => {
    let cancelled = false;
    setFrame(0);
    setLoadedCount(0);
    const imgs: HTMLImageElement[] = [];
    for (let i = 0; i < turntable.frames; i++) {
      const img = new Image();
      img.onload = () => {
        if (!cancelled) setLoadedCount((c) => c + 1);
      };
      img.src = frameUrl(turntable.dir, i);
      imgs.push(img);
    }
    return () => {
      cancelled = true;
    };
  }, [turntable.dir, turntable.frames]);

  // Smooth Apple-style studio rotation when autoSpin is enabled
  useEffect(() => {
    if (!autoSpin || reducedMotion) return;
    const id = window.setInterval(() => {
      if (!dragRef.current.active) {
        setFrame((f) => (f + 1) % turntable.frames);
      }
    }, 150);
    return () => window.clearInterval(id);
  }, [autoSpin, reducedMotion, turntable.frames]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, startX: e.clientX, startFrame: frame };
    setAutoSpin(false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const deltaFrames = Math.round(dx / 18);
    const next = ((dragRef.current.startFrame + deltaFrames) % turntable.frames + turntable.frames) % turntable.frames;
    setFrame(next);
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div
      className="fixed inset-0 z-20 flex items-center justify-center bg-[#06070a]"
      style={{
        background:
          "radial-gradient(circle at 42% 48%, rgba(36, 40, 52, 0.55) 0%, rgba(10, 11, 15, 0.96) 58%, #050608 100%)",
      }}
    >
      {/* Offset horizontally on desktop so the product centers in the open space beside the inspect panel */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative flex h-full w-full cursor-grab select-none items-center justify-center pb-[46vh] pt-16 active:cursor-grabbing md:pb-0 md:pt-0 ${
          overlaySide === "right" ? "md:pr-[28rem]" : "md:pl-[28rem]"
        }`}
      >
        <div className="relative flex flex-col items-center">
          <img
            src={frameUrl(turntable.dir, frame)}
            alt={`${productName} — Blender Cycles Studio 360° render (frame ${frame + 1} of ${turntable.frames})`}
            draggable={false}
            className="h-[min(46vh,380px)] w-[min(46vh,380px)] rounded-3xl object-contain shadow-[0_30px_100px_rgba(0,0,0,0.85)] md:h-[min(72vh,640px)] md:w-[min(72vh,640px)]"
          />

          {/* Subtle Studio Scrub Bar */}
          <div className="mt-4 flex items-center gap-3 rounded-full border border-white/[0.12] bg-[#0a0b0f]/90 px-4 py-2 text-[11px] text-zinc-300 backdrop-blur-xl">
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-200/90">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              {turntable.badge || "Cycles Raytraced 360°"}
            </span>
            <span className="text-zinc-600">·</span>
            <span className="inline-flex items-center gap-1 text-zinc-400">
              <RotateCw className="h-3 w-3" /> Drag to scrub
            </span>
            <span className="font-mono text-[10px] text-zinc-500">
              {String(frame + 1).padStart(2, "0")}/{turntable.frames}
            </span>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => setAutoSpin((s) => !s)}
              aria-label={autoSpin ? "Pause turntable rotation" : "Play turntable rotation"}
              className="ml-1 inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
            >
              {autoSpin ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            </button>
          </div>

          {loadedCount < turntable.frames && (
            <div className="mt-1.5 text-[10px] tracking-wider text-zinc-500">
              Preloading studio frames ({loadedCount}/{turntable.frames})
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
