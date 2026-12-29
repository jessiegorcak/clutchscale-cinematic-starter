import type { Metadata } from "next";
import { LuxuryCommerceDemoClient } from "./LuxuryCommerceDemoClient";

export const metadata: Metadata = {
  title: "Maison Vélour · Luxury Commerce Cinematic Flagship",
  description:
    "Original luxury fashion e-commerce cinematic showcase by ClutchScale AI: HeroVideoMontage, 360° ProductTurntable with zoom & angle rail, KineticMarquee, LookbookGrid lightbox, and Stripe-ready checkout.",
};

export default function LuxuryCommercePage() {
  return <LuxuryCommerceDemoClient />;
}
