# Showroom Asset Credits

Third-party 3D models, architectural PBR textures, and studio HDRIs used by the `/cinematic/showroom` (Atelier Véron) demo.
Attribution is also displayed inside the live product inspect panel.

## Product Models

| Demo product | Files | Source asset | Author | Licence |
| --- | --- | --- | --- | --- |
| AERO-01 Runner (footwear) | `public/cinematic/showroom/models/aero-01-runner.{high,medium,low}.glb` & `public/cinematic/showroom/turntables/aero-01-runner/` | "White Sneakers photoscan 8k" (BlenderKit ID `2574df22-31fb-4218-8e4c-f1e19fd227e7`) | Kirill Alexandrov | [BlenderKit Royalty-Free](https://www.blenderkit.com/docs/licenses/) |
| CHRONO-04 Automatic (timepiece) | `public/cinematic/showroom/models/chrono-04-monolith.{high,medium,low}.glb` & `public/cinematic/showroom/turntables/chrono-04-monolith/` | "Wristwatch TISSOT 1853 / PR100" (BlenderKit ID `e868bf10-5ff5-4784-af49-6249525d42e7`) | Joachim Bornemann | [CC0 1.0 Public Domain](https://creativecommons.org/publicdomain/zero/1.0/) |
| FORMA-09 Acoustic (headphones) | `public/cinematic/showroom/models/forma-09-acoustic.{high,medium,low}.glb` & `public/cinematic/showroom/turntables/forma-09-acoustic/` | "Headphones" (BlenderKit ID `7d8b68ac-e739-4bac-aebc-ba2c7bbd90df`) | Georgy Uvarov | [BlenderKit Royalty-Free](https://www.blenderkit.com/docs/licenses/) |

Processing: Models were exported from Blender 4.2.3 LTS, normalized and oriented to museum display framing, optimized with glTF-Transform (meshopt compression, mesh quantization, WebP textures) into high/medium/low LODs, and pre-rendered as 24-frame 360° Blender Cycles studio turntables.

## Architectural PBR Textures

| Files | Source | Licence |
| --- | --- | --- |
| `public/cinematic/showroom/textures/gallery-wall-{diff,nor,rough}.webp` | Poly Haven, "plaster_grey_04" | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/cinematic/showroom/textures/stone-plinth-{diff,nor,rough}.webp` | Poly Haven, "marble_01" | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/cinematic/showroom/textures/oak-floor-{diff,nor,rough}.webp` | Poly Haven, "oak_veneer_01" | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

## Studio Lighting (HDRI)

| File | Source | Licence |
| --- | --- | --- |
| `public/cinematic/showroom/hdri/studio-dark.hdr` | Poly Haven, "studio_small_03" | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/cinematic/showroom/hdri/studio-warm.hdr` | Poly Haven, "brown_photostudio_02" | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
