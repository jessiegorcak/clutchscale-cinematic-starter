import type { Metadata } from "next";
import { loadCinematicManifest } from "@/lib/cinematicManifests";
import { AutomotiveDemoClient } from "../automotive/AutomotiveDemoClient";

export const metadata: Metadata = {
  title: "Apex Exotic Rentals · Cinematic Car Rental Demo",
  description: "Dark moody scroll-scrubbed luxury car lot flyover, exotic fleet carousel, and instant concierge booking.",
};

export default function CarRentalCinematicPage() {
  const manifest = loadCinematicManifest("automotive");
  return <AutomotiveDemoClient manifest={manifest} />;
}
