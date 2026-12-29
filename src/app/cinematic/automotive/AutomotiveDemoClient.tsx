"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Gauge, Sparkles } from "lucide-react";
import {
  ChapterEyebrow,
  CinematicNav,
  CompareAndCalculator,
  DisplayHeadline,
  EditorialSectionTitle,
  MetricStrip,
  ScrollSequence,
  SidePanel,
  type CinematicManifest,
  type CompareVehicle,
} from "@/components/cinematic";

const FLEET: CompareVehicle[] = [
  {
    id: "gt3-rs",
    name: "2026 Porsche 911 GT3 RS",
    category: "Track Coupe",
    price: 298500,
    dailyRate: 1850,
    horsepower: 518,
    zeroToSixty: "3.0s",
    topSpeed: "184 mph",
    drivetrain: "RWD · 7-Spd PDK",
    rangeOrFuel: "4.0L Naturally Aspirated Flat-6",
    accent: "#f59e0b",
    tagline: "DRS active aero with 1,895 lbs of downforce.",
  },
  {
    id: "revuelto",
    name: "2026 Lamborghini Revuelto",
    category: "Hybrid V12 Flagship",
    price: 608358,
    dailyRate: 3400,
    horsepower: 1001,
    zeroToSixty: "2.5s",
    topSpeed: "217 mph",
    drivetrain: "AWD · Tri-Motor Hybrid",
    rangeOrFuel: "6.5L V12 + 3 Axial-Flux Motors",
    accent: "#38bdf8",
    tagline: "Carbon monofuselage with 1,001 combined horsepower.",
  },
  {
    id: "vantage",
    name: "2026 Aston Martin Vantage",
    category: "Grand Tourer",
    price: 194500,
    dailyRate: 1290,
    horsepower: 656,
    zeroToSixty: "3.4s",
    topSpeed: "202 mph",
    drivetrain: "RWD · 8-Spd ZF",
    rangeOrFuel: "4.0L Twin-Turbo V8",
    accent: "#34d399",
    tagline: "50:50 weight distribution with hand-stitched Bridge of Weir leather.",
  },
  {
    id: "taycan-gt",
    name: "2026 Porsche Taycan Turbo GT",
    category: "Electric Hyper-Sedan",
    price: 232000,
    dailyRate: 1450,
    horsepower: 1019,
    zeroToSixty: "2.1s",
    topSpeed: "190 mph",
    drivetrain: "AWD · Dual Motor",
    rangeOrFuel: "340 mi WLTP · 800V Architecture",
    accent: "#a78bfa",
    tagline: "Attack Mode instant torque and Nürburgring four-door record holder.",
  },
];

