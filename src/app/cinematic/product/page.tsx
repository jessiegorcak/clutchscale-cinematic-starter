import type { Metadata } from "next";
import { loadCinematicManifest } from "@/lib/cinematicManifests";
import { ProductDemoClient } from "./ProductDemoClient";

export const metadata: Metadata = {
  title: "Aegis Shell X1 · Cinematic Product Exploded View Demo",
  description: "Scroll-scrubbed product orbit, interactive 4-layer exploded view, and real-time Three.js particle brain to chrome sphere morph.",
};

export default function ProductCinematicPage() {
  const manifest = loadCinematicManifest("product");
  return <ProductDemoClient manifest={manifest} />;
}
