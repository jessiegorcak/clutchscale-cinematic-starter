import type { Metadata } from "next";
import { loadCinematicManifest } from "@/lib/cinematicManifests";
import { RestaurantDemoClient } from "./RestaurantDemoClient";

export const metadata: Metadata = {
  title: "Kuro & Fuoco · Cinematic Restaurant (Sushi & Pizza) Demo",
  description: "Scroll-scrubbed culinary rotation, 2.5D mouse ingredient parallax, dish assembly exploded view, and overhead table booking link.",
};

export default function RestaurantCinematicPage() {
  const manifest = loadCinematicManifest("restaurant");
  return <RestaurantDemoClient manifest={manifest} />;
}
