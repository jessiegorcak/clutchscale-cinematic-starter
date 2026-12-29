import type { Metadata } from "next";
import { AgencyDemoClient } from "./AgencyDemoClient";

export const metadata: Metadata = {
  title: "Nebula Studio · Concept by ClutchScale AI",
  description:
    "Award-level interactive 3D creative agency showcase with 56,000+ GPU-morphed particles, frosted transmission glass carousel, liquid distortion shader, and seamless spline camera flythrough.",
};

export default function AgencyCinematicPage() {
  return <AgencyDemoClient />;
}
