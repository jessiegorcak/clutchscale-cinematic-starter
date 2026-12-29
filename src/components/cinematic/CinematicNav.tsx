"use client";

import Link from "next/link";
import { ArrowLeft, Gauge } from "lucide-react";
import { SoundTrack } from "./SoundTrack";

export const CINEMATIC_DEMO_LINKS = [
  { slug: "automotive", label: "Automotive" },
  { slug: "real-estate", label: "Real Estate" },
  { slug: "detailing", label: "Detailing" },
  { slug: "tower", label: "Tower Tour" },
  { slug: "restaurant", label: "Restaurant" },
  { slug: "spa", label: "Rooftop Spa" },
  { slug: "concert", label: "Concert 3D" },
  { slug: "product", label: "Product X1" },
];

interface CinematicNavProps {
  currentSlug: string;
  brand: string;
  accent?: string;
  scrollProgress?: number;
  lowBandwidth?: boolean;
  onToggleLowBandwidth?: () => void;
  ctaLabel?: string;
  onCtaClick?: () => void;
}

export function CinematicNav({
  currentSlug,
  brand,
  accent = "#38bdf8",
  scrollProgress = 0,
  lowBandwidth = false,
  onToggleLowBandwidth,
  ctaLabel,
  onCtaClick,
}: CinematicNavProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#05070c]/75 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/cinematic"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white/75 transition hover:border-white/30 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Cinematic Hub</span>
          </Link>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
            <span className="font-display text-sm font-semibold tracking-tight text-white sm:text-base">
              {brand}
            </span>
          </div>
        </div>

        <nav aria-label="Cinematic demos" className="hidden items-center gap-1 xl:flex">
          {CINEMATIC_DEMO_LINKS.map((d) => (
            <Link
              key={d.slug}
              href={"/cinematic/" + d.slug}
              className={
                "rounded-full px-2.5 py-1 text-xs transition " +
                (currentSlug === d.slug
                  ? "bg-white/15 font-semibold text-white"
                  : "text-white/60 hover:bg-white/5 hover:text-white")
              }
            >
              {d.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {onToggleLowBandwidth && (
            <button
              type="button"
              onClick={onToggleLowBandwidth}
              aria-pressed={lowBandwidth}
              title="Toggle Low-Bandwidth Poster Mode"
              className={
                "hidden items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs transition sm:inline-flex " +
                (lowBandwidth
                  ? "border-amber-400/50 bg-amber-400/15 text-amber-200"
                  : "border-white/15 bg-white/5 text-white/70 hover:text-white")
              }
            >
              <Gauge className="h-3.5 w-3.5" />
              <span>{lowBandwidth ? "Lite" : "HD"}</span>
            </button>
          )}
          <SoundTrack scrollProgress={scrollProgress} />
          {ctaLabel && onCtaClick && (
            <button
              type="button"
              onClick={onCtaClick}
              className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-black transition hover:opacity-90"
              style={{ backgroundColor: accent }}
            >
              {ctaLabel}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
