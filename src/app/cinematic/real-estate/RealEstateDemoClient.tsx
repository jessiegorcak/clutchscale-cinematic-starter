"use client";

import { useState } from "react";
import { CheckCircle2, Home, Layers } from "lucide-react";
import {
  ChapterEyebrow,
  CinematicNav,
  DisplayHeadline,
  EditorialSectionTitle,
  HotspotLayer,
  MetricStrip,
  ScrollSequence,
  SidePanel,
  type CinematicManifest,
  type HotspotItem,
} from "@/components/cinematic";

const FLOOR_HOTSPOTS: Record<string, HotspotItem[]> = {
  "Main Level": [
    {
      id: "great-room",
      number: 1,
      label: "Cantilevered Great Room",
      subtitle: "22-ft glass curtain wall · Heated limestone",
      floor: "Main Level",
      x: 34,
      y: 44,
      metrics: [
        { label: "Area", value: "1,420 sq ft" },
        { label: "Ceiling", value: "22 ft" },
      ],
      description: "Disappearing motorized Vitrocsa glass sliders open the entire living pavilion onto the infinity deck.",
      ctaLabel: "Request Floor Plan PDF",
    },
    {
      id: "chef-kitchen",
      number: 2,
      label: "Monolith Marble Kitchen",
      subtitle: "Gaggenau 400 series · Walk-in spice scullery",
      floor: "Main Level",
      x: 64,
      y: 38,
      metrics: [
        { label: "Island", value: "16 ft Taj Mahal" },
        { label: "Wine Wall", value: "420 Bottles" },
      ],
      description: "Book-matched quartzite waterfall island paired with concealed walnut millwork and commercial prep pantry.",
      ctaLabel: "Book Private Walkthrough",
    },
    {
      id: "infinity-pool",
      number: 3,
      label: "Zero-Edge Infinity Pool",
      subtitle: "Saltwater · Sunken fire lounge",
      floor: "Main Level",
      x: 52,
      y: 74,
      metrics: [
        { label: "Length", value: "68 ft" },
        { label: "View", value: "270° Ocean" },
      ],
      description: "Heated basalt-tiled infinity pool with integrated hydrotherapy spa and outdoor kitchen pavilion.",
      ctaLabel: "Get First Look Access",
    },
  ],
  "Upper Level": [
    {
      id: "primary-suite",
      number: 1,
      label: "Primary Sky Suite",
      subtitle: "Private wrap terrace · Dual dressing galleries",
      floor: "Upper Level",
      x: 38,
      y: 36,
      metrics: [
        { label: "Suite Area", value: "1,180 sq ft" },
        { label: "Glazing", value: "Triple-Pane Low-E" },
      ],
      description: "Panoramic West Vancouver sunset exposure with freestanding travertine soaking tub and steam shower.",
      ctaLabel: "Schedule Private Tour",
    },
    {
      id: "office-gallery",
      number: 2,
      label: "Executive Glass Study",
      subtitle: "Acoustic walnut slats · Fiber redundant",
      floor: "Upper Level",
      x: 68,
      y: 52,
      metrics: [
        { label: "Area", value: "410 sq ft" },
        { label: "Acoustics", value: "STC 58" },
      ],
      description: "Floating steel-and-oak library bridge overlooking the double-height living gallery.",
      ctaLabel: "Get First Look Access",
    },
  ],
  "Lower Wellness": [
    {
      id: "wellness-spa",
      number: 1,
      label: "Private Sauna & Cold Plunge",
      subtitle: "Western red cedar · 4°C plunge",
      floor: "Lower Wellness",
      x: 42,
      y: 48,
      metrics: [
        { label: "Sauna", value: "6-Person Cedar" },
        { label: "Gym", value: "850 sq ft" },
      ],
      description: "Dedicated recovery level with infrared/Finnish sauna, cold plunge, and glass-walled auto gallery.",
      ctaLabel: "Request Private Showing",
    },
  ],
};

