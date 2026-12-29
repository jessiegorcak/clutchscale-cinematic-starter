import type { Metadata } from "next";
import { ShowroomDemoClient } from "./ShowroomDemoClient";

export const metadata: Metadata = {
  title: "ATELIER VÉRON · Real-Time 3D Spatial Showroom | ClutchScale Cinematic",
  description:
    "Continuous real-time 3D retail showroom with architectural concrete wall, floating glass shelves, hover spotlights, GSAP click-to-inspect camera choreography, live material variant swaps, and Stripe-ready cart checkout.",
};

export default function SpatialShowroomPage() {
  return <ShowroomDemoClient />;
}
