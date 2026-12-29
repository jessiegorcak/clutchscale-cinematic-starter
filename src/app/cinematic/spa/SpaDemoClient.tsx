"use client";

import { useState } from "react";
import { CheckCircle2, KeyRound, Sparkles, Waves } from "lucide-react";
import {
  ChapterEyebrow,
  CinematicNav,
  DisplayHeadline,
  EditorialSectionTitle,
  MetricStrip,
  ScrollSequence,
  SidePanel,
  type CinematicManifest,
} from "@/components/cinematic";

interface SpaZone {
  id: string;
  name: string;
  temp: string;
  price: string;
  capacity: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  desc: string;
}

const SPA_ZONES: SpaZone[] = [
  { id: "pool", name: "Skyline Infinity Pool", temp: "38°C Thermal", price: "$95 / 2h", capacity: "12 Guests", x: 10, y: 14, w: 46, h: 36, color: "#2dd4bf", desc: "Heated mineral infinity pool cantilevered over the twilight skyline." },
  { id: "sauna", name: "Western Cedar Sauna", temp: "88°C Dry", price: "$85 / 90m", capacity: "6 Guests", x: 60, y: 14, w: 30, h: 28, color: "#f59e0b", desc: "Panoramic glass Finnish sauna infused with eucalyptus steam." },
  { id: "plunge", name: "Glacial Cold Plunge", temp: "4°C Recovery", price: "Included", capacity: "2 Guests", x: 60, y: 46, w: 30, h: 20, color: "#38bdf8", desc: "Dual ozone-filtered cold immersion basins for contrast therapy." },
  { id: "cabana", name: "Private Sky Cabana 04", temp: "Heated Daybed", price: "$240 / 3h", capacity: "4 Guests", x: 10, y: 56, w: 46, h: 30, color: "#a78bfa", desc: "Secluded lounge suite with private fireplace, herbal tea service, and sound bath." },
];

