import type { Metadata } from "next";
import { ConcertDemoClient } from "./ConcertDemoClient";

export const metadata: Metadata = {
  title: "Nova Dome Arena · 3D Concert Seat-View Preview Demo",
  description: "Real-time Three.js 3D concert stadium with hover tooltips, eye-level seat dive camera, and VIP ticket checkout.",
};

export default function ConcertCinematicPage() {
  return <ConcertDemoClient />;
}