export function AutomotiveDemoClient({ manifest }: { manifest: CinematicManifest }) {
  const [progress, setProgress] = useState(0);
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState<CompareVehicle>(FLEET[0]);
  const [monthlyEst, setMonthlyEst] = useState<number | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", mode: "Finance Pre-Approval" });
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const chapter =
    progress < 0.35
      ? { idx: "01 / 03", title: "Enter the Obsidian Vault", note: "Scroll to scrub the showroom flyover camera." }
      : progress < 0.7
        ? { idx: "02 / 03", title: "Curated Exotic Inventory", note: "Every chassis inspected, ceramic-sealed, and ready for immediate delivery or weekend rental." }
        : { idx: "03 / 03", title: "Compare & Finance in 60 Seconds", note: "Transparent side-by-side specs and instant soft-pull pre-approval." };

  const submitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/cinematic-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          demoSlug: "automotive",
          name: form.name,
          email: form.email,
          phone: form.phone,
          service: form.mode + (monthlyEst ? " ($" + monthlyEst + "/mo est.)" : ""),
          vehicleOrUnit: selectedCar.name,
        }),
      });
      const data = await res.json();
      setSubmittedRef(data?.lead?.id || "APEX-OK");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#05070c] text-white">
      <CinematicNav
        currentSlug="automotive"
        brand="APEX EXOTIC MOTORS"
        accent="#f59e0b"
        scrollProgress={progress}
        lowBandwidth={lowBandwidth}
        onToggleLowBandwidth={() => setLowBandwidth((v) => !v)}
        ctaLabel="Get Pre-Approved"
        onCtaClick={() => {
          setSubmittedRef(null);
          setPanelOpen(true);
        }}
      />

      <ScrollSequence
        manifest={manifest}
        scrollHeightVh={300}
        lowBandwidth={lowBandwidth}
        accent="#f59e0b"
        ariaLabel="Luxury supercar showroom scroll flyover"
        onProgress={(p) => setProgress(p)}
      >
        {() => (
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 pb-16 pt-24 sm:px-12">
            <div className="max-w-3xl">
              <ChapterEyebrow index={chapter.idx} label="Automotive · Rental & Dealership" accent="#f59e0b" />
              <DisplayHeadline className="mt-4">
                DRIVEN BY
                <br />
                <span className="text-amber-400">PURE VELOCITY.</span>
              </DisplayHeadline>
              <p className="mt-4 max-w-xl text-sm text-white/75 sm:text-base">{chapter.note}</p>
            </div>
            <div className="max-w-4xl">
              <MetricStrip
                items={[
                  { label: "Active Fleet", value: "42 Exotics" },
                  { label: "Fastest 0–60", value: "2.1 sec" },
                  { label: "Weekend Rental", value: "From $1,290/d" },
                  { label: "Pre-Approval", value: "60 Seconds" },
                ]}
              />
            </div>
          </div>
        )}
      </ScrollSequence>

      {/* Horizontal Exotic Carousel */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <ChapterEyebrow index="02" label="Showroom Carousel" accent="#f59e0b" />
            <EditorialSectionTitle className="mt-3">Reserve or Acquire Today</EditorialSectionTitle>
          </div>
          <p className="max-w-md text-sm text-white/65">
            Available for white-glove concierge rental or direct dealership acquisition with nationwide enclosed transport.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {FLEET.map((car) => (
            <article
              key={car.id}
              className="group flex flex-col justify-between rounded-3xl border border-white/15 bg-[#090e18] p-5 transition hover:border-amber-400/50"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-300">{car.category}</span>
                  <Gauge className="h-4 w-4 text-white/40" />
                </div>
                <h3 className="mt-2 font-display text-lg font-semibold text-white">{car.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/60">{car.tagline}</p>
                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <div className="font-mono text-[9px] uppercase text-white/45">Output</div>
                    <div className="font-semibold text-white">{car.horsepower} HP</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <div className="font-mono text-[9px] uppercase text-white/45">0–60 mph</div>
                    <div className="font-semibold text-white">{car.zeroToSixty}</div>
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-xl font-semibold text-white">{"$" + car.price.toLocaleString()}</span>
                  <span className="font-mono text-[11px] text-amber-300">{"$" + car.dailyRate + "/day"}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCar(car);
                    setMonthlyEst(null);
                    setSubmittedRef(null);
                    setPanelOpen(true);
                  }}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/10 py-2 text-xs font-semibold text-white transition hover:bg-amber-400 hover:text-black"
                >
                  <span>Inspect & Reserve</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Pick Two + Finance Calculator */}
      <section className="mx-auto max-w-7xl px-6 pb-24">
        <CompareAndCalculator
          vehicles={FLEET}
          accent="#f59e0b"
          onPreApprove={(car, monthly) => {
            setSelectedCar(car);
            setMonthlyEst(monthly);
            setSubmittedRef(null);
            setPanelOpen(true);
          }}
        />
      </section>

      <SidePanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        title={selectedCar.name}
        subtitle={
          monthlyEst
            ? "Estimated $" + monthlyEst.toLocaleString() + "/mo · Soft credit pull only"
            : "MSRP $" + selectedCar.price.toLocaleString() + " · Rental $" + selectedCar.dailyRate + "/day"
        }
        accent="#f59e0b"
      >
        {submittedRef ? (
          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
            <h3 className="mt-3 font-display text-lg font-semibold text-white">Pre-Approval Request Received</h3>
            <p className="mt-1 text-sm text-white/75">
              Our concierge desk will contact you within 15 minutes for the {selectedCar.name}.
            </p>
            <div className="mt-3 font-mono text-xs text-emerald-300">Ref: {submittedRef}</div>
          </div>
        ) : (
          <form onSubmit={submitLead} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {["Finance Pre-Approval", "Weekend Exotic Rental"].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, mode: m }))}
                  className={
                    "rounded-xl border px-3 py-2 text-xs font-medium transition " +
                    (form.mode === m
                      ? "border-amber-400 bg-amber-400/20 text-amber-200"
                      : "border-white/15 bg-white/5 text-white/65")
                  }
                >
                  {m}
                </button>
              ))}
            </div>
            <div>
              <label className="text-xs text-white/65">Full Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Jessie Gorcak"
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
                placeholder="client@domain.com"
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-white/65">Mobile Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+1 (604) 555-0199"
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3 text-sm font-semibold text-black hover:bg-amber-300 disabled:opacity-60"
            >
              <Sparkles className="h-4 w-4" />
              <span>{submitting ? "Submitting..." : "Lock In Request"}</span>
            </button>
          </form>
        )}
      </SidePanel>
    </div>
  );
}