export function SpaDemoClient({ manifest }: { manifest: CinematicManifest }) {
  const [progress, setProgress] = useState(0);
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [selectedZone, setSelectedZone] = useState<SpaZone>(SPA_ZONES[0]);
  const [panelOpen, setPanelOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", date: "2026-12-30", time: "7:00 PM" });
  const [keyCard, setKeyCard] = useState<{ code: string; guest: string; zone: string; slot: string } | null>(null);

  const issueKeyCard = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/cinematic-leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        demoSlug: "spa",
        name: form.name,
        email: form.email,
        service: "Rooftop Thermal Pass — " + selectedZone.name,
        preferredDate: form.date,
        preferredTime: form.time,
        vehicleOrUnit: selectedZone.name,
      }),
    });
    const data = await res.json();
    const code = "AETHER-" + String(data?.lead?.id || "7789").slice(-6).toUpperCase();
    setKeyCard({
      code,
      guest: form.name,
      zone: selectedZone.name,
      slot: form.date + " · " + form.time,
    });
  };

  return (
    <div className="min-h-screen bg-[#05070c] text-white">
      <CinematicNav
        currentSlug="spa"
        brand="AETHER ROOFTOP SPA"
        accent="#2dd4bf"
        scrollProgress={progress}
        lowBandwidth={lowBandwidth}
        onToggleLowBandwidth={() => setLowBandwidth((v) => !v)}
        ctaLabel="Reserve & Get Key"
        onCtaClick={() => {
          setKeyCard(null);
          setPanelOpen(true);
        }}
      />

      <ScrollSequence
        manifest={manifest}
        scrollHeightVh={300}
        lowBandwidth={lowBandwidth}
        accent="#2dd4bf"
        ariaLabel="Rooftop infinity pool rising and tilting into a top-down thermal spa map"
        onProgress={(p) => setProgress(p)}
      >
        {() => (
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 pb-16 pt-24 sm:px-12">
            <div className="max-w-3xl">
              <ChapterEyebrow index="01" label="Rise-and-Tilt · Rooftop Bathhouse" accent="#2dd4bf" />
              <DisplayHeadline className="mt-4">
                STILL WATER.
                <br />
                <span className="text-teal-300">ELEVATED RITUAL.</span>
              </DisplayHeadline>
              <p className="mt-4 max-w-xl text-sm text-white/75 sm:text-base">
                Scroll to rise above the steaming infinity pool and tilt straight into our interactive rooftop floor map.
              </p>
            </div>
            <div className="max-w-4xl">
              <MetricStrip
                items={[
                  { label: "Elevation", value: "Level 44 Roof" },
                  { label: "Thermal Circuit", value: "38°C / 88°C / 4°C" },
                  { label: "Access", value: "Digital NFC Key" },
                  { label: "Evening Hours", value: "Until 11:30 PM" },
                ]}
              />
            </div>
          </div>
        )}
      </ScrollSequence>

      <section className="mx-auto max-w-7xl px-6 py-20">
        <ChapterEyebrow index="02" label="Top-Down Rooftop Deck Map" accent="#2dd4bf" />
        <EditorialSectionTitle className="mt-3">Tap a Room to Issue Your Key Card</EditorialSectionTitle>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-white/15 bg-[#071018] p-4 lg:col-span-8">
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(45,212,191,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(45,212,191,0.2) 1px, transparent 1px)",
                backgroundSize: "36px 36px",
              }}
            />
            {SPA_ZONES.map((z) => {
              const active = selectedZone.id === z.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedZone(z)}
                  style={{
                    left: z.x + "%",
                    top: z.y + "%",
                    width: z.w + "%",
                    height: z.h + "%",
                    borderColor: active ? z.color : "rgba(255,255,255,0.2)",
                    backgroundColor: active ? z.color + "26" : "rgba(0,0,0,0.55)",
                  }}
                  className="absolute flex flex-col justify-between rounded-2xl border p-3.5 text-left backdrop-blur-md transition hover:scale-[1.01]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: z.color }}>
                      {z.temp}
                    </span>
                    <span className="font-mono text-[10px] text-white/60">{z.price}</span>
                  </div>
                  <div>
                    <div className="font-display text-sm font-semibold text-white sm:text-base">{z.name}</div>
                    <div className="text-[11px] text-white/55">{z.capacity}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-white/15 bg-[#080f18] p-6 lg:col-span-4">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: selectedZone.color }}>
                <Waves className="h-3.5 w-3.5" />
                <span>{selectedZone.temp}</span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">{selectedZone.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/70">{selectedZone.desc}</p>
              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="font-mono text-[9px] uppercase text-white/45">Rate</div>
                  <div className="font-semibold text-white">{selectedZone.price}</div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="font-mono text-[9px] uppercase text-white/45">Capacity</div>
                  <div className="font-semibold text-white">{selectedZone.capacity}</div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setKeyCard(null);
                setPanelOpen(true);
              }}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-300 py-3 text-sm font-semibold text-black hover:bg-teal-200"
            >
              <KeyRound className="h-4 w-4" />
              <span>Book &amp; Issue Digital Key Card</span>
            </button>
          </div>
        </div>
      </section>

      <SidePanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        title="Rooftop Access & Digital Key"
        subtitle={selectedZone.name + " · " + selectedZone.price}
        accent="#2dd4bf"
      >
        {keyCard ? (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-3xl border border-teal-300/40 bg-gradient-to-br from-[#0c2426] via-[#07131a] to-[#05070c] p-6 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-teal-300">
                  AETHER · NFC ELEVATOR PASS
                </span>
                <KeyRound className="h-5 w-5 text-teal-300" />
              </div>
              <div className="mt-6 font-display text-2xl font-semibold text-white">{keyCard.guest}</div>
              <div className="mt-1 text-xs text-white/70">{keyCard.zone}</div>
              <div className="mt-5 flex items-end justify-between border-t border-white/15 pt-4">
                <div>
                  <div className="font-mono text-[9px] uppercase text-white/45">Access Window</div>
                  <div className="font-mono text-xs text-white">{keyCard.slot}</div>
                </div>
                <div className="rounded-lg border border-teal-300/40 bg-teal-300/15 px-3 py-1.5 font-mono text-xs font-semibold text-teal-200">
                  {keyCard.code}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-emerald-400/25 bg-emerald-400/10 p-3 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Tap at the Level 44 lift reader for instant private-floor access.</span>
            </div>
          </div>
        ) : (
          <form onSubmit={issueKeyCard} className="space-y-4">
            <div>
              <label className="text-xs text-white/65">Guest Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Jessie Gorcak"
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-white/65">Email (for Apple Wallet pass)</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="guest@domain.com"
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs text-white/65">Date</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-white/65">Session</label>
                <select
                  value={form.time}
                  onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-sm text-white"
                >
                  {["4:00 PM", "7:00 PM", "9:00 PM"].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-300 py-3 text-sm font-semibold text-black hover:bg-teal-200"
            >
              <Sparkles className="h-4 w-4" />
              <span>Issue Digital Key Card</span>
            </button>
          </form>
        )}
      </SidePanel>
    </div>
  );
}
