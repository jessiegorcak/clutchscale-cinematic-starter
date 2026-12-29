import type { Metadata } from "next";
import { loadCinematicManifest } from "@/lib/cinematicManifests";
import { SpaDemoClient } from "./SpaDemoClient";

export const metadata: Metadata = {
  title: "Aether Rooftop Spa · Cinematic Wellness Demo",
  description: "Rise-and-tilt rooftop infinity pool sequence, interactive top-down spa map, and instant digital key card booking.",
};

export default function SpaCinematicPage() {
  const manifest = loadCinematicManifest("spa");
  return <SpaDemoClient manifest={manifest} />;
}
