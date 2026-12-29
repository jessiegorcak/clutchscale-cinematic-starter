import type { Metadata } from "next";
import { RestaurantFloorExperience } from "@/components/restaurant/RestaurantFloorExperience";

export const metadata: Metadata = {
  title: "Marlowe & Vine — Overhead Restaurant Table Booking Demo | ClutchScale",
  description:
    "Top-down and 2.5D restaurant floor plan where diners tap a table to reserve it: live availability colours, joinable tables, holds, calendar export, floor-plan editor and Import your space.",
};

export default function RestaurantDemoPage() {
  return <RestaurantFloorExperience />;
}
