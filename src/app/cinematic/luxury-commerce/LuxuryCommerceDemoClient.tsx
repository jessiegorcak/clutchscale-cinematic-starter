"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Film, ShieldCheck, ShoppingBag, Sparkles } from "lucide-react";
import {
  HeroVideoMontage,
  KineticMarquee,
  LookbookGrid,
  LuxuryCartDrawer,
  ProductTurntable,
  type LookbookItem,
  type LuxuryCartItem,
  type MontageCut,
  type TurntableAngle,
} from "@/components/cinematic";

const HERO_CUTS: MontageCut[] = [
  {
    id: "cut-colonnade",
    label: "Act I · Colonnade",
    caption: "Brutalist Concrete Hall · 35mm Anamorphic · Dusk Tungsten",
    posterSrc: "/cinematic/luxury-commerce/hero-editorial.jpg",
    durationMs: 5500,
  },
  {
    id: "cut-pavilion",
    label: "Act II · Obsidian Floor",
    caption: "Mirror Pavilion · Slow-Motion Tailoring Study",
    posterSrc: "/cinematic/luxury-commerce/lookbook-runway.jpg",
    durationMs: 5500,
  },
  {
    id: "cut-macro",
    label: "Act III · Titanium & Wool",
    caption: "100mm Macro · Virgin Wool Weave & Brushed Hardware",
    posterSrc: "/cinematic/luxury-commerce/coat-macro.jpg",
    durationMs: 5000,
  },
];

const TURNTABLE_ANGLES: TurntableAngle[] = [
  {
    id: "front",
    label: "0° Front",
    imageSrc: "/cinematic/luxury-commerce/coat-front.jpg",
    note: "Structured double-faced virgin wool silhouette · Drag to rotate",
  },
  {
    id: "profile",
    label: "90° Profile",
    imageSrc: "/cinematic/luxury-commerce/coat-profile.jpg",
    note: "Architectural storm collar & cantilevered shoulder line",
  },
  {
    id: "macro",
    label: "Macro Weave",
    imageSrc: "/cinematic/luxury-commerce/coat-macro.jpg",
    note: "Hand-stitched lapel & brushed Grade-5 titanium clasp · Click Zoom",
  },
  {
    id: "atelier",
    label: "Atelier Fit",
    imageSrc: "/cinematic/luxury-commerce/lookbook-atelier.jpg",
    note: "Full-length drape photographed in natural travertine daylight",
  },
  {
    id: "runway",
    label: "Runway Motion",
    imageSrc: "/cinematic/luxury-commerce/lookbook-runway.jpg",
    note: "Evening movement study · Autumn/Winter '27",
  },
];

const LOOKBOOK_ITEMS: LookbookItem[] = [
  {
    id: "look-01",
    lookNumber: "LOOK 01 · MONOLITH",
    title: "Nocturne Architectural Trench",
    subtitle: "Double-faced 620gsm virgin wool, matte horn & brushed titanium hardware.",
    imageSrc: "/cinematic/luxury-commerce/hero-editorial.jpg",
    priceCad: 2850,
    aspect: "wide",
    credits: "Photographed at Pavilion Nord · Montreal / Paris Atelier · Edition of 120",
  },
  {
    id: "look-02",
    lookNumber: "LOOK 02 · MACRO CRAFT",
    title: "Titanium Clasp & Raw Silk Lapel",
    subtitle: "Hand-finished pick stitching with custom CNC-milled gunmetal closure.",
    imageSrc: "/cinematic/luxury-commerce/coat-macro.jpg",
    priceCad: 1490,
    aspect: "square",
    credits: "100mm Macro Studio Capture · Biella Virgin Wool Mill",
  },
  {
    id: "look-03",
    lookNumber: "LOOK 03 · TRAVERTINE",
    title: "Ivory Silk & Obsidian Evening Column",
    subtitle: "Fluid bias-cut mulberry silk paired with sculpted calfskin harness.",
    imageSrc: "/cinematic/luxury-commerce/lookbook-atelier.jpg",
    priceCad: 3400,
    aspect: "tall",
    credits: "Galerie de Pierre · Natural Afternoon Daylight",
  },
  {
    id: "look-04",
    lookNumber: "LOOK 04 · RUNWAY",
    title: "Charcoal Overcoat — Motion Study",
    subtitle: "Extended storm cape back vent engineered for dramatic stride.",
    imageSrc: "/cinematic/luxury-commerce/lookbook-runway.jpg",
    priceCad: 2950,
    aspect: "tall",
    credits: "AW27 Presentation · Mirror Pavilion",
  },
];

