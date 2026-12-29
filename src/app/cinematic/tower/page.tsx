import type { Metadata } from "next";
import { loadCinematicManifest } from "@/lib/cinematicManifests";
import { TowerDemoClient } from "./TowerDemoClient";

export const metadata: Metadata = {
  title: "Aurelia Residences Dubai · Cinematic Tower Tour Demo",
  description: "Cloud fly-in scroll sequence, architectural dollhouse cross-section with numbered hotspots, floor picker, and private viewing booking.",
};

export default function TowerCinematicPage() {
  const manifest = loadCinematicManifest("tower");
  return <TowerDemoClient manifest={manifest} />;
}
