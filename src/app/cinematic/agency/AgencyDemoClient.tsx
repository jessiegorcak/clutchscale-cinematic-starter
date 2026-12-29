"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { ArrowDown, ArrowLeft, ArrowUpRight, CheckCircle2, RotateCcw, Sparkles, X } from "lucide-react";
import { usePerformanceTier } from "@/components/engine/usePerformanceTier";
import type { GlassCarouselCard } from "@/components/cinematic";

const AgencyCanvas = dynamic(() => import("./AgencyCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#05060b]">
      <div className="flex flex-col items-center gap-4">
        <svg viewBox="0 0 120 60" className="h-14 w-28 animate-pulse" fill="none">
          <path
            d="M30 12 C12 12 12 48 30 48 C48 48 72 12 90 12 C108 12 108 48 90 48 C72 48 48 12 30 12 Z"
            stroke="#f5b841"
            strokeWidth="2.5"
          />
        </svg>
        <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-amber-300/75">
          Initializing 56,000 GPU Particles…
        </span>
      </div>
    </div>
  ),
});

const PROJECTS: GlassCarouselCard[] = [
  {
    id: "aetheris",
    tag: "Spatial OS",
    title: "Aetheris Vision",
    subtitle: "Interactive 3D product launch & spatial commerce",
    metric: "3.8× Conversion Lift",
    accent: "#a855f7",
    secondary: "#ec4899",
  },
  {
    id: "solstice",
    tag: "Quantum FinTech",
    title: "Solstice Labs",
    subtitle: "Real-time WebGL liquidity engine & brand flagship",
    metric: "60 FPS Global Launch",
    accent: "#22d3ee",
    secondary: "#a855f7",
  },
  {
    id: "vespera",
    tag: "Hypercar Atelier",
    title: "Vespera GT-X",
    subtitle: "Scroll-driven showroom configurator & private reserve",
    metric: "$14.2M Pre-Orders",
    accent: "#f5b841",
    secondary: "#ec4899",
  },
  {
    id: "kinetik",
    tag: "Spatial Audio",
    title: "Kinetik Studio",
    subtitle: "Acoustic particle visualizer & reactive editorial",
    metric: "Site of the Day",
    accent: "#ec4899",
    secondary: "#22d3ee",
  },
  {
    id: "helios",
    tag: "Orbital Robotics",
    title: "Helios Dynamics",
    subtitle: "Telemetry flythrough & autonomous fleet showcase",
    metric: "420K Launch Views",
    accent: "#38bdf8",
    secondary: "#f5b841",
  },
];

const CHAPTERS = [
  { id: "loop", label: "01", title: "Wireframe Loop", target: 0.0 },
  { id: "morph", label: "02", title: "Particle Morph", target: 0.32 },
  { id: "carousel", label: "03", title: "Glass Showcase", target: 0.56 },
  { id: "flythrough", label: "04", title: "Core & Tunnel", target: 0.84 },
];

declare global {
  interface Window {
    __AGENCY_DEMO__?: {
      setProgress: (p: number) => void;
      getProgress: () => number;
      getFps: () => number;
      getParticleCount: () => number;
      getTier: () => string;
    };
  }
}