const SIZES = ["XS", "S", "M", "L", "XL"];

export function LuxuryCommerceDemoClient() {
  const [selectedSize, setSelectedSize] = useState("M");
  const [bagOpen, setBagOpen] = useState(false);
  const [addedFlash, setAddedFlash] = useState(false);
  const [cart, setCart] = useState<LuxuryCartItem[]>([
    {
      sku: "MV-AW27-TRENCH",
      name: "Nocturne Obsidian Cashmere Trench",
      variant: "M",
      priceCad: 2850,
      imageSrc: "/cinematic/luxury-commerce/coat-front.jpg",
      quantity: 1,
    },
  ]);

  const addItem = (item: Omit<LuxuryCartItem, "quantity">) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.sku === item.sku && i.variant === item.variant);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1600);
    setBagOpen(true);
  };

  const updateQty = (sku: string, variant: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.sku === sku && i.variant === variant ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeItem = (sku: string, variant: string) => {
    setCart((prev) => prev.filter((i) => !(i.sku === sku && i.variant === variant)));
  };

  const bagCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-screen bg-[#050609] text-white">
      {/* Floating minimal luxury header */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#050609]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/cinematic"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] text-white/75 transition hover:border-white/35 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Cinematic Hub</span>
            </Link>
            <span className="font-serif text-base tracking-[0.26em] uppercase text-white">
              MAISON VÉLOUR
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-[11px] font-medium uppercase tracking-[0.2em] text-white/65 md:flex">
            <a href="#flagship-piece" className="hover:text-white">360° Piece</a>
            <a href="#campaign-film" className="hover:text-white">Campaign Film</a>
            <a href="#lookbook" className="hover:text-white">Lookbook</a>
          </nav>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs font-medium text-white transition hover:border-amber-300/60"
          >
            <ShoppingBag className="h-3.5 w-3.5 text-amber-300" />
            <span>Bag ({bagCount})</span>
          </button>
        </div>
      </header>

      {/* 1. Full-bleed HeroVideoMontage */}
      <HeroVideoMontage
        cuts={HERO_CUTS}
        mode="time"
        eyebrow="Maison Vélour · Autumn / Winter '27 · Montreal & Paris"
        headline="Nocturne Silhouette"
        subheadline="Architectural outerwear milled in Biella, finished with brushed Grade-5 titanium hardware. Built on ClutchScale's reusable Luxury Commerce cinematic engine."
        primaryCtaLabel="Inspect 360° Flagship Piece"
        onPrimaryCta={() => document.getElementById("flagship-piece")?.scrollIntoView({ behavior: "smooth" })}
        secondaryCtaLabel="Explore Lookbook"
        onSecondaryCta={() => document.getElementById("lookbook")?.scrollIntoView({ behavior: "smooth" })}
      />

      {/* 2. Giant Kinetic Editorial Marquee */}
      <KineticMarquee
        items={["MAISON VÉLOUR", "NOCTURNE AW27", "ARCHITECTURAL WOOL", "TITANIUM CRAFT", "LIMITED EDITION"]}
        secondaryItems={[
          "360° INTERACTIVE TURNTABLE",
          "HERO VIDEO MONTAGE",
          "AI MEDIA STUDIO READY",
          "STRIPE CHECKOUT INTEGRATED",
          "MONTREAL · PARIS",
        ]}
      />

      {/* 3. Flagship Product Page with 360° ProductTurntable + Vertical Angle Rail + Zoom + Buy Box */}
      <section id="flagship-piece" className="mx-auto max-w-7xl px-6 py-20 md:py-28">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-300/90">
              Flagship Product Viewer · Drag 360° · Angle Rail · Loupe Zoom
            </p>
            <h2 className="mt-2 font-serif text-3xl font-light sm:text-5xl">
              Nocturne Obsidian Cashmere Trench
            </h2>
          </div>
          <span className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs text-white/70">
            Numbered Atelier Release · 120 Pieces Worldwide
          </span>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.25fr_0.9fr] lg:items-start">
          <ProductTurntable
            productName="Nocturne Obsidian Cashmere Trench"
            angles={TURNTABLE_ANGLES}
          />

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8">
            <div className="flex items-baseline justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.22em] text-white/50">SKU · MV-AW27-TRENCH</p>
                <p className="mt-1 font-serif text-3xl font-light">CA$2,850</p>
              </div>
              <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300">
                In Stock · Ships 24h
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-white/75">
              Cut from 620gsm double-faced Italian virgin wool and Mongolian cashmere. Unlined interior with
              hand-felled French seams, sculpted storm collar, and a single CNC-milled Grade-5 titanium clasp.
            </p>

            {/* Size selector */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-[0.2em] text-white/65">Select Size</span>
                <span className="text-white/45">Tailored Relaxed Fit</span>
              </div>
              <div className="mt-3 grid grid-cols-5 gap-2">
                {SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`rounded-xl border py-2.5 text-xs font-semibold transition ${
                      selectedSize === sz
                        ? "border-amber-300 bg-amber-300/15 text-amber-200"
                        : "border-white/15 bg-black/30 text-white/75 hover:border-white/35"
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                addItem({
                  sku: "MV-AW27-TRENCH",
                  name: "Nocturne Obsidian Cashmere Trench",
                  variant: selectedSize,
                  priceCad: 2850,
                  imageSrc: "/cinematic/luxury-commerce/coat-front.jpg",
                })
              }
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-white py-4 text-xs font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-amber-200"
            >
              {addedFlash ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
              <span>{addedFlash ? "Added to Atelier Bag" : `Add to Bag — CA$2,850 (${selectedSize})`}</span>
            </button>

            <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-xs text-white/60">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-amber-300/80" />
                <span>Complimentary express courier &amp; 30-day private atelier returns</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-amber-300/80" />
                <span>Compatible with AI Media Studio turntable sequences &amp; macro video loops</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Inline Campaign Video / Editorial Feature Block */}
      <section id="campaign-film" className="mx-auto max-w-7xl px-6 py-10">
        <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0b0d13]">
          <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr]">
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <img
                src="/cinematic/luxury-commerce/lookbook-runway.jpg"
                alt="Maison Vélour AW27 Campaign Film Frame"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-black/60" />
              <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-200 backdrop-blur-md">
                <Film className="h-3.5 w-3.5" />
                Inline Campaign Block · 24fps Cinema Slot
              </span>
            </div>
            <div className="flex flex-col justify-center p-8 md:p-12">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-300/90">
                Engineered for AI-Directed Brand Films
              </p>
              <h3 className="mt-3 font-serif text-3xl font-light leading-tight">
                Drop in Higgsfield, Runway, Luma, Kling, or Veo hero cuts in seconds.
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-white/70">
                Every slot in this template — hero montage, 360° product turntable, inline campaign block,
                and lookbook lightbox — accepts exported assets directly from Master Brain&apos;s AI Media Studio
                with automatic poster fallback and reduced-motion support.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Asymmetric LookbookGrid with Lightbox */}
      <section id="lookbook" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-300/90">
            Editorial Lookbook · Click Any Frame for Full-Screen Lightbox
          </p>
          <h2 className="mt-2 font-serif text-3xl font-light sm:text-5xl">
            Autumn / Winter &apos;27 Collection
          </h2>
        </div>

        <LookbookGrid
          items={LOOKBOOK_ITEMS}
          onShopLook={(item) =>
            addItem({
              sku: item.id.toUpperCase(),
              name: item.title,
              variant: selectedSize,
              priceCad: item.priceCad || 1850,
              imageSrc: item.imageSrc,
            })
          }
        />
      </section>

      <footer className="border-t border-white/10 py-10 text-center text-xs text-white/45">
        Maison Vélour is an original fictional showcase brand built by ClutchScale AI · Reusable{" "}
        <span className="text-white/75">cinematic-luxury-commerce</span> template.
      </footer>

      {/* 6. Stripe-Ready Slide-Over Cart & Checkout */}
      <LuxuryCartDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        items={cart}
        onUpdateQty={updateQty}
        onRemove={removeItem}
        onClearCart={() => setCart([])}
      />
    </div>
  );
}
