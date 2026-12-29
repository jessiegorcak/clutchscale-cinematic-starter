import type { Metadata } from "next";
import { loadCinematicManifest } from "@/lib/cinematicManifests";
import { RealEstateDemoClient } from "./RealEstateDemoClient";

export const metadata: Metadata = {
  title: "Crestline Modern Estates · Cinematic Real Estate Demo",
  description: "Scroll-scrubbed architectural build time-lapse, interactive floor picker hotspots, and VIP lead capture.",
};

export default function RealEstateCinematicPage() {
  const manifest = loadCinematicManifest("real-estate");
  return <RealEstateDemoClient manifest={manifest} />;
}