export function AgencyDemoClient() {
  const profile = usePerformanceTier();
  const scrollProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const fpsRef = useRef(60);
  const manualOverrideRef = useRef(0);

  const [activeChapter, setActiveChapter] = useState(0);
  const [focusedProject, setFocusedProject] = useState(0);
  const [fpsDisplay, setFpsDisplay] = useState(60);
  const [scrollPct, setScrollPct] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [leadSent, setLeadSent] = useState(false);
  const [leadBusy, setLeadBusy] = useState(false);
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadNotes, setLeadNotes] = useState("");

  const desktopParticleTarget = 56000;
  const activeParticleCount = profile.enableWebGL
    ? Math.max(8000, Math.round(desktopParticleTarget * Math.max(0.25, Math.min(1, profile.particleScale))))
    : 0;

  const updateChapterFromProgress = useCallback((p: number) => {
    const idx = p < 0.16 ? 0 : p < 0.43 ? 1 : p < 0.72 ? 2 : 3;
    setActiveChapter((prev) => (prev === idx ? prev : idx));
    setScrollPct(Math.round(p * 100));
  }, []);

  // Expose deterministic control & telemetry hook for verification and demos
  useEffect(() => {
    window.__AGENCY_DEMO__ = {
      setProgress: (p: number) => {
        const clamped = Math.max(0, Math.min(1, p));
        manualOverrideRef.current = performance.now();
        scrollProgressRef.current = clamped;
        updateChapterFromProgress(clamped);
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        if (lenisRef.current) {
          lenisRef.current.scrollTo(clamped * maxScroll, { immediate: true });
        } else {
          window.scrollTo({ top: clamped * maxScroll, behavior: "instant" as ScrollBehavior });
        }
      },
      getProgress: () => scrollProgressRef.current,
      getFps: () => fpsRef.current,
      getParticleCount: () => activeParticleCount,
      getTier: () => profile.tier,
    };
    return () => {
      delete window.__AGENCY_DEMO__;
    };
  }, [activeParticleCount, profile.tier, updateChapterFromProgress]);

  // Lenis smooth scroll + seamless loop-back
  useEffect(() => {
    if (!profile.enableWebGL) return;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.3,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const y = window.scrollY;
      const p = Math.max(0, Math.min(1, y / maxScroll));

      const recentlyOverridden = performance.now() - manualOverrideRef.current < 150;
      if (recentlyOverridden) return;

      // Seamless loop-back when user reaches the very end of the golden tunnel
      if (p >= 0.996) {
        scrollProgressRef.current = 0;
        lenis.scrollTo(2, { immediate: true });
        updateChapterFromProgress(0);
        return;
      }

      scrollProgressRef.current = p;
      updateChapterFromProgress(p);
    };

    lenis.on("scroll", onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [profile.enableWebGL, updateChapterFromProgress]);

  const jumpToProgress = (target: number) => {
    setMenuOpen(false);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target * maxScroll, { duration: 1.2 });
    } else {
      window.scrollTo({ top: target * maxScroll, behavior: "smooth" });
    }
  };

  const handleFpsSample = useCallback((fps: number) => {
    fpsRef.current = fps;
    setFpsDisplay(fps);
  }, []);

  const submitLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadEmail.trim()) return;
    setLeadBusy(true);
    try {
      await fetch("/api/cinematic-leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          demoSlug: "agency",
          name: leadName.trim(),
          email: leadEmail.trim(),
          notes: leadNotes.trim() || "Nebula Studio / ClutchScale AI Flagship 3D Inquiry",
        }),
      });
      setLeadSent(true);
    } finally {
      setLeadBusy(false);
    }
  };

  // Accessible fallback for prefers-reduced-motion or no-WebGL devices
  if (!profile.enableWebGL) {
    return (
      <div className="min-h-screen bg-[#05060b] text-white">
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[#05060b]/85 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <GeometricLogo />
            <div>
              <div className="font-display text-sm font-semibold tracking-[0.18em]">NEBULA STUDIO</div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-amber-300/75">
                Concept by ClutchScale AI
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="rounded-full border border-white/25 bg-white/5 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white hover:bg-white/15"
            >
              MENU
            </button>
            <button
              type="button"
              onClick={() => setContactOpen(true)}
              className="rounded-full border border-amber-300/50 bg-amber-400/15 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-amber-200 hover:bg-amber-400/25"
            >
              CONTACT
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-6 py-20">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Reduced-Motion / Lightweight Showcase</span>
          </div>
          <h1 className="font-display text-5xl font-bold tracking-tight sm:text-7xl">
            CREATIVE DIGITAL EXPERIENCES
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/70">
            Award-level WebGL flagship websites engineered by ClutchScale AI — featuring 56,000+ GPU-morphed
            particles, frosted transmission glass carousels, and seamless spline camera flythroughs.
          </p>

          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {PROJECTS.map((project, idx) => (
              <div
                key={project.id}
                className="rounded-2xl border border-white/15 bg-white/[0.04] p-6 backdrop-blur-xl"
                style={{ boxShadow: `0 0 36px ${project.accent}18` }}
              >
                <div className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: project.accent }}>
                  0{idx + 1} · {project.tag}
                </div>
                <h2 className="mt-3 font-display text-2xl font-semibold">{project.title}</h2>
                <p className="mt-2 text-sm text-white/65">{project.subtitle}</p>
                <div className="mt-5 border-t border-white/10 pt-4 font-display text-base font-semibold text-amber-300">
                  {project.metric}
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="relative bg-[#05060b] text-white selection:bg-amber-400/30">
      {/* Fixed Full-Viewport 3D WebGL Canvas */}
      <div className="fixed inset-0 z-0 h-screen w-screen overflow-hidden">
        <AgencyCanvas
          scrollProgressRef={scrollProgressRef}
          profile={profile}
          projects={PROJECTS}
          particleCount={desktopParticleTarget}
          onFocusChange={setFocusedProject}
          onFpsSample={handleFpsSample}
        />
      </div>

      {/* Minimal Award-Level Top Bar (Logo + Pill MENU & CONTACT) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-6 py-5 sm:px-10 sm:py-6">
        <Link
          href="/cinematic/agency"
          className="pointer-events-auto group flex items-center gap-3.5"
          aria-label="Nebula Studio — Concept by ClutchScale AI"
        >
          <GeometricLogo />
          <div className="hidden sm:block">
            <div className="font-display text-xs font-semibold uppercase tracking-[0.24em] text-white">
              Nebula Studio
            </div>
            <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-amber-300/75">
              Concept by ClutchScale AI
            </div>
          </div>
        </Link>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="rounded-full border border-white/25 bg-black/35 px-5 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-white backdrop-blur-md transition hover:border-amber-300/70 hover:bg-white/10"
          >
            MENU
          </button>
          <button
            type="button"
            onClick={() => setContactOpen(true)}
            className="rounded-full border border-amber-300/55 bg-amber-400/15 px-5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-200 backdrop-blur-md transition hover:bg-amber-400/30 hover:text-white"
          >
            CONTACT
          </button>
        </div>
      </header>

      {/* Subtle Contextual Act Caption (non-intrusive so 3D hero dominates) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-20 flex justify-center px-6">
        {activeChapter === 0 && (
          <div className="flex flex-col items-center gap-2 text-center">
            <span className="font-mono text-[10px] uppercase tracking-[0.34em] text-amber-300/80">
              Nebula Studio · ClutchScale Cinematic Engine
            </span>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-white/65">
              <ArrowDown className="h-3.5 w-3.5 animate-bounce text-amber-300" />
              <span>Scroll to ignite</span>
            </div>
          </div>
        )}

        {activeChapter === 2 && PROJECTS[focusedProject] && (
          <div className="rounded-full border border-white/15 bg-black/45 px-5 py-2 backdrop-blur-md">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/55">
              Featured Work ·{" "}
            </span>
            <span className="font-display text-xs font-semibold text-white">
              {PROJECTS[focusedProject].title}
            </span>
            <span className="mx-2 text-white/30">|</span>
            <span
              className="font-mono text-[11px] font-semibold"
              style={{ color: PROJECTS[focusedProject].accent }}
            >
              {PROJECTS[focusedProject].metric}
            </span>
          </div>
        )}

        {activeChapter === 3 && (
          <div className="rounded-full border border-purple-400/35 bg-black/45 px-5 py-2 backdrop-blur-md">
            <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-purple-300">
              Core Flythrough → Golden Portal Loop
            </span>
          </div>
        )}
      </div>

      {/* Bottom HUD: Chapter Scrub Pills + Live Telemetry */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-wrap items-center justify-between gap-3 px-6 py-4 sm:px-10 sm:py-5">
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/10 bg-black/45 p-1 backdrop-blur-md">
          {CHAPTERS.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => jumpToProgress(ch.target)}
              className={
                "rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition " +
                (activeChapter === idx
                  ? "bg-amber-400 text-black font-semibold"
                  : "text-white/60 hover:text-white")
              }
            >
              <span className="mr-1 opacity-75">{ch.label}</span>
              <span className="hidden md:inline">{ch.title}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => jumpToProgress(0)}
            title="Restart seamless loop"
            className="rounded-full p-1.5 text-white/55 transition hover:bg-white/10 hover:text-amber-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="pointer-events-auto hidden items-center gap-3 rounded-full border border-white/10 bg-black/45 px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/65 backdrop-blur-md sm:flex">
          <span className="text-amber-300">{activeParticleCount.toLocaleString()} PTS</span>
          <span className="text-white/25">·</span>
          <span>{fpsDisplay >= 24 ? `${fpsDisplay} FPS` : profile.tier.toUpperCase() + " TIER"}</span>
          <span className="text-white/25">·</span>
          <span>{scrollPct}%</span>
        </div>
      </footer>

      {/* Scroll Journey Spacer (600vh for silky 4-act scroll + seamless loop) */}
      <div className="relative z-10 pointer-events-none" style={{ height: "600vh" }} aria-hidden="true" />

      {/* Full-Screen Frosted MENU Overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex flex-col justify-between bg-[#05060b]/90 p-6 backdrop-blur-2xl sm:p-12">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <GeometricLogo />
              <span className="font-display text-sm font-semibold uppercase tracking-[0.24em]">
                Nebula Studio
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white hover:bg-white/10"
            >
              <X className="h-4 w-4" />
              <span>Close</span>
            </button>
          </div>

          <nav className="my-auto grid max-w-4xl gap-4">
            {CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpToProgress(ch.target)}
                className="group flex items-baseline justify-between border-b border-white/10 py-4 text-left transition hover:border-amber-300/60"
              >
                <div className="flex items-baseline gap-6">
                  <span className="font-mono text-xs text-amber-300/80">{ch.label}</span>
                  <span className="font-display text-3xl font-semibold text-white transition group-hover:translate-x-2 group-hover:text-amber-200 sm:text-5xl">
                    {ch.title}
                  </span>
                </div>
                <ArrowUpRight className="h-6 w-6 text-white/40 transition group-hover:text-amber-300" />
              </button>
            ))}
          </nav>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono text-xs text-white/60">
            <Link href="/cinematic" className="inline-flex items-center gap-2 hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to ClutchScale Cinematic Hub</span>
            </Link>
            <span>Engineered with R3F · Custom GLSL · Lenis · PostFX</span>
          </div>
        </div>
      )}

      {/* CONTACT Inquiry Slide-Over Drawer */}
      {contactOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col justify-between border-l border-white/15 bg-[#0a0c14]/95 p-7 backdrop-blur-2xl">
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-amber-300">
                    Start a Flagship Build
                  </div>
                  <h2 className="mt-1 font-display text-2xl font-semibold">Commission Your 3D Site</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setContactOpen(false)}
                  className="rounded-full border border-white/15 p-2 text-white/70 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {leadSent ? (
                <div className="mt-10 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-6">
                  <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                  <h3 className="mt-3 font-display text-lg font-semibold">Inquiry Received</h3>
                  <p className="mt-2 text-sm text-white/70">
                    ClutchScale AI has logged your brief and will follow up with a custom 3D architecture plan.
                  </p>
                </div>
              ) : (
                <form onSubmit={submitLead} className="mt-8 space-y-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-amber-300 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">
                      Work Email
                    </label>
                    <input
                      type="email"
                      required
                      value={leadEmail}
                      onChange={(e) => setLeadEmail(e.target.value)}
                      placeholder="alex@company.com"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-amber-300 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">
                      Vision & Timeline
                    </label>
                    <textarea
                      rows={4}
                      value={leadNotes}
                      onChange={(e) => setLeadNotes(e.target.value)}
                      placeholder="Tell us about your brand, product, or interactive 3D concept…"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-amber-300 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={leadBusy}
                    className="w-full rounded-full bg-amber-400 px-6 py-3.5 font-mono text-xs font-semibold uppercase tracking-[0.22em] text-black transition hover:bg-amber-300 disabled:opacity-50"
                  >
                    {leadBusy ? "Sending…" : "Request 3D Proposal"}
                  </button>
                </form>
              )}
            </div>

            <div className="border-t border-white/10 pt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">
              Powered by ClutchScale AI · Flagship 3D Web
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function GeometricLogo() {
  return (
    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-300/45 bg-black/50 backdrop-blur-md">
      <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none">
        <polygon points="16,3 28,16 16,29 4,16" stroke="#f5b841" strokeWidth="1.75" />
        <polygon points="16,9 22,16 16,23 10,16" stroke="#ffffff" strokeWidth="1.25" />
        <circle cx="16" cy="16" r="1.8" fill="#f5b841" />
      </svg>
    </div>
  );
}
