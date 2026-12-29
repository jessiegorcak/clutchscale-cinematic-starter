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
      subtitle: "8K Scanned Architectural Footwear",
      category: "Footwear · Drop 04",
      edition: "Limited 500",
      price: 540,
      compareAtPrice: 620,
      description:
        "Sculpted multi-panel engineered mesh upper paired with a contoured dual-density nitrogen sole and ribbed TPU heel stabilizer. Photogrammetry-verified down to every weave.",
      glbUrl: "/cinematic/showroom/models/aero-01-runner.high.glb",
      lodUrls: {
        high: "/cinematic/showroom/models/aero-01-runner.high.glb",
        medium: "/cinematic/showroom/models/aero-01-runner.medium.glb",
        low: "/cinematic/showroom/models/aero-01-runner.low.glb",
      },
      turntable: {
        dir: "/cinematic/showroom/turntables/aero-01-runner",
        frames: 24,
        badge: "Cycles Raytraced 360°",
      },
      modelRotation: [0, 0.12, 0],
      modelSize: 1.24,
      variantMaterials: {
        "glacier-cobalt": {
          mesh_Model_3_u1_v1: { tintTexture: "#dde2ea", roughness: 0.72, metalness: 0.02 },
        },
        "sandstone-dune": {
          mesh_Model_3_u1_v1: { tintTexture: "#e7d7c4", roughness: 0.68, metalness: 0.02 },
        },
        "slate-noir": {
          mesh_Model_3_u1_v1: { tintTexture: "#5b6270", roughness: 0.56, metalness: 0.06 },
        },
      },
      modelCredit: "Shoe scan: White Sneakers photoscan 8k by Kirill Alexandrov (BlenderKit Royalty-Free)",
      specs: [
        { label: "Upper", value: "3D Engineered Knit" },
        { label: "Midsole", value: "Sculpted PEBA Foam" },
        { label: "Stabilizer", value: "Ribbed TPU Heel" },
        { label: "Drop", value: "8mm Architectural" },
      ],
      variants: [
        {
          id: "glacier-cobalt",
          name: "Glacier / Cobalt",
          colorHex: "#dbe6f2",
          accentHex: "#4f46e5",
          finish: "matte",
          sizes: ["US 7", "US 8", "US 9", "US 10", "US 11", "US 12"],
        },
        {
          id: "sandstone-dune",
          name: "Sandstone / Bone",
          colorHex: "#d8c3a5",
          accentHex: "#9c8566",
          finish: "suede",
          priceDelta: 25,
          sizes: ["US 7", "US 8", "US 9", "US 10", "US 11", "US 12"],
        },
        {
          id: "slate-noir",
          name: "Graphite / Slate",
          colorHex: "#3e4450",
          accentHex: "#94a3b8",
          finish: "matte",
          priceDelta: 30,
          sizes: ["US 8", "US 9", "US 10", "US 11", "US 12"],
        },
      ],
    },
    {
      id: "chrono-04",
      slug: "chrono-04-monolith",
      name: "CHRONO-04 Automatic",
      subtitle: "Brushed Steel Sunburst Timepiece",
      category: "Horology · Atelier",
      edition: "Numbered 100",
      price: 2290,
      compareAtPrice: 2550,
      description:
        "316L stainless steel case with a radial-brushed architectural bezel, anti-reflective domed sapphire crystal, sunburst dial, and articulated multi-link steel bracelet.",
      glbUrl: "/cinematic/showroom/models/chrono-04-monolith.high.glb",
      lodUrls: {
        high: "/cinematic/showroom/models/chrono-04-monolith.high.glb",
        medium: "/cinematic/showroom/models/chrono-04-monolith.medium.glb",
        low: "/cinematic/showroom/models/chrono-04-monolith.low.glb",
      },
      turntable: {
        dir: "/cinematic/showroom/turntables/chrono-04-monolith",
        frames: 24,
        badge: "Cycles Raytraced 360°",
      },
      modelRotation: [0, 0.08, 0],
      modelSize: 1.06,
      variantMaterials: {
        "glacier-steel": {
          "Material.013": { color: "#d6dbe2", metalness: 0.96, roughness: 0.16 },
          fur: { color: "#9bb7cc", metalness: 0.55, roughness: 0.24 },
          "Material.015": { color: "#8ba9bf", metalness: 0.5, roughness: 0.28 },
        },
        "champagne-gold": {
          "Material.013": { color: "#dfc088", metalness: 0.96, roughness: 0.18 },
          fur: { color: "#232833", metalness: 0.45, roughness: 0.25 },
          "Material.015": { color: "#1d222b", metalness: 0.45, roughness: 0.28 },
        },
        "obsidian-dlc": {
          "Material.013": { color: "#2a2e36", metalness: 0.92, roughness: 0.26 },
          fur: { color: "#141820", metalness: 0.4, roughness: 0.22 },
          "Material.015": { color: "#11151c", metalness: 0.4, roughness: 0.25 },
        },
      },
      modelCredit: "Watch model: Wristwatch TISSOT 1853 / PR100 by Joachim Bornemann (CC0 1.0, BlenderKit)",
      specs: [
        { label: "Case", value: "316L Brushed Steel" },
        { label: "Crystal", value: "Sapphire AR Domed" },
        { label: "Dial", value: "Sunburst Metallic" },
        { label: "Water Res.", value: "100m / 10 ATM" },
      ],
      variants: [
        {
          id: "glacier-steel",
          name: "Glacier / Steel",
          colorHex: "#9bb7cc",
          accentHex: "#e2e8f0",
          finish: "metallic",
          sizes: ["38mm", "40mm", "42mm"],
        },
        {
          id: "champagne-gold",
          name: "Champagne / Noir",
          colorHex: "#d4b072",
          accentHex: "#1e232c",
          finish: "metallic",
          priceDelta: 240,
          sizes: ["38mm", "40mm", "42mm"],
        },
        {
          id: "obsidian-dlc",
          name: "Obsidian DLC",
          colorHex: "#242830",
          accentHex: "#64748b",
          finish: "matte",
          priceDelta: 180,
          sizes: ["40mm", "42mm"],
        },
      ],
    },
    {
      id: "forma-09",
      slug: "forma-09-acoustic",
      name: "FORMA-09 Acoustic",
      subtitle: "Reference Over-Ear Studio Monitor",
      category: "Audio · Series 02",
      edition: "Studio Flagship",
      price: 980,
      compareAtPrice: 1120,
      description:
        "Precision-damped acoustic chambers wrapped in matte anodized alloy, hand-stitched full-grain lambskin ear cushions, and brushed titanium headband yokes.",
      glbUrl: "/cinematic/showroom/models/forma-09-acoustic.high.glb",
      lodUrls: {
        high: "/cinematic/showroom/models/forma-09-acoustic.high.glb",
        medium: "/cinematic/showroom/models/forma-09-acoustic.medium.glb",
        low: "/cinematic/showroom/models/forma-09-acoustic.low.glb",
      },
      turntable: {
        dir: "/cinematic/showroom/turntables/forma-09-acoustic",
        frames: 24,
        badge: "Cycles Raytraced 360°",
      },
      modelRotation: [0, -0.22, 0],
      modelSize: 1.08,
      variantMaterials: {
        "obsidian-ti": {
          BlackPlastic: { color: "#15171c", roughness: 0.30, metalness: 0.16 },
          BlackLeazer: { color: "#111317", roughness: 0.44, metalness: 0.02 },
          Metal: { color: "#d4d8df", roughness: 0.16, metalness: 0.96 },
        },
        "chalk-champagne": {
          BlackPlastic: { color: "#dfd8cc", roughness: 0.34, metalness: 0.08 },
          BlackLeazer: { color: "#cbbba6", roughness: 0.48, metalness: 0.02 },
          Metal: { color: "#d4b483", roughness: 0.18, metalness: 0.94 },
        },
        "espresso-bronze": {
          BlackPlastic: { color: "#2b211c", roughness: 0.32, metalness: 0.12 },
          BlackLeazer: { color: "#3d2d24", roughness: 0.46, metalness: 0.03 },
          Metal: { color: "#b68c5e", roughness: 0.22, metalness: 0.92 },
        },
      },
      modelCredit: "Headphones model: Headphones by Georgy Uvarov (BlenderKit Royalty-Free)",
      specs: [
        { label: "Driver", value: "50mm Planar Beryllium" },
        { label: "Cushions", value: "Memory Lambskin" },
        { label: "Frame", value: "Anodized Alloy & Ti" },
        { label: "Battery", value: "48h Lossless USB-C" },
      ],
      variants: [
        {
          id: "obsidian-ti",
          name: "Obsidian / Titanium",
          colorHex: "#1c1f26",
          accentHex: "#cbd5e1",
          finish: "matte",
          sizes: ["Standard"],
        },
        {
          id: "chalk-champagne",
          name: "Chalk / Champagne",
          colorHex: "#dfd8cc",
          accentHex: "#d4b483",
          finish: "matte",
          priceDelta: 60,
          sizes: ["Standard"],
        },
        {
          id: "espresso-bronze",
          name: "Espresso / Bronze",
          colorHex: "#3d2d24",
          accentHex: "#b68c5e",
          finish: "suede",
          priceDelta: 80,
          sizes: ["Standard"],
        },
      ],
    },
  ],
};

export function ShowroomDemoClient() {
  return <SpatialShowroom config={ATELIER_VERON_CONFIG} />;
}
