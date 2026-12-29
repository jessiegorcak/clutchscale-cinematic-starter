"use client";

import React from "react";
import { SpatialShowroom, type SpatialShowroomConfig } from "@/components/cinematic/showroom";

const ATELIER_VERON_CONFIG: SpatialShowroomConfig = {
  brandName: "ATELIER VÉRON",
  brandTagline: "Spatial Showroom · Edition 2027",
  currency: "CAD",
  defaultLayout: "wall-shelves",
  allowLayoutSwitch: true,
  stripeCheckoutEndpoint: "/api/showroom-checkout",
  products: [
    {
      id: "aero-01",
      slug: "aero-01-runner",
      name: "AERO-01 Runner",
      subtitle: "Carbon-Plated Architectural Footwear",
      category: "Footwear · Drop 04",
      edition: "Limited 500",
      price: 420,
      compareAtPrice: 480,
      description:
        "Engineered with a single-piece mono-knit upper, supercritical nitrogen midsole, and a split carbon-fiber midfoot chassis. Sculpted for weightless daily motion.",
      proceduralModel: "sneaker",
      specs: [
        { label: "Weight", value: "218g (US 9)" },
        { label: "Midsole", value: "Dual-Density PEBA" },
        { label: "Chassis", value: "Split 3K Carbon" },
        { label: "Drop", value: "6mm Zero-Shear" },
      ],
      variants: [
        {
          id: "chalk-ti",
          name: "Chalk / Titanium",
          colorHex: "#d6d3cd",
          accentHex: "#94a3b8",
          finish: "suede",
          sizes: ["US 7", "US 8", "US 9", "US 10", "US 11", "US 12"],
        },
        {
          id: "obsidian-volt",
          name: "Obsidian / Volt",
          colorHex: "#1c1f26",
          accentHex: "#a3e635",
          finish: "matte",
          priceDelta: 20,
          sizes: ["US 7", "US 8", "US 9", "US 10", "US 11", "US 12"],
        },
        {
          id: "terracotta-bone",
          name: "Terracotta / Bone",
          colorHex: "#b4533c",
          accentHex: "#f59e0b",
          finish: "suede",
          sizes: ["US 8", "US 9", "US 10", "US 11", "US 12"],
        },
      ],
    },
    {
      id: "chrono-04",
      slug: "chrono-04-monolith",
      name: "CHRONO-04 Monolith",
      subtitle: "Grade-5 Titanium Mechanical Timepiece",
      category: "Horology · Studio Series",
      edition: "Numbered",
      price: 1890,
      description:
        "CNC-milled from a solid billet of Grade-5 titanium with a domed anti-reflective sapphire crystal, obsidian galvanic dial, and 72-hour automatic column-wheel caliber.",
      proceduralModel: "chronograph",
      specs: [
        { label: "Case", value: "40.5mm Grade-5 Ti" },
        { label: "Crystal", value: "Domed Sapphire" },
        { label: "Reserve", value: "72 Hours Auto" },
        { label: "Water", value: "100m / 10 ATM" },
      ],
      variants: [
        {
          id: "brushed-ti",
          name: "Brushed Titanium",
          colorHex: "#9aa4b2",
          accentHex: "#f59e0b",
          finish: "metallic",
          sizes: ["38mm", "40.5mm", "42mm"],
        },
        {
          id: "stealth-dlc",
          name: "Stealth DLC",
          colorHex: "#22262e",
          accentHex: "#38bdf8",
          finish: "metallic",
          priceDelta: 150,
          sizes: ["40.5mm", "42mm"],
        },
        {
          id: "warm-bronze",
          name: "Architectural Bronze",
          colorHex: "#9c7248",
          accentHex: "#fbbf24",
          finish: "metallic",
          priceDelta: 220,
          sizes: ["38mm", "40.5mm"],
        },
      ],
    },
    {
      id: "forma-09",
      slug: "forma-09-acoustic",
      name: "FORMA-09 Acoustic",
      subtitle: "Planar Magnetic Reference Headphones",
      category: "Audio · Atelier Lab",
      edition: "Flagship",
      price: 890,
      description:
        "Bead-blasted aluminum yokes paired with 50mm ultra-thin planar magnetic drivers and memory-foam lambskin earcups. Tuned for spatial studio precision.",
      proceduralModel: "acoustic-headphone",
      specs: [
        { label: "Drivers", value: "50mm Planar Mag" },
        { label: "Chassis", value: "6061 Aluminum" },
        { label: "Battery", value: "48h Lossless" },
        { label: "Codec", value: "USB-C 24-bit/192k" },
      ],
      variants: [
        {
          id: "raw-alu",
          name: "Raw Aluminum",
          colorHex: "#cbd5e1",
          accentHex: "#38bdf8",
          finish: "metallic",
          sizes: ["Standard", "Studio Kit"],
        },
        {
          id: "midnight-matte",
          name: "Midnight Matte",
          colorHex: "#1e293b",
          accentHex: "#f43f5e",
          finish: "matte",
          sizes: ["Standard", "Studio Kit"],
        },
        {
          id: "sandstone",
          name: "Sandstone Ceramic",
          colorHex: "#c2b29f",
          accentHex: "#d97706",
          finish: "gloss",
          priceDelta: 60,
          sizes: ["Standard", "Studio Kit"],
        },
      ],
    },
  ],
};

export function ShowroomDemoClient() {
  return <SpatialShowroom config={ATELIER_VERON_CONFIG} />;
}
