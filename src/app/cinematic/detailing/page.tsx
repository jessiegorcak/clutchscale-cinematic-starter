import type { Metadata } from "next";
import { loadCinematicManifest } from "@/lib/cinematicManifests";
import { DetailingDemoClient } from "./DetailingDemoClient";

export const metadata: Metadata = {
  title: "Obsidian Ceramic Studio · Cinematic Auto Detailing Demo",
  description: "Scroll-driven dirty-to-ceramic wipe reveal, orbital gloss sequence, 30-second booking drawer, and live lead dashboard.",
};

export default function DetailingCinematicPage() {
  const manifest = loadCinematicManifest("detailing");
  return <DetailingDemoClient manifest={manifest} />;
}
