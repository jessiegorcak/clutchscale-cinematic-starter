"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, ShoppingBag, X } from "lucide-react";

export interface LookbookItem {
  id: string;
  lookNumber: string;
  title: string;
  subtitle: string;
  imageSrc: string;
  priceCad?: number;
  aspect?: "tall" | "wide" | "square";
  credits?: string;
}

export interface LookbookGridProps {
  items: LookbookItem[];
  onShopLook?: (item: LookbookItem) => void;
  className?: string;
}

/**
 * Asymmetric editorial lookbook grid with full-screen keyboard-accessible lightbox.
 */
export function LookbookGrid({ items, onShopLook, className = "" }: LookbookGridProps) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % items.length));
      if (e.key === "ArrowLeft") setLightboxIdx((i) => (i === null ? 0 : (i - 1 + items.length) % items.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, items.length]);

  const activeItem = lightboxIdx !== null ? items[lightboxIdx] : null;

  return (
    <div className={className}>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
        {items.map((item, idx) => {
          const colSpan =
            item.aspect === "wide"
              ? "md:col-span-8"
              : item.aspect === "square"
                ? "md:col-span-4"
                : "md:col-span-6";
          const ratio =
            item.aspect === "wide"
              ? "aspect-[16/10]"
              : item.aspect === "square"
                ? "aspect-square"
                : "aspect-[4/5]";

          return (
            <article
              key={item.id}
              className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0b0d13] ${colSpan}`}
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className={`relative block w-full overflow-hidden text-left ${ratio}`}
              >
                <img
                  src={item.imageSrc}
                  alt={`${item.lookNumber} — ${item.title}`}
                  className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <span className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white/80 opacity-0 backdrop-blur-md transition group-hover:opacity-100">
                  <Expand className="h-4 w-4" />
                </span>
                <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-amber-300/90">
                      {item.lookNumber}
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-light text-white sm:text-2xl">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-white/65">{item.subtitle}</p>
                  </div>
                  {item.priceCad != null && (
                    <span className="rounded-full border border-white/20 bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
                      CA${item.priceCad.toLocaleString()}
                    </span>
                  )}
                </div>
              </button>
            </article>
          );
        })}
      </div>

      {/* Full-screen Lightbox */}
      {activeItem && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Lookbook lightbox: ${activeItem.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-xl md:p-8"
          onClick={() => setLightboxIdx(null)}
        >
          <div
            className="relative grid max-h-[90vh] w-full max-w-5xl grid-cols-1 overflow-hidden rounded-2xl border border-white/15 bg-[#0a0c12] md:grid-cols-[1.35fr_1fr]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex items-center justify-center bg-black">
              <img
                src={activeItem.imageSrc}
                alt={activeItem.title}
                className="max-h-[65vh] w-full object-contain md:max-h-[85vh]"
              />
              <button
                type="button"
                aria-label="Previous look"
                onClick={() => setLightboxIdx((lightboxIdx - 1 + items.length) % items.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/60 p-2 text-white hover:border-white/50"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next look"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % items.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/60 p-2 text-white hover:border-white/50"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col justify-between p-6 md:p-8">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-300">
                    {activeItem.lookNumber}
                  </span>
                  <button
                    type="button"
                    aria-label="Close lightbox"
                    onClick={() => setLightboxIdx(null)}
                    className="rounded-full border border-white/15 p-1.5 text-white/70 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <h3 className="mt-3 font-serif text-3xl font-light text-white">{activeItem.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{activeItem.subtitle}</p>
                {activeItem.credits && (
                  <p className="mt-5 border-t border-white/10 pt-4 text-xs text-white/45">{activeItem.credits}</p>
                )}
              </div>

              <div className="mt-8 space-y-3">
                {activeItem.priceCad != null && (
                  <div className="flex items-baseline justify-between text-sm">
                    <span className="text-white/55">Atelier Edition</span>
                    <span className="text-xl font-medium text-white">CA${activeItem.priceCad.toLocaleString()}</span>
                  </div>
                )}
                {onShopLook && (
                  <button
                    type="button"
                    onClick={() => {
                      onShopLook(activeItem);
                      setLightboxIdx(null);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-black transition hover:bg-amber-200"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>Add Look to Bag</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
