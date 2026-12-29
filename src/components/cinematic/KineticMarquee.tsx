"use client";

import React from "react";

export interface KineticMarqueeProps {
  items: string[];
  secondaryItems?: string[];
  speedSec?: number;
  className?: string;
}

/**
 * Giant editorial scrolling typography marquee (dual opposing tracks, pause-on-hover,
 * respects prefers-reduced-motion).
 */
export function KineticMarquee({
  items,
  secondaryItems,
  speedSec = 32,
  className = "",
}: KineticMarqueeProps) {
  const rowA = [...items, ...items, ...items];
  const rowB = secondaryItems ? [...secondaryItems, ...secondaryItems, ...secondaryItems] : null;

  return (
    <div
      className={`group relative w-full overflow-hidden border-y border-white/10 bg-[#07090f] py-8 select-none ${className}`}
    >
      <style>{`
        @keyframes csMarqueeLeft {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-33.333%); }
        }
        @keyframes csMarqueeRight {
          0% { transform: translateX(-33.333%); }
          100% { transform: translateX(0%); }
        }
        .cs-marquee-track-l {
          animation: csMarqueeLeft ${speedSec}s linear infinite;
        }
        .cs-marquee-track-r {
          animation: csMarqueeRight ${Math.round(speedSec * 1.15)}s linear infinite;
        }
        .group:hover .cs-marquee-track-l,
        .group:hover .cs-marquee-track-r {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .cs-marquee-track-l,
          .cs-marquee-track-r {
            animation: none !important;
          }
        }
      `}</style>

      <div className="flex w-max items-center gap-10 whitespace-nowrap cs-marquee-track-l">
        {rowA.map((word, i) => (
          <span
            key={`a-${i}`}
            className="inline-flex items-center gap-10 font-serif text-5xl font-light uppercase tracking-[0.06em] text-white/90 sm:text-7xl md:text-8xl"
          >
            <span>{word}</span>
            <span className="h-2.5 w-2.5 rounded-full bg-amber-300/70" />
          </span>
        ))}
      </div>

      {rowB && (
        <div className="mt-4 flex w-max items-center gap-10 whitespace-nowrap cs-marquee-track-r">
          {rowB.map((word, i) => (
            <span
              key={`b-${i}`}
              className="inline-flex items-center gap-10 text-xs font-semibold uppercase tracking-[0.38em] text-white/45 sm:text-sm"
            >
              <span>{word}</span>
              <span className="text-amber-300/50">✦</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
