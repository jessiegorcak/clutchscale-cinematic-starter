import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Film, Layers, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "ClutchScale Cinematic Sites · Scroll-Scrubbed Flagship Demos",
  description:
    "Production-grade scroll-scrubbed AI video sequences, HTML hotspot layers, 2.5D parallax, wipe reveals, exploded views, and real-time Three.js WebGL accents.",
};

const DEMOS = [
  {
    slug: "luxury-commerce",
    name: "Maison Vélour · AW27",
    industry: "Luxury Fashion · Editorial Commerce",
    accent: "#fbbf24",
    poster: "/cinematic/luxury-commerce/hero-editorial.jpg",
    patterns: ["HeroVideoMontage", "360° ProductTurntable", "KineticMarquee", "Lookbook Lightbox + Stripe Bag"],
    desc: "Full-bleed campaign video montage, interactive 360° drag-to-rotate product turntable with vertical angle rail & loupe zoom, giant kinetic typography marquee, lookbook lightbox, and Stripe-ready checkout.",
  },
  {
    slug: "agency",
    name: "Nebula Studio · Concept by ClutchScale AI",
    industry: "Creative Agency · Interactive 3D WebGL",
    accent: "#f5b841",
    poster: "/cinematic/media/agency-poster.png",
    patterns: ["56K GPU ParticleMorph", "GlassCardCarousel", "CameraFlythrough", "LiquidDistortion"],
    desc: "Glowing gold wireframe figure-8 loop that explodes into 56,000+ GPU particles forming 3D text, dissolves into a purple/pink/cyan nebula behind a frosted glass card carousel, and flies through a pulsing purple core & golden metallic tunnel in a seamless loop.",
  },
  {
    slug: "showroom",
    name: "Atelier Véron · Spatial Showroom",
    industry: "Retail · Luxury · Automotive · Furniture",
    accent: "#f59e0b",
    poster: "/cinematic/product/poster.webp",
    patterns: ["3D Concrete & Glass Shelves", "Hover Spotlights", "GSAP Inspect Dolly", "5 Layout Presets", "Stripe Cart"],
    desc: "Continuous real-time 3D retail store with photoreal concrete wall, floating frosted glass shelves, hover spotlights, adaptive-side inspection panel, live PBR variant swaps, 5 layout presets, and 2D mobile fallback."
  },
  {
    slug: "car-rental",
    altSlug: "dealership",
    name: "Apex Exotic & Prestige Motors",
    industry: "Automotive · Rental & Dealership",
    accent: "#f59e0b",
    poster: "/cinematic/automotive/poster.webp",
    patterns: ["ScrollSequence Flyover", "Exotic Carousel", "Pick-Two Compare", "Finance Calculator"],
    desc: "Dark obsidian showroom camera flyover, horizontal supercar carousel, head-to-head spec matrix, and live monthly finance calculator with 60-second pre-approval.",
  },
  {
    slug: "real-estate",
    name: "Crestline Modern Estates",
    industry: "Real Estate · Architectural Build",
    accent: "#34d399",
    poster: "/cinematic/real-estate/poster.webp",
    patterns: ["Construction Timelapse", "Floor Picker", "Interactive Hotspots", "VIP Lead Drawer"],
    desc: "Scrub from raw hillside excavation to a golden-hour luxury villa, then switch floors and tap numbered hotspots to open room specifications.",
  },
  {
    slug: "detailing",
    name: "Obsidian Ceramic Studio",
    industry: "Auto Detailing · Paint Correction",
    accent: "#38bdf8",
    poster: "/cinematic/media/detailing-after.webp",
    patterns: ["Scroll WipeReveal", "Orbital Gloss Scrub", "30s Booking Panel", "Live SMS Lead Feed"],
    desc: "Scroll-driven dirty-to-ceramic mask reveal, orbital studio inspection, 30-second side-panel booking, automated SMS preview, and live shop lead dashboard.",
  },
  {
    slug: "tower",
    name: "Aurelia Residences Dubai",
    industry: "Luxury Tower · Dollhouse Tour",
    accent: "#eab308",
    poster: "/cinematic/media/tower-dollhouse.webp",
    patterns: ["Cloud Fly-In", "Dollhouse Cutaway", "Floor Dropdown", "Private Viewing"],
    desc: "Glide through golden twilight clouds into a 362m glass supertall, slice open the architectural dollhouse cross-section, and inspect any floor.",
  },
  {
    slug: "restaurant",
    name: "Kuro & Fuoco",
    industry: "Restaurant · Omakase & Wood-Fired Pizza",
    accent: "#f97316",
    poster: "/cinematic/restaurant/poster.webp",
    patterns: ["Dish Rotation Scrub", "2.5D Mouse Parallax", "Dough→Oven Assembly", "Overhead Table Map"],
    desc: "Rotating omakase plates and wood-fired Neapolitan pies with cursor-reactive ingredient parallax, 4-layer assembly explorer, and live overhead table booking.",
  },
  {
    slug: "spa",
    name: "Aether Rooftop Bathhouse",
    industry: "Spa & Wellness · Rise-and-Tilt Map",
    accent: "#2dd4bf",
    poster: "/cinematic/spa/poster.webp",
    patterns: ["Rise-and-Tilt Sequence", "Top-Down Room Map", "Side-Panel Booking", "Digital NFC Key Card"],
    desc: "Rise from a steaming twilight infinity pool into a bird's-eye rooftop deck map and issue a live digital elevator key card on booking.",
  },
  {
    slug: "concert",
    name: "Nova Dome Arena",
    industry: "Venues & Events · 3D Seat Preview",
    accent: "#f43f5e",
    poster: "/cinematic/automotive/poster.webp",
    patterns: ["Three.js 3D Stadium", "Hover Seat Tooltips", "Eye-Level Seat Dive", "VIP Ticket Checkout"],
    desc: "Real-time WebGL stadium with animated stage lasers, interactive section tooltips, smooth camera dive to eye-level seat sightlines, and VIP checkout.",
  },
  {
    slug: "product",
    name: "Aegis Shell X1",
    industry: "Retail Product · Exploded Engineering",
    accent: "#38bdf8",
    poster: "/cinematic/product/poster.webp",
    patterns: ["Exploded Product Orbit", "4-Layer Membrane", "WebGL Particle Brain", "Mono Editorial Grid"],
    desc: "Scroll-scrubbed alpine hardshell orbit, interactive 4-layer exploded view, and real-time Three.js particle brain morphing into a liquid chrome sphere.",
  },
];

