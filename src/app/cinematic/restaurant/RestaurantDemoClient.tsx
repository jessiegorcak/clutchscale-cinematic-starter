"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, UtensilsCrossed } from "lucide-react";
import {
  ChapterEyebrow,
  CinematicNav,
  DisplayHeadline,
  EditorialSectionTitle,
  ExplodedView,
  MetricStrip,
  ParallaxLayers,
  ScrollSequence,
  type CinematicManifest,
  type ExplodedLayerItem,
  type ParallaxLayerItem,
} from "@/components/cinematic";

const PARALLAX_INGREDIENTS: ParallaxLayerItem[] = [
  { id: "otoro", label: "Bluefin Otoro", sublabel: "Toyosu Market · Aged 7d", emoji: "🍣", accent: "#fb7185", x: 14, y: 28, depth: 0.9, size: "md" },
  { id: "basil", label: "Sweet Genovese Basil", sublabel: "Harvested Daily", emoji: "🌿", accent: "#34d399", x: 84, y: 24, depth: -0.8, size: "sm" },
  { id: "truffle", label: "Black Périgord Truffle", sublabel: "Shaved Tableside", emoji: "🍄", accent: "#fbbf24", x: 82, y: 72, depth: 0.75, size: "md" },
  { id: "yuzu", label: "Kochi Yuzu Kosho", sublabel: "Citrus Heat", emoji: "🍋", accent: "#fde047", x: 16, y: 74, depth: -0.65, size: "sm" },
];

const FLAVOURS = [
  {
    id: "margherita",
    name: "Margherita di Bufala",
    jp: "マルゲリータ",
    price: "$28",
    heat: "900°F Oak",
    notes: "72-hour naturally leavened sourdough, crushed San Marzano DOP tomatoes, fior di latte, cold-pressed Sicilian olive oil.",
    accent: "#f97316",
  },
  {
    id: "diavola",
    name: "Hot Honey Diavola",
    jp: "ディアボラ",
    price: "$33",
    heat: "900°F Oak",
    notes: "Charred Calabrian soppressata cups, smoked scamorza, fermented chili blossom honey, blistered cornicione.",
    accent: "#ef4444",
  },
  {
    id: "truffle-burrata",
    name: "Black Truffle Burrata",
    jp: "黒トリュフ",
    price: "$42",
    heat: "880°F Oak",
    notes: "Whipped Pugliese burrata, roasted maitake mushrooms, aged Parmigiano crema, shaved Périgord truffle.",
    accent: "#eab308",
  },
  {
    id: "omakase",
    name: "14-Course Omakase Flight",
    jp: "おまかせ握り",
    price: "$165",
    heat: "Binchotan",
    notes: "Hokkaido uni, seared A5 Miyazaki wagyu nigiri, aged bluefin otoro, and warm red-vinegar shari.",
    accent: "#fb7185",
  },
];

const PIZZA_ASSEMBLY: ExplodedLayerItem[] = [
  {
    id: "layer-finish",
    code: "STEP 04",
    name: "Fresh Basil & Cold-Pressed EVOO",
    material: "Finishing Aromatics",
    thickness: "Post-Oven",
    description: "Torn Genovese basil leaves, flaky Maldon sea salt, and first-press Sicilian olive oil applied seconds out of the dome.",
    accent: "#34d399",
    offsetMultiplier: -1.45,
  },
  {
    id: "layer-cheese",
    code: "STEP 03",
    name: "Fior di Latte & 36-Mo Parmigiano",
    material: "Artisan Dairy",
    thickness: "65g Melt",
    description: "Hand-pulled mozzarella drained 12 hours for zero wateriness and caramelized golden blistering.",
    accent: "#fde047",
    offsetMultiplier: -0.48,
  },
  {
    id: "layer-sauce",
    code: "STEP 02",
    name: "Hand-Crushed San Marzano DOP",
    material: "Volcanic Tomato",
    thickness: "80g Ladle",
    description: "Uncooked Mount Vesuvius plum tomatoes crushed by hand with sea salt so the wood oven caramelizes them live.",
    accent: "#fb7185",
    offsetMultiplier: 0.48,
  },
  {
    id: "layer-dough",
    code: "STEP 01",
    name: "72-Hour Sourdough Cornicione",
    material: "Type 00 Caputo",
    thickness: "70% Hydration",
    description: "Cold-fermented three days for an airy, leopard-spotted crust baked in 75 seconds at 900°F.",
    accent: "#f97316",
    offsetMultiplier: 1.45,
  },
];

