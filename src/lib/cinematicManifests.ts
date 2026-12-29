import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { CinematicManifest } from "@/components/cinematic/types";

export function loadCinematicManifest(slug: string): CinematicManifest {
  const file = join(process.cwd(), "public", "cinematic", slug, "manifest.json");
  return JSON.parse(readFileSync(file, "utf8")) as CinematicManifest;
}
