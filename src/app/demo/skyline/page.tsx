import type { Metadata } from "next";
import { SpatialBookingExperience } from "@/components/spatial/SpatialBookingExperience";

export const metadata: Metadata = {
  title: "Skyline Rooftop Miami — 3D Spatial Booking Demo | ClutchScale",
  description:
    "Interactive 3D floor-plan reservation system with hover zones, smooth eye-level camera fly-ins, live availability, calendar export, and spatial admin console.",
};

export default function SkylineDemoPage() {
  return <SpatialBookingExperience />;
}
