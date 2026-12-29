"use client";

import { useEffect, useState } from "react";
import { Calendar, CheckCircle2, MessageSquare, Sparkles } from "lucide-react";
import {
  ChapterEyebrow,
  CinematicNav,
  DisplayHeadline,
  EditorialSectionTitle,
  MetricStrip,
  ScrollSequence,
  SidePanel,
  WipeReveal,
  type CinematicManifest,
  type LeadRecord,
} from "@/components/cinematic";

const PACKAGES = [
  { name: "Stage 2 Paint Correction + 5-Yr Ceramic", price: "$1,690", time: "2 Days" },
  { name: "Full Front PPF + Ceramic Shield", price: "$2,850", time: "3 Days" },
  { name: "Concours Show-Car Reset", price: "$890", time: "1 Day" },
];

export function DetailingDemoClient({ manifest }: { manifest: CinematicManifest }) {
  const [progress, setProgress] = useState(0);
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [createdLead, setCreatedLead] = useState<LeadRecord | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    vehicleOrUnit: "2025 Porsche 911 Carrera S",
    service: PACKAGES[0].name,
    preferredDate: "2026-12-30",
    preferredTime: "10:00 AM",
  });

  useEffect(() => {
    fetch("/api/cinematic-leads?slug=detailing")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.leads)) setLeads(d.leads);
      })
      .catch(() => {});
  }, []);

  const submitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/cinematic-leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ demoSlug: "detailing", ...form }),
    });
    const data = await res.json();
    if (data?.lead) {
      setCreatedLead(data.lead);
      setLeads((prev) => [data.lead, ...prev]);
    }
  };

  return (
    <div className="min-h-screen bg-[#05070c] text-white">
      <CinematicNav
        currentSlug="detailing"
        brand="OBSIDIAN CERAMIC STUDIO"
        accent="#38bdf8"
        scrollProgress={progress}
        lowBandwidth={lowBandwidth}
        onToggleLowBandwidth={() => setLowBandwidth((v) => !v)}
        ctaLabel="Book Your Detail"
        onCtaClick={() => {
          setCreatedLead(null);
          setPanelOpen(true);
        }}
      />

      <ScrollSequence
        manifest={manifest}
        scrollHeightVh={280}
        lowBandwidth={lowBandwidth}
        accent="#38bdf8"
        ariaLabel="Ceramic detailing studio orbital paint inspection"
        onProgress={(p) => setProgress(p)}
      >
        {() => (
          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between px-6 pb-16 pt-24 sm:px-12">
            <div className="max-w-3xl">
              <ChapterEyebrow index="01" label="Auto Detailing · Paint Correction" accent="#38bdf8" />
              <DisplayHeadline className="mt-4">
                ZERO SWIRLS.
                <br />
                <span className="text-sky-400">LIQUID GLASS.</span>
              </DisplayHeadline>
              <p className="mt-4 max-w-xl text-sm text-white/75 sm:text-base">
                Scroll to orbit the ceramic-cured finish, then scrub the before-and-after decontamination wipe below and book in 30 seconds.
              </p>
            </div>
            <div className="max-w-4xl">
              <MetricStrip
                items={[
                  { label: "Gloss Depth", value: "99.4 GU" },
                  { label: "Swirl Removal", value: "98.5%" },
                  { label: "Booking Time", value: "30 Seconds" },
                  { label: "Auto SMS", value: "Instant" },
                ]}
              />
            </div>
          </div>
        )}
      </ScrollSequence>

      {/* Scroll-Driven Wipe Reveal */}
      <section className="mx-auto max-w-6xl px-6 py-20">
        <ChapterEyebrow index="02" label="Scroll-Driven Mask Reveal" accent="#38bdf8" />
        <EditorialSectionTitle className="mt-3">Wash Away Every Imperfection</EditorialSectionTitle>
        <p className="mt-2 max-w-2xl text-sm text-white/65">
          Scroll naturally to watch the ceramic mirror finish wipe across road grime — or drag the handle manually to inspect every reflection.
        </p>
        <div className="mt-8">
          <WipeReveal
            beforeSrc="/cinematic/media/detailing-before.webp"
            afterSrc="/cinematic/media/detailing-after.webp"
            accent="#38bdf8"
          />
        </div>
      </section>

      {/* Live Shop Lead Dashboard */}
      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="rounded-3xl border border-white/15 bg-[#080d17] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <ChapterEyebrow index="03" label="Live Bay Intake & Automated SMS" accent="#38bdf8" />
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">Studio Lead Dashboard</h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setCreatedLead(null);
                setPanelOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-sky-400 px-5 py-2.5 text-xs font-semibold text-black hover:bg-sky-300"
            >
              <Calendar className="h-4 w-4" />
              <span>Book Your Detail (30s)</span>
            </button>
          </div>

          <div className="mt-6 space-y-3">
            {leads.slice(0, 5).map((lead) => (
              <div
                key={lead.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/45 px-4 py-3.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-sm font-semibold text-white">{lead.name}</span>
                    <span className="rounded-full bg-sky-400/15 px-2 py-0.5 font-mono text-[10px] text-sky-300">
                      {lead.vehicleOrUnit || "Exotic Coupe"}
                    </span>
                  </div>
                  <div className="mt-0.5 text-xs text-white/60">
                    {lead.service} · {lead.preferredDate || "Next Open Bay"} {lead.preferredTime || ""}
                  </div>
                  {lead.smsPreview && (
                    <div className="mt-1.5 flex items-center gap-1.5 font-mono text-[10px] text-emerald-300/90">
                      <MessageSquare className="h-3 w-3 shrink-0" />
                      <span>{"SMS Sent: " + lead.smsPreview}</span>
                    </div>
                  )}
                </div>
                <span className="rounded-full border border-emerald-400/35 bg-emerald-400/15 px-3 py-1 font-mono text-[10px] uppercase text-emerald-300">
                  {lead.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <SidePanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        title="Book Your Detail"
        subtitle="Instant bay reservation + automatic SMS confirmation"
        accent="#38bdf8"
      >
        {createdLead ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-emerald-400/35 bg-emerald-400/10 p-5 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
              <h3 className="mt-3 font-display text-lg font-semibold">Bay Reserved!</h3>
              <p className="mt-1 text-xs text-white/75">
                Added live to the Studio Lead Dashboard below.
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-black/60 p-4">
              <div className="font-mono text-[10px] uppercase tracking-wider text-sky-300">
                Customer SMS Dispatched
              </div>
              <p className="mt-2 text-xs leading-relaxed text-white/85">{createdLead.smsPreview}</p>
            </div>
          </div>
        ) : (
          <form onSubmit={submitBooking} className="space-y-3.5">
            <div>
              <label className="text-xs text-white/65">Package</label>
              <select
                value={form.service}
                onChange={(e) => setForm((f) => ({ ...f, service: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2.5 text-sm text-white"
              >
                {PACKAGES.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name + " (" + p.price + ")"}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs text-white/65">Date</label>
                <input
                  type="date"
                  value={form.preferredDate}
                  onChange={(e) => setForm((f) => ({ ...f, preferredDate: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-white/65">Time</label>
                <select
                  value={form.preferredTime}
                  onChange={(e) => setForm((f) => ({ ...f, preferredTime: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-sm text-white"
                >
                  {["9:00 AM", "10:00 AM", "1:30 PM", "3:30 PM"].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs text-white/65">Vehicle</label>
              <input
                required
                value={form.vehicleOrUnit}
                onChange={(e) => setForm((f) => ({ ...f, vehicleOrUnit: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-white/65">Your Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Alex Mercer"
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs text-white/65">Email</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="alex@domain.com"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs text-white/65">Phone (SMS)</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+1 (604) 555-0188"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-400 py-3 text-sm font-semibold text-black hover:bg-sky-300"
            >
              <Sparkles className="h-4 w-4" />
              <span>Confirm Bay & Send SMS</span>
            </button>
          </form>
        )}
      </SidePanel>
    </div>
  );
}
