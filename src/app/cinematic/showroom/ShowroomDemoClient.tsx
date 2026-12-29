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
      glbUrl: "/cinematic/showroom/models/aero-01-runner.high.glb",
      lodUrls: {
        high: "/cinematic/showroom/models/aero-01-runner.high.glb",
        medium: "/cinematic/showroom/models/aero-01-runner.medium.glb",
        low: "/cinematic/showroom/models/aero-01-runner.low.glb",
      },
      modelRotation: [0, -Math.PI / 2 + 0.55, 0],
      modelSize: 1.15,
      materialVariants: {
        "chalk-ti": "beach",
        "obsidian-volt": "street",
        "terracotta-bone": "midnight",
      },
      modelCredit: "Shoe model: MaterialsVariantsShoe by Shopify, CC BY 4.0, via Khronos glTF Sample Assets",
      specs: [
        { label: "Weight", value: "218g (US 9)" },
        { label: "Midsole", value: "Dual-Density PEBA" },
        { label: "Chassis", value: "Split 3K Carbon" },
        { label: "Drop", value: "6mm Zero-Shear" },
      ],
      variants: [
        {
          id: "chalk-ti",
          name: "Blush / Chalk",
          colorHex: "#d8b4b0",
          accentHex: "#94a3b8",
          finish: "suede",
          sizes: ["US 7", "US 8", "US 9", "US 10", "US 11", "US 12"],
        },
        {
          id: "obsidian-volt",
          name: "Obsidian / Coral",
          colorHex: "#1c1f26",
          accentHex: "#fb7185",
          finish: "matte",
          priceDelta: 20,
          sizes: ["US 7", "US 8", "US 9", "US 10", "US 11", "US 12"],
        },
        {
          id: "terracotta-bone",
          name: "Teal / Sand",
          colorHex: "#0f766e",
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
      glbUrl: "/cinematic/showroom/models/chrono-04-monolith.high.glb",
      lodUrls: {
        high: "/cinematic/showroom/models/chrono-04-monolith.high.glb",
        medium: "/cinematic/showroom/models/chrono-04-monolith.medium.glb",
        low: "/cinematic/showroom/models/chrono-04-monolith.low.glb",
      },
      modelRotation: [0, 0, 0],
      modelSize: 1.05,
      variantMaterials: {
        "stealth-dlc": {
          Steel_Brushed: { color: "#2a2c31", roughness: 0.42 },
          Steel_Polish: { color: "#3a3d44", roughness: 0.2 },
          Dial_Chrono: { tintTexture: "#6b7280" },
        },
        "warm-bronze": {
          Steel_Brushed: { color: "#b08d57", roughness: 0.34 },
          Steel_Polish: { color: "#c9a36a", roughness: 0.16 },
        },
      },
      modelCredit: "Watch model: Chronograph Watch by vinish.dev, CC BY 4.0",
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
      glbUrl: "/cinematic/showroom/models/forma-09-acoustic.high.glb",
      lodUrls: {
        high: "/cinematic/showroom/models/forma-09-acoustic.high.glb",
        medium: "/cinematic/showroom/models/forma-09-acoustic.medium.glb",
        low: "/cinematic/showroom/models/forma-09-acoustic.low.glb",
      },
      modelRotation: [0, 0.45, 0],
      modelSize: 1.0,
      variantMaterials: {
        "midnight-matte": {
          Bronze: { color: "#1b1d22", roughness: 0.55, metalness: 0.4 },
          Silver: { color: "#23262c", roughness: 0.6, metalness: 0.3 },
          Steel: { color: "#15171b", roughness: 0.6 },
          Walnut: { tintTexture: "#3b3f47" },
          Leather_Tan: { tintTexture: "#2a2d33" },
          Mesh_Gold: { color: "#4b5563" },
        },
        sandstone: {
          Bronze: { color: "#c2b29f", roughness: 0.35 },
          Silver: { color: "#d6cabb", roughness: 0.3 },
          Walnut: { tintTexture: "#d8c7b0" },
          Leather_Tan: { tintTexture: "#d9c7ae" },
        },
      },
      modelCredit: "Headphones model: Studio Headphones by vinish.dev, CC BY 4.0",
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
