"use client";

import { useState } from "react";
import type { ExplodedLayerItem } from "./types";

interface ExplodedViewProps {
  title: string;
  subtitle?: string;
  layers: ExplodedLayerItem[];
  accent?: string;
  initialExplosion?: number;
}

export function ExplodedView({
  title,
  subtitle,
  layers,
  accent = "#38bdf8",
  initialExplosion = 68,
}: ExplodedViewProps) {
  const [explosion, setExplosion] = useState(initialExplosion);
  const [activeId, setActiveId] = useState(layers[0]?.id || "");
  const active = layers.find((l) => l.id === activeId) || layers[0];

  return (
    <div className="rounded-3xl border border-white/15 bg-[#070b14] p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.24em]" style={{ color: accent }}>
            Interactive Exploded Architecture
          </div>
          <h3 className="mt-1 font-display text-2xl font-semibold text-white sm:text-3xl">{title}</h3>
          {subtitle && <p className="mt-1 text-sm text-white/60">{subtitle}</p>}
        </div>
        <div className="w-full max-w-xs">
          <div className="flex justify-between font-mono text-[11px] uppercase tracking-wider text-white/65">
            <span>Assembled</span>
            <span style={{ color: accent }}>{explosion}% Exploded</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={explosion}
            aria-label="Exploded view separation"
            onChange={(e) => setExplosion(Number(e.target.value))}
            className="mt-2 w-full accent-sky-400"
          />
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.12),transparent_65%)] p-6 lg:col-span-7">
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />
          <div className="relative h-64 w-full max-w-md">
            {layers.map((layer) => {
              const shiftY = layer.offsetMultiplier * (explosion / 100) * 62;
              const isSelected = active?.id === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setActiveId(layer.id)}
                  style={{
                    transform: "translateY(" + shiftY.toFixed(1) + "px) rotateX(48deg) rotateZ(-14deg)",
                    borderColor: isSelected ? layer.accent : "rgba(255,255,255,0.22)",
                    boxShadow: isSelected ? "0 18px 40px -12px " + layer.accent + "88" : undefined,
                  }}
                  className="absolute left-1/2 top-1/2 -ml-36 -mt-12 flex h-24 w-72 items-center justify-between rounded-2xl border bg-black/80 px-5 text-left backdrop-blur-md transition-all duration-300 hover:scale-[1.03]"
                >
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: layer.accent }}>
                      {layer.code}
                    </div>
                    <div className="font-display text-sm font-semibold text-white">{layer.name}</div>
                  </div>
                  <div className="font-mono text-[11px] text-white/60">{layer.thickness}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 lg:col-span-5">
          {layers.map((layer) => {
            const isSelected = active?.id === layer.id;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setActiveId(layer.id)}
                className={
                  "w-full rounded-2xl border p-4 text-left transition " +
                  (isSelected
                    ? "border-white/35 bg-white/10"
                    : "border-white/10 bg-white/[0.03] hover:border-white/25")
                }
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: layer.accent }}>
                    {layer.code} · {layer.thickness}
                  </span>
                  <span className="font-mono text-[10px] text-white/50">{layer.material}</span>
                </div>
                <div className="mt-1 font-display text-base font-semibold text-white">{layer.name}</div>
                <p className="mt-1 text-xs leading-relaxed text-white/65">{layer.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
