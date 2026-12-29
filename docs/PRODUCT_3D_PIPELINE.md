# Product-to-3D Asset Pipeline for SpatialShowroom

ClutchScale's `SpatialShowroom` renders real-time 3D products from standard **GLB (glTF 2.0)** files with Draco/Meshopt compression, KTX2 textures, and multi-tier LODs. This guide covers all four ways to turn a client's physical product or product photos into a showroom-ready GLB.

---

## Option 1: Phone Scan to GLB (Zero API Cost, Best for Physical Products)

| Tool | Platform | Export Format | Best For |
|---|---|---|---|
| **Apple Object Capture** (Reality Composer / Photogrammetry API) | iPhone Pro (LiDAR) + macOS | USDZ -> GLB (via Blender or `usd2gltf`) | Shoes, bags, watches, ceramics, electronics |
| **Polycam** | iOS / Android / Web | Direct GLB export (Pro plan ~$15–$27/mo) | Furniture, vehicles, room-scale scans |
| **Luma AI** | iOS / Web | GLB / Mesh export | Glossy & reflective objects |

**Scanning tips:**
- Shoot 60–120 overlapping photos in diffused, even lighting (avoid harsh direct sun or hard shadows).
- Place the product on a matte textured surface so feature tracking locks cleanly.
- Export raw GLB and run Step 3 (Blender cleanup) + Step 4 (`optimize-glb.mjs`).

---

## Option 2: AI Image-to-3D APIs (BYOK — Bring Your Own Key)

Master Brain exposes `GET /api/cinematic/3d-pipeline/providers` and `POST /api/cinematic/3d-pipeline/jobs` so agencies can generate 3D GLBs straight from 1–4 studio product photos using their own API keys. **No provider is enabled or billed until you add your own key.**

| Provider | Env Var (BYOK) | 2026 API Pricing (est.) | Strengths |
|---|---|---|---|
| **Meshy** (`meshy-7.5` / `meshy-6`) | `MESHY_API_KEY` | Pro plan ($20/mo+); 20–35 credits/model (~$0.20–$0.60/GLB) | Multi-image to 3D, 2K/4K/8K PBR textures, clean topology |
| **Tripo 3D** (`H3.5` / `H3.1`) | `TRIPO_API_KEY` | Pay-as-you-go: $0.30–$0.40/GLB (H3.5 Image-to-3D + standard texture; HD texture +$0.10, quad mesh +$0.05) | Fast pay-as-you-go without monthly subscription lock-in |
| **Hyper3D Rodin** | `RODIN_API_KEY` | Creator $24–$30/mo (~60 models) or $1.50/direct credit | High-detail baked normals, multi-image, smart low-poly |
| **Luma Genie** | `LUMA_API_KEY` | Credit-based via Luma API | Rapid concept & stylized hero props |

---

## Option 3: Blender Cleanup Checklist (5 Minutes per Hero Asset)

Before optimizing, open the raw GLB in Blender:
1. **Origin & Grounding:** Place the object's bottom center at `(0, 0, 0)` facing `+Z`.
2. **Real-World Scale:** Apply transforms (`Ctrl+A -> All Transforms`).
3. **Poly Budget:** Decimate to **<= 50,000 triangles** for desktop hero, **<= 15,000 triangles** for mobile.
4. **Materials:** Use standard `Principled BSDF` (metallic-roughness workflow). Name primary recolorable meshes with `primary`, `body`, `upper`, or `shell` so `SpatialShowroom`'s live colorway swatches tint them cleanly.
5. **Export:** `File -> Export -> glTF 2.0 (.glb)` with *Apply Modifiers* checked.

---

## Option 4: Automatic Optimize & LOD CLI (`scripts/optimize-glb.mjs`)

Run our built-in `gltf-transform` + `meshoptimizer` CLI on any uploaded or exported GLB:

```bash
# Validate only (checks triangle count, meshes, textures, warnings)
node scripts/optimize-glb.mjs --input raw/shoe.glb --validate-only

# Optimize + generate high / medium (50%) / low (20%) LODs + SpatialShowroom manifest
node scripts/optimize-glb.mjs \
  --input raw/shoe.glb \
  --out public/models/aero-01 \
  --slug aero-01 \
  --lods
```

This produces:
- `public/models/aero-01/aero-01.high.glb` (Meshopt-compressed desktop hero)
- `public/models/aero-01/aero-01.medium.glb` (50% simplified LOD)
- `public/models/aero-01/aero-01.low.glb` (20% simplified mobile LOD)
- `public/models/aero-01/aero-01.showroom.json` (copy-paste `glbUrl` + `lodUrls` snippet for `SpatialShowroom`)

For KTX2 GPU-compressed textures (Basis Universal / UASTC), install `ktx` (`KTX-Software`) on your workstation and run `gltf-transform uastc` prior to `optimize-glb.mjs`.
