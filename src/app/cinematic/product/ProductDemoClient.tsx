"use client";

import { useState } from "react";
import { CheckCircle2, Shield } from "lucide-react";
import {
  ChapterEyebrow,
  CinematicNav,
  DisplayHeadline,
  ExplodedView,
  MetricStrip,
  ScrollSequence,
  SidePanel,
  WebGLParticleAccent,
  type CinematicManifest,
  type ExplodedLayerItem,
} from "@/components/cinematic";

const SHELL_LAYERS: ExplodedLayerItem[] = [
  {
    id: "shell-outer",
    code: "LAYER 01",
    name: "Gore-Tex Pro 3L Storm Shell",
    material: "80D Ripstop Nylon",
    thickness: "28,000mm H₂O",
    description: "Micro-taped waterproof membrane engineered for Category-5 alpine wind shear and zero wet-out.",
    accent: "#38bdf8",
    offsetMultiplier: -1.45,
  },
  {
    id: "shell-baffle",
    code: "LAYER 02",
    name: "Aerogel Thermal Baffle Matrix",
    material: "Silica Aerogel",
    thickness: "2.4mm / -30°C",
    description: "NASA-derived hydrophobic aerogel chambers lock core warmth at one-fourth the bulk of goose down.",
    accent: "#a78bfa",
    offsetMultiplier: -0.48,
  },
  {
    id: "shell-graphene",
    code: "LAYER 03",
    name: "Conductive Graphene Liner",
    material: "Graphene Grid",
    thickness: "0.3mm Active",
    description: "Redistributes body heat evenly across torso and arms while venting moisture vapor in real time.",
    accent: "#34d399",
    offsetMultiplier: 0.48,
  },
  {
    id: "shell-hardware",
    code: "LAYER 04",
    name: "Fidlock Magnetic Closure Core",
    material: "CNC Titanium",
    thickness: "18g Total",
    description: "One-handed glove-compatible magnetic storm placket with laser-etched serial authentication.",
    accent: "#f59e0b",
    offsetMultiplier: 1.45,
  },
];

export function ProductDemoClient({ manifest }: { manifest: CinematicManifest }) {
  const [progress, setProgress] = useState(0);
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [size, setSize] = useState("L");
  const [form, setForm] = useState({ name: "", email: "" });
  const [orderRef, setOrderRef] = useState<string | null>(null);

  const submitPreorder = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/cinematic-leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        demoSlug: "product",
        name: form.name,
        email: form.email,
        service: "Aegis Shell X1 Pre-Order ($890)",
        vehicleOrUnit: "Size " + size + " · Matte Obsidian",
      }),
    });
    const data = await res.json();
    setOrderRef(data?.lead?.id || "AEGIS-X1");
  };

  return (
    <div className="min-h-screen bg-[#05070c] text-white">
      <CinematicNav
        currentSlug="product"
        brand="AEGIS SHELL X1"
        accent="#38bdf8"
        scrollProgress={progress}
        lowBandwidth={lowBandwidth}
        onToggleLowBandwidth={() => setLowBandwidth((v) => !v)}
        ctaLabel="Reserve Batch 01"
        onCtaClick={() => {
          setOrderRef(null);
          setPanelOpen(true);
        }}
      />

      <ScrollSequence
        manifest={manifest}
        scrollHeightVh={290}
        lowBandwidth={lowBandwidth}
        accent="#38bdf8"
        ariaLabel="Technical alpine shell jacket exploded view orbit"
        onProgress={(p) => setProgress(p)}
      >
        {() => (
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 pb-16 pt-24 sm:px-12">
            <div className="max-w-3xl">
              <ChapterEyebrow index="SPEC // X1-2026" label="Exploded Engineering & WebGL Core" accent="#38bdf8" />
              <DisplayHeadline className="mt-4 font-mono">
                AEGIS SHELL
                <br />
                <span className="text-sky-400">SERIES X1.</span>
              </DisplayHeadline>
              <p className="mt-4 max-w-xl font-mono text-xs leading-relaxed text-white/75 sm:text-sm">
                Four precision-bonded technical layers engineered for -30°C alpine environments. Scroll to orbit, explode every membrane, and morph the AI thermal core below.
              </p>
            </div>
            <div className="max-w-4xl">
              <MetricStrip
                items={[
                  { label: "Hydrostatic Head", value: "28,000 mm" },
                  { label: "Total Weight", value: "412 grams" },
                  { label: "Thermal Rating", value: "-30°C Core" },
                  { label: "Batch 01 MSRP", value: "$890 USD" },
                ]}
              />
            </div>
          </div>
        )}
      </ScrollSequence>

      <section className="mx-auto max-w-7xl space-y-12 px-6 py-20">
        <ExplodedView
          title="4-Layer Technical Membrane Breakdown"
          subtitle="Scrub the separation slider or click any layer to inspect hydrostatic and thermal telemetry."
          layers={SHELL_LAYERS}
          accent="#38bdf8"
          initialExplosion={76}
        />

        <WebGLParticleAccent initialMorph={0.35} accent="#38bdf8" />
      </section>

      <SidePanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        title="Reserve Aegis Shell X1"
        subtitle="Batch 01 Limited Run · $890 USD"
        accent="#38bdf8"
      >
        {orderRef ? (
          <div className="rounded-2xl border border-emerald-400/35 bg-emerald-400/10 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
            <h3 className="mt-3 font-display text-lg font-semibold">Allocation Locked</h3>
            <p className="mt-1 text-xs text-white/75">
              Size {size} Matte Obsidian reserved for {form.email}.
            </p>
            <div className="mt-3 font-mono text-xs text-emerald-300">Serial Ref: {orderRef}</div>
          </div>
        ) : (
          <form onSubmit={submitPreorder} className="space-y-4">
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-white/55">Size</label>
              <div className="mt-1.5 grid grid-cols-5 gap-2">
                {["S", "M", "L", "XL", "XXL"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(s)}
                    className={
                      "rounded-lg border py-2 font-mono text-xs " +
                      (size === s ? "border-sky-400 bg-sky-400/20 text-white" : "border-white/15 text-white/60")
                    }
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs text-white/65">Full Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Your name"
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-white/65">Email</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="buyer@domain.com"
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-400 py-3 text-sm font-semibold text-black hover:bg-sky-300"
            >
              <Shield className="h-4 w-4" />
              <span>Reserve Batch 01 Allocation</span>
            </button>
          </form>
        )}
      </SidePanel>
    </div>
  );
}
