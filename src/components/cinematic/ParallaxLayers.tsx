"use client";

import { useEffect, useRef, useState } from "react";
import type { ParallaxLayerItem } from "./types";

export function ParallaxLayers({
  items,
  className = "",
}: {
  items: ParallaxLayerItem[];
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMove = (e: MouseEvent) => {
      if (mq.matches) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setOffset({ x: nx, y: ny });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div ref={containerRef} className={"pointer-events-none absolute inset-0 overflow-hidden " + className}>
      {items.map((item) => {
        const dx = reduced ? 0 : offset.x * item.depth * 34;
        const dy = reduced ? 0 : offset.y * item.depth * 24;
        const pad =
          item.size === "lg"
            ? "px-4 py-3 text-sm"
            : item.size === "sm"
              ? "px-2.5 py-1.5 text-xs"
              : "px-3.5 py-2 text-xs";
        return (
          <div
            key={item.id}
            style={{
              left: item.x + "%",
              top: item.y + "%",
              transform: "translate3d(calc(-50% + " + dx.toFixed(1) + "px), calc(-50% + " + dy.toFixed(1) + "px), 0)",
            }}
            className={
              "absolute rounded-2xl border border-white/15 bg-black/65 text-white shadow-xl backdrop-blur-md transition-transform duration-150 ease-out " +
              pad
            }
          >
            <div className="flex items-center gap-2">
              {item.emoji && <span className="text-lg">{item.emoji}</span>}
              <div>
                <div className="font-display font-semibold leading-tight" style={{ color: item.accent || "#fff" }}>
                  {item.label}
                </div>
                {item.sublabel && <div className="font-mono text-[10px] text-white/60">{item.sublabel}</div>}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
