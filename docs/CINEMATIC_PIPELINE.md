# ClutchScale Cinematic Sites — Asset Pipeline Guide

## Overview
ClutchScale Cinematic Sites achieves 60fps scroll-scrubbed luxury motion using pre-rendered frame sequences (`ScrollSequence`), layered with interactive HTML hotspots, 2.5D mouse parallax, before/after wipe reveals, exploded views, real-time Three.js accents, and slide-out booking/checkout drawers.

## 1. Generating Source Footage with AI Video Tools

Recommended target: **6–8 seconds**, **16:9**, **smooth single continuous camera move**, **no on-screen text**, **locked/predictable lighting**.

### Tools
- **Higgsfield** (Cinema Studio / Camera Control) — best for dolly, crane, and orbital camera paths.
- **Runway Gen-4 Turbo** — fast iteration, strong architectural and automotive consistency.
- **Kling 2.0 Master** — strong physics (water, steam, fabric separation, construction timelapses).
- **Google Veo 3** — high-fidelity photorealism and optional synchronized ambient soundbeds.

### Per-Industry AI Video Prompt Templates
1. **Automotive / Exotic Dealership**:
   `Ultra-cinematic dark moody luxury supercar showroom flyover, matte black and silver exotic sports cars on wet obsidian concrete under overhead linear LED light bars, smooth forward dolly drone glide curving past three cars, photorealistic commercial cinematography, no text`
2. **Real Estate Construction Timelapse**:
   `Fixed three-quarter architectural timelapse: sunlit hillside dirt lot rapidly transforming into concrete foundation, steel framing, floor-to-ceiling glass walls, warm interior lights and infinity pool of a finished luxury villa at golden hour, photorealistic architectural visualization, no text`
3. **Auto Detailing & Ceramic Studio**:
   `Luxury sports coupe in a dark minimalist ceramic detailing studio, dramatic overhead LED light bars reflecting across mirror-gloss metallic paint, slow orbital camera glide from hood close-up around side profile, photorealistic commercial film, no text`
4. **Supertall Tower / Luxury Condo**:
   `Aerial drone fly-in gliding through soft golden clouds toward a gleaming curved glass luxury supertall tower at twilight, pushing smoothly closer to reveal glowing illuminated penthouse terraces, photorealistic architectural film, no text`
5. **Restaurant (Omakase / Artisan Pizza)**:
   `Overhead and low-angle gourmet culinary cinema on dark obsidian slate: glossy omakase nigiri plates rotating smoothly past camera, transitioning into blistered wood-fired Neapolitan pizza rotating under warm amber spotlights with drifting steam, no text`
6. **Rooftop Spa & Wellness**:
   `Luxury rooftop infinity pool overlooking twilight skyline: camera starts low gliding horizontally over steaming turquoise water, then smoothly rises upward and tilts down into a crisp top-down bird's-eye architectural view of the spa deck, sauna, cold plunge and cabanas, no text`
7. **Technical Product Exploded View**:
   `Dark studio product film: matte-black technical alpine jacket floating over a subtle architectural grid, smooth orbital camera movement as outer waterproof shell, thermal baffle, and graphene inner liner separate cleanly in an exploded engineering view, rim lighting, no text`

## 2. Running the Frame Extraction CLI

```bash
node scripts/cinematic-pipeline.mjs \
  --input path/to/footage.mp4 \
  --slug automotive \
  --fps 10 \
  --width 1280 \
  --mobile-width 640 \
  --mobile-stride 2 \
  --avif
```

### Output Structure
```
public/cinematic/<slug>/
  desktop/frame-0001.webp ... frame-0060.webp   # 1280px wide, q=76
  mobile/frame-0001.webp  ... frame-0030.webp   # 640px wide, q=70 (50% frame count)
  poster.webp                                    # Instant LCP + reduced-motion fallback
  poster.avif                                    # AVIF poster when --avif is passed
  manifest.json                                  # Frame count, dimensions, byte budgets, patterns
```

## 3. Fallback: Rendering Camera Paths from a `.glb` 3D Model (Headless Three.js)
When a client provides a CAD/`.glb` 3D model (or wants deterministic zero-cost renders), use the headless Playwright + Three.js camera-path renderer:

```bash
node scripts/render-glb-sequence.mjs \
  --glb public/models/product.glb \
  --slug product \
  --frames 60 \
  --camera-path orbit
```

This launches headless Chromium with Three.js + `GLTFLoader`, steps the camera along the spline (`orbit`, `flyover`, `rise-tilt`, or `explode`), captures PNG frames, and pipes them straight into `scripts/cinematic-pipeline.mjs`.
