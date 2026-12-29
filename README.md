# ClutchScale Cinematic Sites Starter

Production-grade starter template for building **scroll-scrubbed cinematic flagship websites** (Next.js 15 + React 19 + Three.js + Tailwind CSS + ffmpeg frame-sequence pipeline).

## Included Engine (`src/components/cinematic/`)
- **`ScrollSequence`**: Progressive keyframe-first canvas frame scrubber with DPR-aware sizing, lerped smoothing, sticky pinning, automatic mobile frame-count reduction, `prefers-reduced-motion` AVIF/WebP poster fallback, and low-bandwidth mode.
- **`HotspotLayer`**: HTML hotspot pins synchronized to resting sequence frames or architectural floor plans.
- **`ParallaxLayers`**: 2.5D cursor-driven depth parallax for floating ingredients and editorial accents.
- **`WipeReveal`**: Scroll-driven + draggable before/after mask reveal.
- **`ExplodedView`**: Scroll/slider-driven isometric layer separation for technical products and culinary assembly.
- **`CompareAndCalculator`**: "Pick Two" head-to-head comparison matrix + live amortized finance calculator.
- **`WebGLParticleAccent`**: Real-time Three.js particle brain → liquid chrome sphere morph.
- **`SidePanel`**: Accessible slide-out booking, private viewing, digital key card, and VIP checkout drawer.
- **`SoundTrack`**: Opt-in Web Audio API ambient soundscape (muted by default).

## Included Industry Routes (`/cinematic/*`)
- `/cinematic` — Studio Hub
- `/cinematic/car-rental` & `/cinematic/dealership` (& `/cinematic/automotive`) — Luxury Exotic Rental & Dealership
- `/cinematic/real-estate` — Construction Timelapse + Floor Plan Hotspots
- `/cinematic/detailing` — Dirty-to-Ceramic Wipe Reveal + 30s Booking + Live SMS Lead Dashboard
- `/cinematic/tower` — Supertall Cloud Fly-In + Dollhouse Cross-Section
- `/cinematic/restaurant` — Sushi & Wood-Fired Pizza Parallax + Assembly + Overhead Table Map
- `/cinematic/spa` — Rise-and-Tilt Rooftop Bathhouse + Top-Down Map + Digital NFC Key Card
- `/cinematic/concert` — Real-Time Three.js 3D Stadium + Eye-Level Seat Dive + VIP Checkout
- `/cinematic/product` — 4-Layer Technical Product Exploded View + WebGL Particle Brain

## Asset Pipeline CLI
```bash
node scripts/cinematic-pipeline.mjs --input clip.mp4 --slug my-hero --fps 10 --width 1280 --mobile-width 640 --avif
```
See `docs/CINEMATIC_PIPELINE.md` for Higgsfield / Runway / Kling / Veo prompt templates and the headless Three.js `.glb` fallback (`scripts/render-glb-sequence.mjs`).
