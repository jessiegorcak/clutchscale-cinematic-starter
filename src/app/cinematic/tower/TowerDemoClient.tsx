"use client";

import { useState } from "react";
import { Building2, CheckCircle2 } from "lucide-react";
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

const TOWER_FLOORS: Record<string, { price: string; area: string; spots: HotspotItem[] }> = {
  "Floor 74 · Sky Penthouse": {
    price: "$18.4M USD",
    area: "9,600 sq ft",
    spots: [
      {
        id: "sky-salon",
        number: 1,
        label: "Double-Height Sky Salon",
        subtitle: "360° Palm & Burj vista",
        floor: "Floor 74",
        x: 38,
        y: 34,
        metrics: [
          { label: "Height", value: "26 ft" },
          { label: "Glazing", value: "Curved Acoustic" },
        ],
        description: "Floating marble staircase and private elevator foyer opening straight into the cloud-level salon.",
        ctaLabel: "Book Private Viewing",
      },
      {
        id: "sky-terrace",
        number: 2,
        label: "Cantilevered Plunge Terrace",
        subtitle: "Heated glass-edge pool at 310m altitude",
        floor: "Floor 74",
        x: 68,
        y: 48,
        metrics: [
          { label: "Deck", value: "2,100 sq ft" },
          { label: "Orientation", value: "Sunset West" },
        ],
        description: "Wind-baffled sky garden with outdoor cinema wall and private dining pergola.",
        ctaLabel: "Reserve Floor 74 Viewing",
      },
      {
        id: "master-wing",
        number: 3,
        label: "Private Primary Wing",
        subtitle: "Spa bath · Private dressing vault",
        floor: "Floor 74",
        x: 48,
        y: 68,
        metrics: [
          { label: "Suite", value: "1,850 sq ft" },
          { label: "Finish", value: "Calacatta Viola" },
        ],
        description: "Acoustic-isolated sleeping sanctuary with automated blackout linen and panoramic soaking tub.",
        ctaLabel: "Inquire About Penthouse",
      },
    ],
  },
  "Floor 58 · Signature Duplex": {
    price: "$9.2M USD",
    area: "5,400 sq ft",
    spots: [
      {
        id: "duplex-kitchen",
        number: 1,
        label: "Show Kitchen & Wine Vault",
        subtitle: "Boffi Italian cabinetry",
        floor: "Floor 58",
        x: 42,
        y: 42,
        metrics: [
          { label: "Appliances", value: "Miele ArtLine" },
          { label: "Dining", value: "12-Seat" },
        ],
        description: "Sculptural bronze-and-stone kitchen overlooking Marina twilight skyline.",
        ctaLabel: "Book Duplex Viewing",
      },
      {
        id: "duplex-lounge",
        number: 2,
        label: "Sunset Loggia Lounge",
        subtitle: "Indoor-outdoor climate controlled",
        floor: "Floor 58",
        x: 66,
        y: 60,
        metrics: [
          { label: "Area", value: "940 sq ft" },
          { label: "Service", value: "24/7 Butler" },
        ],
        description: "Seamless indoor-outdoor terrace with concealed misting and architectural lighting scenes.",
        ctaLabel: "Book Duplex Viewing",
      },
    ],
  },
  "Floor 42 · Horizon Residence": {
    price: "$4.6M USD",
    area: "3,150 sq ft",
    spots: [
      {
        id: "horizon-living",
        number: 1,
        label: "Corner Glass Pavilion",
        subtitle: "270° Marina & Gulf panorama",
        floor: "Floor 42",
        x: 50,
        y: 50,
        metrics: [
          { label: "Bedrooms", value: "3 En-Suite" },
          { label: "Handover", value: "Q4 2027" },
        ],
        description: "Full-width corner residence with smart KNX home automation and private valet bay.",
        ctaLabel: "Book Horizon Viewing",
      },
    ],
  },
};

