import type { Metadata } from "next";
import { loadCinematicManifest } from "@/lib/cinematicManifests";
import { AutomotiveDemoClient } from "../automotive/AutomotiveDemoClient";

export const metadata: Metadata = {
  title: "Apex Prestige Dealership · Cinematic Dealership Demo",
  description: "Scroll-scrubbed showroom flyover, Pick Two spec comparison matrix, and live finance calculator with 60-second pre-approval.",
};

export default function DealershipCinematicPage() {
  const manifest = loadCinematicManifest("automotive");
  return <AutomotiveDemoClient manifest={manifest} />;
}
