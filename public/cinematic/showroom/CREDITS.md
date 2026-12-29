# Showroom asset credits

Third-party 3D assets used by the `/cinematic/showroom` (Atelier Véron) demo.
Attribution is also shown in the inspect panel of the live demo (CC BY 4.0 requires credit).

## Product models

| Demo product | Files | Source asset | Author | Licence |
| --- | --- | --- | --- | --- |
| AERO-01 Runner (shoe) | `public/cinematic/showroom/models/aero-01-runner.{high,medium,low}.glb` | MaterialsVariantsShoe, Khronos glTF Sample Assets | Shopify (2021) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| CHRONO-04 Monolith (watch) | `public/cinematic/showroom/models/chrono-04-monolith.{high,medium,low}.glb` | "Chronograph Watch", https://vinish.dev/free-3d-models/ | vinish.dev | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| FORMA-09 Acoustic (headphones) | `public/cinematic/showroom/models/forma-09-acoustic.{high,medium,low}.glb` | "Studio Headphones", https://vinish.dev/free-3d-models/ | vinish.dev | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

Changes made: models were optimized with glTF-Transform (meshopt compression, WebP textures, mesh quantization) and split into high/medium/low levels of detail. Colourway swaps recolour or switch material variants at runtime.

## Studio lighting (HDRI)

| File | Source | Licence |
| --- | --- | --- |
| `public/cinematic/showroom/hdri/studio-dark.hdr` | Poly Haven, "studio_small_03" | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `public/cinematic/showroom/hdri/studio-warm.hdr` | Poly Haven, "brown_photostudio_02" | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

HDRI identification is by exact file match (MD5) against the downloaded Poly Haven originals. CC0 does not require attribution; credit is given anyway.
