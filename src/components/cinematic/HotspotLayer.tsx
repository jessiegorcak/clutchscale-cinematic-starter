"use client";

import { useState } from "react";
import { X, ArrowUpRight } from "lucide-react";
import type { HotspotItem } from "./types";
import { isHotspotVisible } from "./sequenceMath";

interface HotspotLayerProps {
  hotspots: HotspotItem[];
  progress?: number;
  accent?: string;
  onAction?: (hotspot: HotspotItem) => void;
}

export function HotspotLayer({
  hotspots,
  progress = 0.5,
  accent = "#38bdf8",
  onAction,
}: HotspotLayerProps) {
  const [selected, setSelected] = useState<HotspotItem | null>(null);

  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {hotspots.map((spot) => {
        const visible = isHotspotVisible(spot, progress);
        const isSelected = selected?.id === spot.id;
        return (
          <div
            key={spot.id}
            style={{ left: spot.x + "%", top: spot.y + "%" }}
            className={
              "absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300 " +
              (visible ? "pointer-events-auto scale-100 opacity-100" : "pointer-events-none scale-75 opacity-0")
            }
          >
            <button
              type="button"
              onClick={() => setSelected(isSelected ? null : spot)}
              aria-label={"Inspect " + spot.label}
              className="group relative flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-black/75 font-mono text-xs font-semibold text-white shadow-lg backdrop-blur-md transition hover:scale-110"
              style={{
                borderColor: isSelected ? accent : undefined,
                boxShadow: isSelected ? "0 0 22px " + accent : undefined,
              }}
            >
              <span
                className="absolute inset-0 animate-ping rounded-full opacity-35"
                style={{ backgroundColor: accent }}
              />
              <span className="relative z-10">{spot.number}</span>
              <span className="pointer-events-none absolute bottom-full mb-2 whitespace-nowrap rounded-md border border-white/15 bg-black/90 px-2.5 py-1 text-[11px] font-medium text-white opacity-0 shadow-lg transition group-hover:opacity-100">
                {spot.label}
              </span>
            </button>
          </div>
        );
      })}

      {selected && (
        <div className="pointer-events-auto absolute bottom-4 right-4 z-30 w-[min(360px,calc(100%-2rem))] rounded-2xl border border-white/20 bg-[#070b14]/95 p-4 text-white shadow-2xl backdrop-blur-xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.22em]" style={{ color: accent }}>
                {"Point " + selected.number + (selected.floor ? " · " + selected.floor : "")}
              </div>
              <h3 className="mt-0.5 font-display text-lg font-semibold">{selected.label}</h3>
              {selected.subtitle && <p className="text-xs text-white/60">{selected.subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close hotspot details"
              className="rounded-full border border-white/15 bg-white/5 p-1.5 text-white/70 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          {selected.image && (
            <img
              src={selected.image}
              alt={selected.label}
              className="mt-3 h-32 w-full rounded-xl object-cover"
            />
          )}
          <p className="mt-2.5 text-sm leading-relaxed text-white/75">{selected.description}</p>
          {selected.metrics && selected.metrics.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {selected.metrics.map((m) => (
                <div key={m.label} className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
                  <div className="font-mono text-[9px] uppercase tracking-wider text-white/50">{m.label}</div>
                  <div className="text-xs font-semibold text-white">{m.value}</div>
                </div>
              ))}
            </div>
          )}
          {onAction && (
            <button
              type="button"
              onClick={() => onAction(selected)}
              className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-black transition hover:opacity-90"
              style={{ backgroundColor: accent }}
            >
              <span>{selected.ctaLabel || "Inquire About This Space"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