export default function CinematicHubPage() {
  return (
    <div className="min-h-screen bg-[#05070c] text-white">
      <header className="border-b border-white/10 bg-[#05070c]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-white/75 hover:border-white/30 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Signature 3D Gallery</span>
            </Link>
            <span className="font-display text-sm font-semibold tracking-tight text-white">
              CLUTCHSCALE · CINEMATIC SITES
            </span>
          </div>
          <span className="hidden rounded-full border border-sky-400/35 bg-sky-400/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-sky-300 sm:inline-block">
            8 Live Flagship Demos · 10 Viral Reel Patterns
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-16">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-sky-300">
            <Film className="h-3.5 w-3.5" />
            <span>ClutchScale Cinematic Engine v1.0</span>
          </div>
          <h1 className="mt-5 font-display text-4xl font-semibold tracking-[-0.035em] text-white sm:text-6xl">
            Agency-Grade <span className="text-sky-400">Cinematic Sites.</span>
          </h1>
          <p className="mt-4 text-base leading-relaxed text-white/70">
            Pre-rendered AI video frame scrubbing at 60fps, layered with HTML hotspots, 2.5D mouse parallax, scroll-driven wipe reveals, exploded views, finance calculators, and real-time Three.js WebGL accents — built with mobile frame reduction, AVIF/WebP posters, reduced-motion fallbacks, and opt-in sound design.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {DEMOS.map((demo) => (
            <article
              key={demo.slug}
              className="group flex flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#090d16] transition hover:border-white/35"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                {demo.slug === "concert" ? (
                  <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_center,rgba(244,63,94,0.35),#05070c_72%)]">
                    <div className="text-center">
                      <Sparkles className="mx-auto h-10 w-10 text-rose-400" />
                      <div className="mt-2 font-mono text-xs uppercase tracking-[0.25em] text-rose-200">
                        Real-Time Three.js 3D Stadium
                      </div>
                    </div>
                  </div>
                ) : (
                  <img
                    src={demo.poster}
                    alt={demo.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090d16] via-transparent to-transparent" />
                <div
                  className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/70 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] backdrop-blur-md"
                  style={{ color: demo.accent }}
                >
                  {demo.industry}
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-white">{demo.name}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-white/65">{demo.desc}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {demo.patterns.map((p) => (
                      <span
                        key={p}
                        className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-white/75"
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
                  <Link
                    href={"/cinematic/" + demo.slug}
                    className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-black transition hover:opacity-90"
                    style={{ backgroundColor: demo.accent }}
                  >
                    <span>Launch Demo</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  {demo.altSlug && (
                    <Link
                      href={"/cinematic/" + demo.altSlug}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white/80 hover:border-white/30 hover:text-white"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      <span>Dealership Route</span>
                    </Link>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