export function TowerDemoClient({ manifest }: { manifest: CinematicManifest }) {
  const [progress, setProgress] = useState(0);
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [selectedFloor, setSelectedFloor] = useState(Object.keys(TOWER_FLOORS)[0]);
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState(Object.keys(TOWER_FLOORS)[0]);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const activeFloor = TOWER_FLOORS[selectedFloor];

  const submitViewing = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/cinematic-leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        demoSlug: "tower",
        name: form.name,
        email: form.email,
        phone: form.phone,
        service: "Private Tower Viewing",
        vehicleOrUnit: selectedUnit,
      }),
    });
    const data = await res.json();
    setSubmittedRef(data?.lead?.id || "AURELIA-VIP");
  };

  return (
    <div className="min-h-screen bg-[#05070c] text-white">
      <CinematicNav
        currentSlug="tower"
        brand="AURELIA TOWER DUBAI"
        accent="#eab308"
        scrollProgress={progress}
        lowBandwidth={lowBandwidth}
        onToggleLowBandwidth={() => setLowBandwidth((v) => !v)}
        ctaLabel="Book Viewing"
        onCtaClick={() => {
          setSubmittedRef(null);
          setPanelOpen(true);
        }}
      />

      <ScrollSequence
        manifest={manifest}
        scrollHeightVh={300}
        lowBandwidth={lowBandwidth}
        accent="#eab308"
        ariaLabel="Dubai supertall luxury tower cloud fly-in"
        onProgress={(p) => setProgress(p)}
      >
        {({ progress: p }) => (
          <>
            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 pb-16 pt-24 sm:px-12">
              <div className="max-w-3xl">
                <ChapterEyebrow index="01" label="Supertall Residences · Cloud Fly-In" accent="#eab308" />
                <DisplayHeadline className="mt-4">
                  ABOVE THE
                  <br />
                  <span className="text-yellow-400">CLOUDLINE.</span>
                </DisplayHeadline>
                <p className="mt-4 max-w-xl text-sm text-white/75 sm:text-base">
                  Scroll to glide through the golden cloud layer toward Aurelia Tower, then slice open the architectural dollhouse cross-section below.
                </p>
              </div>
              <div className="max-w-4xl">
                <MetricStrip
                  items={[
                    { label: "Tower Height", value: "362 Meters" },
                    { label: "Residences", value: "84 Private Floors" },
                    { label: "Starting From", value: "$4.6M USD" },
                    { label: "Sky Club", value: "Level 70" },
                  ]}
                />
              </div>
            </div>
            {/* Resting-frame hotspot that fades in at end of fly-in */}
            <HotspotLayer
              progress={p}
              accent="#eab308"
              hotspots={[
                {
                  id: "crown-penthouse",
                  number: "74",
                  label: "Crown Sky Penthouse",
                  subtitle: "310m altitude · Private sky pool",
                  x: 52,
                  y: 32,
                  startProgress: 0.72,
                  endProgress: 1,
                  description: "Full-floor crowning residence with private high-speed lift and 360-degree Arabian Gulf views.",
                  ctaLabel: "Book Penthouse Viewing",
                },
              ]}
              onAction={() => {
                setSelectedUnit("Floor 74 · Sky Penthouse");
                setPanelOpen(true);
              }}
            />
          </>
        )}
      </ScrollSequence>

      {/* Dollhouse Cross-Section Explorer */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <ChapterEyebrow index="02" label="Facade Cutaway · Dollhouse Cross-Section" accent="#eab308" />
            <EditorialSectionTitle className="mt-3">Inspect Any Floor Inside</EditorialSectionTitle>
          </div>
          <div className="flex items-center gap-3">
            <select
              aria-label="Select tower floor"
              value={selectedFloor}
              onChange={(e) => {
                setSelectedFloor(e.target.value);
                setSelectedUnit(e.target.value);
              }}
              className="rounded-xl border border-yellow-400/40 bg-[#0b101b] px-4 py-2.5 text-sm font-medium text-white"
            >
              {Object.keys(TOWER_FLOORS).map((fl) => (
                <option key={fl} value={fl}>
                  {fl}
                </option>
              ))}
            </select>
            <div className="hidden rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 font-mono text-xs text-yellow-300 sm:block">
              {activeFloor.price} · {activeFloor.area}
            </div>
          </div>
        </div>

        <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-3xl border border-white/15 bg-black shadow-2xl">
          <img
            src="/cinematic/media/tower-dollhouse.webp"
            alt="Aurelia Tower architectural dollhouse cross-section"
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/25" />
          <HotspotLayer
            hotspots={activeFloor.spots}
            progress={0.5}
            accent="#eab308"
            onAction={(spot) => {
              setSelectedUnit(selectedFloor + " — " + spot.label);
              setSubmittedRef(null);
              setPanelOpen(true);
            }}
          />
        </div>
      </section>

      <SidePanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        title="Book a Private Viewing"
        subtitle={selectedUnit}
        accent="#eab308"
      >
        {submittedRef ? (
          <div className="rounded-2xl border border-emerald-400/35 bg-emerald-400/10 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
            <h3 className="mt-3 font-display text-lg font-semibold">Private Viewing Requested</h3>
            <p className="mt-1 text-xs text-white/75">
              Our Dubai Private Office will arrange chauffeur transfer or live 4K walkthrough for {selectedUnit}.
            </p>
            <div className="mt-3 font-mono text-xs text-emerald-300">Ref: {submittedRef}</div>
          </div>
        ) : (
          <form onSubmit={submitViewing} className="space-y-4">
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
                placeholder="investor@domain.com"
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-white/65">WhatsApp / Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                placeholder="+971 50 555 0199"
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 py-3 text-sm font-semibold text-black hover:bg-yellow-300"
            >
              <Building2 className="h-4 w-4" />
              <span>Confirm Private Viewing</span>
            </button>
          </form>
        )}
      </SidePanel>
    </div>
  );
}
