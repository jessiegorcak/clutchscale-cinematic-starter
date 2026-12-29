"use client";

import React, { useEffect, useRef, useState } from "react";
import { RotateCw, ZoomIn, ZoomOut } from "lucide-react";

export interface TurntableAngle {
  id: string;
  label: string;
  imageSrc: string;
  frameIndex?: number;
  videoTimeSec?: number;
  note?: string;
}

export interface ProductTurntableProps {
  productName: string;
  angles: TurntableAngle[];
  /** Optional scrubbed 360° loop video; falls back to image sequence seamlessly */
  videoSrc?: string;
  className?: string;
}

/**
 * Interactive 360° Product Turntable:
 * - Drag horizontally (mouse or touch) or use arrow keys to rotate through angles or scrub video
 * - Vertical angle thumbnail rail for direct jumps (Front, Profile, Macro, Atelier, etc.)
 * - Click-to-zoom (up to 2.2x) with pointer-tracked pan inspection
 */
export function ProductTurntable({
  productName,
  angles,
  videoSrc,
  className = "",
}: ProductTurntableProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [pan, setPan] = useState({ x: 50, y: 50 });
  const [autoSpin, setAutoSpin] = useState(false);
  const [rotationDeg, setRotationDeg] = useState(0);

  const dragStartX = useRef(0);
  const dragAccum = useRef(0);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Sync video scrub time if videoSrc is provided
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !videoSrc || !Number.isFinite(v.duration) || v.duration <= 0) return;
    const target = angles[activeIdx]?.videoTimeSec ?? (activeIdx / Math.max(1, angles.length)) * v.duration;
    v.currentTime = Math.min(v.duration - 0.05, Math.max(0, target));
  }, [activeIdx, angles, videoSrc]);

  // Optional gentle auto-spin
  useEffect(() => {
    if (!autoSpin || dragging || zoomed || angles.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % angles.length);
      setRotationDeg((d) => (d + Math.round(360 / angles.length)) % 360);
    }, 1400);
    return () => window.clearInterval(timer);
  }, [autoSpin, dragging, zoomed, angles.length]);

  const stepAngle = (delta: number) => {
    if (angles.length === 0) return;
    setActiveIdx((prev) => (prev + delta + angles.length) % angles.length);
    setRotationDeg((d) => (d + delta * Math.round(360 / Math.max(1, angles.length)) + 360) % 360);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoomed) return;
    setDragging(true);
    setAutoSpin(false);
    dragStartX.current = e.clientX;
    dragAccum.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (zoomed) {
      const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
      const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
      setPan({ x, y });
      return;
    }
    if (!dragging) return;
    const dx = e.clientX - dragStartX.current;
    dragStartX.current = e.clientX;
    dragAccum.current += dx;
    const threshold = 48;
    if (Math.abs(dragAccum.current) >= threshold) {
      const steps = Math.trunc(dragAccum.current / threshold);
      dragAccum.current -= steps * threshold;
      stepAngle(steps > 0 ? 1 : -1);
    }
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const current = angles[activeIdx] || angles[0];

  return (
    <div className={`grid grid-cols-1 gap-4 md:grid-cols-[88px_1fr] ${className}`}>
      {/* Vertical angle thumbnail rail */}
      <div className="order-2 flex gap-2.5 overflow-x-auto md:order-1 md:flex-col md:overflow-visible">
        {angles.map((angle, idx) => {
          const selected = idx === activeIdx;
          return (
            <button
              key={angle.id}
              type="button"
              onClick={() => {
                setActiveIdx(idx);
                setRotationDeg(Math.round((idx / Math.max(1, angles.length)) * 360));
                setAutoSpin(false);
              }}
              className={`group relative flex-shrink-0 overflow-hidden rounded-xl border transition ${
                selected
                  ? "border-amber-300/80 ring-2 ring-amber-300/25"
                  : "border-white/10 opacity-65 hover:border-white/30 hover:opacity-100"
              }`}
              title={angle.label}
            >
              <img
                src={angle.imageSrc}
                alt={`${productName} — ${angle.label}`}
                className="h-20 w-20 object-cover md:h-24 md:w-[88px]"
              />
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-1.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white/90">
                {angle.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main drag-to-rotate & zoom viewport */}
      <div className="order-1 relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d13] md:order-2">
        <div
          role="region"
          tabIndex={0}
          aria-label={`360 degree viewer for ${productName}. Drag horizontally or use arrow keys to rotate.`}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") stepAngle(1);
            if (e.key === "ArrowLeft") stepAngle(-1);
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`relative aspect-[4/5] w-full select-none overflow-hidden ${
            zoomed ? "cursor-zoom-out" : dragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          onClick={() => {
            if (zoomed) setZoomed(false);
          }}
        >
          {videoSrc ? (
            <video
              ref={videoRef}
              src={videoSrc}
              poster={current?.imageSrc}
              muted
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src={current?.imageSrc}
              alt={`${productName} — ${current?.label || "View"}`}
              draggable={false}
              className="h-full w-full object-cover transition-transform duration-300 ease-out"
              style={
                zoomed
                  ? { transform: "scale(2.15)", transformOrigin: `${pan.x}% ${pan.y}%` }
                  : undefined
              }
            />
          )}

          {/* Top HUD badges */}
          <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between">
            <span className="rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/85 backdrop-blur-md">
              360° Interactive · {rotationDeg}°
            </span>
            <span className="rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] font-medium text-amber-200/90 backdrop-blur-md">
              {current?.label}
            </span>
          </div>

          {/* Bottom interactive toolbar */}
          <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2">
            <div className="rounded-full border border-white/10 bg-black/60 px-3.5 py-1.5 text-[11px] text-white/75 backdrop-blur-md">
              {zoomed ? "Move cursor to inspect · Click to exit zoom" : current?.note || "Drag horizontally to rotate 360°"}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAutoSpin((s) => !s);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold backdrop-blur-md transition ${
                  autoSpin
                    ? "border-amber-300/60 bg-amber-300/20 text-amber-200"
                    : "border-white/15 bg-black/60 text-white/80 hover:border-white/40"
                }`}
              >
                <RotateCw className={`h-3.5 w-3.5 ${autoSpin ? "animate-spin" : ""}`} />
                <span>{autoSpin ? "Spinning" : "Spin"}</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomed((z) => !z);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-3 py-1.5 text-[11px] font-semibold text-white/85 backdrop-blur-md hover:border-white/40"
              >
                {zoomed ? <ZoomOut className="h-3.5 w-3.5" /> : <ZoomIn className="h-3.5 w-3.5" />}
                <span>{zoomed ? "1×" : "Zoom"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
