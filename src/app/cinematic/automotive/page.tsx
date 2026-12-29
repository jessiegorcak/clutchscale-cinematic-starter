import type { Metadata } from "next";
import { loadCinematicManifest } from "@/lib/cinematicManifests";
import { AutomotiveDemoClient } from "./AutomotiveDemoClient";

export const metadata: Metadata = {
  title: "Apex Exotic Motors · Cinematic Automotive Demo",
  description: "Scroll-scrubbed luxury car showroom flyover, Pick Two spec comparison, and live finance calculator.",
};

export default function AutomotiveCinematicPage() {
  const manifest = loadCinematicManifest("automotive");
  return <AutomotiveDemoClient manifest={manifest} />;
}