export function RestaurantDemoClient({ manifest }: { manifest: CinematicManifest }) {
  const [progress, setProgress] = useState(0);
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [activeFlavour, setActiveFlavour] = useState(FLAVOURS[0]);

  return (
    <div className="min-h-screen bg-[#05070c] text-white">
      <CinematicNav
        currentSlug="restaurant"
        brand="KURO & FUOCO"
        accent="#f97316"
        scrollProgress={progress}
        lowBandwidth={lowBandwidth}
        onToggleLowBandwidth={() => setLowBandwidth((v) => !v)}
      />

      <ScrollSequence
        manifest={manifest}
        scrollHeightVh={300}
        lowBandwidth={lowBandwidth}
        accent="#f97316"
        ariaLabel="Rotating omakase sushi and wood-fired artisan pizza culinary cinema"
        onProgress={(p) => setProgress(p)}
      >
        {() => (
          <>
            <ParallaxLayers items={PARALLAX_INGREDIENTS} className="hidden md:block" />
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 pb-16 pt-24 sm:px-12">
              <div className="max-w-4xl">
                <ChapterEyebrow index="01 · 黒と炎" label="Omakase & 900°F Wood-Fired Kitchen" accent="#f97316" />
                <DisplayHeadline className="mt-4">
                  FIRE, BLADE
                  <br />
                  <span className="text-orange-400">&amp; UMAMI.</span>
                </DisplayHeadline>
                <p className="mt-4 max-w-xl text-sm text-white/75 sm:text-base">
                  Move your cursor for 2.5D ingredient parallax and scroll to rotate through our omakase belt and wood-fired pies.
                </p>
                <div className="pointer-events-auto mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/demo/restaurant"
                    className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-2.5 text-xs font-semibold text-black transition hover:bg-orange-400"
                  >
                    <UtensilsCrossed className="h-4 w-4" />
                    <span>Pick Your Exact Table (Overhead Map)</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
              <div className="max-w-4xl">
                <MetricStrip
                  items={[
                    { label: "Fermentation", value: "72 Hours" },
                    { label: "Wood Oven", value: "900°F Oak" },
                    { label: "Fish Sourcing", value: "Toyosu Direct" },
                    { label: "Table Booking", value: "Live Floor Map" },
                  ]}
                />
              </div>
            </div>
          </>
        )}
      </ScrollSequence>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <ChapterEyebrow index="02 · 味わい" label="Signature Dish Morph" accent="#f97316" />
        <EditorialSectionTitle className="mt-3">Select a Signature Plate</EditorialSectionTitle>

        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            {FLAVOURS.map((fl) => {
              const selected = activeFlavour.id === fl.id;
              return (
                <button
                  key={fl.id}
                  type="button"
                  onClick={() => setActiveFlavour(fl)}
                  className={
                    "rounded-3xl border p-5 text-left transition " +
                    (selected
                      ? "border-orange-400 bg-orange-500/15"
                      : "border-white/15 bg-[#090d16] hover:border-white/30")
                  }
                >
                  <div className="flex items-center justify-between font-mono text-[11px] text-white/55">
                    <span>{fl.jp}</span>
                    <span style={{ color: fl.accent }}>{fl.heat}</span>
                  </div>
                  <div className="mt-2 font-display text-xl font-semibold text-white">{fl.name}</div>
                  <div className="mt-1 font-display text-lg font-semibold" style={{ color: fl.accent }}>
                    {fl.price}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-white/15 bg-[#090d16] p-6 lg:col-span-5">
            <div>
              <div className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color: activeFlavour.accent }}>
                {activeFlavour.jp} · {activeFlavour.heat}
              </div>
              <h3 className="mt-2 font-display text-3xl font-semibold text-white">{activeFlavour.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/75">{activeFlavour.notes}</p>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="font-display text-2xl font-semibold text-white">{activeFlavour.price}</span>
              <Link
                href="/demo/restaurant"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-orange-400"
              >
                <span>Reserve Table for Tonight</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <ExplodedView
          title="Dough → Sauce → Cheese → Wood-Fire Assembly"
          subtitle="Scrub the separation slider to inspect every artisan layer before it hits the 900°F oak floor."
          layers={PIZZA_ASSEMBLY}
          accent="#f97316"
          initialExplosion={72}
        />
      </section>
    </div>
  );
}