export function RealEstateDemoClient({ manifest }: { manifest: CinematicManifest }) {
  const [progress, setProgress] = useState(0);
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [floor, setFloor] = useState<string>("Main Level");
  const [panelOpen, setPanelOpen] = useState(false);
  const [focusRoom, setFocusRoom] = useState("Full Estate");
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const stageLabel =
    progress < 0.25
      ? "Phase 01 · Site Excavation & Bedrock Anchoring"
      : progress < 0.55
        ? "Phase 02 · Architectural Concrete & Structural Steel"
        : progress < 0.85
          ? "Phase 03 · Curtain-Wall Glazing & Interior Millwork"
          : "Phase 04 · Completed Residence at Golden Hour";

  const submitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/cinematic-leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        demoSlug: "real-estate",
        name: form.name,
        email: form.email,
        phone: form.phone,
        service: "Get First Look VIP Access",
        vehicleOrUnit: focusRoom + " (" + floor + ")",
      }),
    });
    const data = await res.json();
    setSubmittedRef(data?.lead?.id || "ESTATE-VIP");
  };

  return (
    <div className="min-h-screen bg-[#05070c] text-white">
      <CinematicNav
        currentSlug="real-estate"
        brand="CRESTLINE ESTATES"
        accent="#34d399"
        scrollProgress={progress}
        lowBandwidth={lowBandwidth}
        onToggleLowBandwidth={() => setLowBandwidth((v) => !v)}
        ctaLabel="Get First Look"
        onCtaClick={() => {
          setSubmittedRef(null);
          setPanelOpen(true);
        }}
      />

      <ScrollSequence
        manifest={manifest}
        scrollHeightVh={320}
        lowBandwidth={lowBandwidth}
        accent="#34d399"
        ariaLabel="Architectural villa construction time-lapse"
        onProgress={(p) => setProgress(p)}
      >
        {() => (
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 pb-16 pt-24 sm:px-12">
            <div className="max-w-3xl">
              <ChapterEyebrow index="01" label={stageLabel} accent="#34d399" />
              <DisplayHeadline className="mt-4">
                FROM RAW EARTH
                <br />
                <span className="text-emerald-400">TO ICONIC FORM.</span>
              </DisplayHeadline>
              <p className="mt-4 max-w-xl text-sm text-white/75 sm:text-base">
                Scroll to scrub the full architectural build sequence from hillside excavation to completed golden-hour residence.
              </p>
            </div>
            <div className="max-w-4xl">
              <MetricStrip
                items={[
                  { label: "Interior Area", value: "7,840 sq ft" },
                  { label: "Bedrooms", value: "5 + Study" },
                  { label: "Offering Price", value: "$12.8M CAD" },
                  { label: "Completion", value: "Q2 2027" },
                ]}
              />
            </div>
          </div>
        )}
      </ScrollSequence>

      {/* Interactive Floor Plan + Hotspots */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <ChapterEyebrow index="02" label="Interactive Architectural Plan" accent="#34d399" />
            <EditorialSectionTitle className="mt-3">Explore Every Level</EditorialSectionTitle>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.keys(FLOOR_HOTSPOTS).map((fl) => (
              <button
                key={fl}
                type="button"
                onClick={() => setFloor(fl)}
                className={
                  "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition " +
                  (floor === fl
                    ? "border-emerald-400 bg-emerald-400/20 text-emerald-200"
                    : "border-white/15 bg-white/5 text-white/70 hover:text-white")
                }
              >
                <Layers className="h-3.5 w-3.5" />
                <span>{fl}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-3xl border border-white/15 bg-[#080e18]">
          {/* Architectural Blueprint SVG Grid + Finished Render Backdrop */}
          <img
            src={manifest.poster}
            alt="Crestline Residence architectural overview"
            className="h-full w-full object-cover opacity-50"
          />
          <svg
            viewBox="0 0 1200 675"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
            aria-hidden="true"
          >
            <rect x="140" y="90" width="920" height="495" fill="none" stroke="#34d399" strokeOpacity="0.45" strokeWidth="2" />
            <line x1="580" y1="90" x2="580" y2="410" stroke="#34d399" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="6 6" />
            <line x1="140" y1="410" x2="1060" y2="410" stroke="#34d399" strokeOpacity="0.4" strokeWidth="1.5" />
            <rect x="340" y="440" width="520" height="110" rx="8" fill="#34d399" fillOpacity="0.12" stroke="#34d399" strokeOpacity="0.5" />
            <text x="160" y="122" fill="#a7f3d0" fontSize="14" fontFamily="monospace">
              {floor.toUpperCase() + " · SCALE 1:100 · WEST VANCOUVER"}
            </text>
          </svg>

          <HotspotLayer
            hotspots={FLOOR_HOTSPOTS[floor]}
            progress={0.5}
            accent="#34d399"
            onAction={(spot) => {
              setFocusRoom(spot.label);
              setSubmittedRef(null);
              setPanelOpen(true);
            }}
          />
        </div>
      </section>

      <SidePanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        title="Get First Look · VIP Access"
        subtitle={"Selected: " + focusRoom + " · " + floor}
        accent="#34d399"
      >
        {submittedRef ? (
          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
            <h3 className="mt-3 font-display text-lg font-semibold">Private Dossier Unlocked</h3>
            <p className="mt-1 text-sm text-white/75">
              Full architectural CAD drawings, pricing sheet, and private site tour dates have been queued for {form.email}.
            </p>
            <div className="mt-3 font-mono text-xs text-emerald-300">Ref: {submittedRef}</div>
          </div>
        ) : (
          <form onSubmit={submitLead} className="space-y-4">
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
            <div>
              <label className="text-xs text-white/65">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+1 (604) 555-0140"
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 py-3 text-sm font-semibold text-black hover:bg-emerald-300"
            >
              <Home className="h-4 w-4" />
              <span>Request Private Showing</span>
            </button>
          </form>
        )}
      </SidePanel>
    </div>
  );
}
