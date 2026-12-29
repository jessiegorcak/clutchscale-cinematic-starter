import type { ShowroomLayoutPreset } from "./types";

export interface ProductSlotTransform {
  position: [number, number, number];
  rotation: [number, number, number];
  supportY: number;
  spotlightPos: [number, number, number];
  labelOffset: [number, number, number];
  inspectCameraPos: [number, number, number];
  inspectTarget: [number, number, number];
  fallbackPanelSide: "left" | "right";
}

export interface OverviewCameraConfig {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

export interface LayoutPresetMeta {
  id: ShowroomLayoutPreset;
  label: string;
  shortLabel: string;
  industries: string;
  description: string;
}

export const LAYOUT_PRESETS: LayoutPresetMeta[] = [
  {
    id: "wall-shelves",
    label: "Wall Shelves",
    shortLabel: "Shelves",
    industries: "Retail · Footwear · Luxury Objects",
    description: "Board-formed architectural concrete wall with floating frosted glass shelves and overhead gallery spotlights.",
  },
  {
    id: "pedestal-gallery",
    label: "Pedestal Gallery",
    shortLabel: "Pedestals",
    industries: "Jewelry · Collectibles · Art",
    description: "Monolithic museum concrete plinths arranged in an illuminated gallery arc.",
  },
  {
    id: "carousel-ring",
    label: "Carousel Ring",
    shortLabel: "Carousel",
    industries: "Flagship Launches · Consumer Tech",
    description: "Obsidian and brushed-titanium circular exhibition ring with radial spotlights.",
  },
  {
    id: "garage-lot",
    label: "Garage Bay",
    shortLabel: "Garage",
    industries: "Automotive · Dealerships · Motorcycles",
    description: "Architectural concrete studio bay with overhead linear LED lightbars and reflective epoxy floor.",
  },
  {
    id: "furniture-room",
    label: "Living Room",
    shortLabel: "Room",
    industries: "Furniture · Interior Design · Real Estate",
    description: "Warm daylight architectural room with oak floorboards, plaster backdrop, and soft skylight.",
  },
];

export function isValidLayoutPreset(val: string | null | undefined): val is ShowroomLayoutPreset {
  return LAYOUT_PRESETS.some((p) => p.id === val);
}

export function getOverviewCamera(layout: ShowroomLayoutPreset, isMobile = false): OverviewCameraConfig {
  const zBoost = isMobile ? 2.1 : 0;
  switch (layout) {
    case "wall-shelves":
      return { position: [0, 0.35, 6.2 + zBoost], target: [0, 0.15, 0], fov: isMobile ? 46 : 38 };
    case "pedestal-gallery":
      return { position: [0, 1.4, 6.8 + zBoost], target: [0, 0.1, 0], fov: isMobile ? 48 : 40 };
    case "carousel-ring":
      return { position: [0, 2.2, 6.9 + zBoost], target: [0, 0.0, 0], fov: isMobile ? 48 : 40 };
    case "garage-lot":
      return { position: [0, 1.15, 7.2 + zBoost], target: [0, 0.05, 0], fov: isMobile ? 48 : 40 };
    case "furniture-room":
      return { position: [0, 1.35, 6.8 + zBoost], target: [0, 0.1, 0], fov: isMobile ? 48 : 40 };
  }
}

export function getProductSlotTransform(
  layout: ShowroomLayoutPreset,
  index: number,
  total: number
): ProductSlotTransform {
  const safeTotal = Math.max(1, total);
  const centerOffset = index - (safeTotal - 1) / 2;

  switch (layout) {
    case "wall-shelves": {
      const spacing = safeTotal <= 3 ? 2.35 : Math.max(1.75, 6.4 / safeTotal);
      const x = centerOffset * spacing;
      // Subtle staggered architectural elevation for visual rhythm
      const y = index === 1 && safeTotal === 3 ? 0.32 : 0.05;
      const z = 0.05;
      const panelSide: "left" | "right" = x <= 0 ? "right" : "left";
      // Frame the inspected product slightly off-center opposite the panel
      const camOffsetX = panelSide === "right" ? 0.58 : -0.58;
      return {
        position: [x, y + 0.08, z],
        rotation: [0, x < 0 ? 0.28 : x > 0 ? -0.28 : 0.12, 0],
        supportY: y - 0.32,
        spotlightPos: [x, y + 2.5, z + 0.9],
        labelOffset: [0, 1.02, -0.35],
        inspectCameraPos: [x + camOffsetX, y + 0.52, z + 2.35],
        inspectTarget: [x + camOffsetX * 0.35, y + 0.22, z],
        fallbackPanelSide: panelSide,
      };
    }

    case "pedestal-gallery": {
      const arcRadius = 3.2;
      const spread = Math.min(0.62, 1.5 / safeTotal);
      const angle = centerOffset * spread;
      const x = Math.sin(angle) * arcRadius;
      const z = Math.cos(angle) * arcRadius - arcRadius + 0.4;
      const y = 0.05;
      const panelSide: "left" | "right" = x <= 0 ? "right" : "left";
      const camOffsetX = panelSide === "right" ? 0.55 : -0.55;
      return {
        position: [x, y + 0.1, z],
        rotation: [0, -angle * 0.7, 0],
        supportY: -0.34,
        spotlightPos: [x, 3.0, z + 0.8],
        labelOffset: [0, 1.05, 0],
        inspectCameraPos: [x + camOffsetX, y + 0.65, z + 2.35],
        inspectTarget: [x + camOffsetX * 0.32, y + 0.22, z],
        fallbackPanelSide: panelSide,
      };
    }

    case "carousel-ring": {
      const radius = 2.25;
      const angle = (index / safeTotal) * Math.PI * 2 - Math.PI / 2 + 0.35;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius * 0.68;
      const y = 0.05;
      const panelSide: "left" | "right" = x <= 0 ? "right" : "left";
      const camOffsetX = panelSide === "right" ? 0.55 : -0.55;
      return {
        position: [x, y + 0.1, z],
        rotation: [0, -angle + Math.PI / 2, 0],
        supportY: -0.32,
        spotlightPos: [x, 3.1, z + 0.6],
        labelOffset: [0, 1.05, 0],
        inspectCameraPos: [x + camOffsetX, y + 0.72, z + 2.4],
        inspectTarget: [x + camOffsetX * 0.3, y + 0.2, z],
        fallbackPanelSide: panelSide,
      };
    }

    case "garage-lot": {
      const spacing = safeTotal <= 3 ? 2.55 : Math.max(1.9, 7.0 / safeTotal);
      const x = centerOffset * spacing;
      const z = Math.abs(centerOffset) * -0.35;
      const y = -0.32;
      const panelSide: "left" | "right" = x <= 0 ? "right" : "left";
      const camOffsetX = panelSide === "right" ? 0.58 : -0.58;
      return {
        position: [x, y + 0.42, z],
        rotation: [0, x < 0 ? 0.38 : x > 0 ? -0.38 : 0.22, 0],
        supportY: -0.35,
        spotlightPos: [x, 3.2, z + 0.7],
        labelOffset: [0, 1.15, 0],
        inspectCameraPos: [x + camOffsetX, y + 0.92, z + 2.45],
        inspectTarget: [x + camOffsetX * 0.32, y + 0.48, z],
        fallbackPanelSide: panelSide,
      };
    }

    case "furniture-room": {
      const spacing = safeTotal <= 3 ? 2.45 : Math.max(1.85, 6.6 / safeTotal);
      const x = centerOffset * spacing;
      const z = index === 1 && safeTotal === 3 ? -0.35 : 0.15;
      const y = -0.22;
      const panelSide: "left" | "right" = x <= 0 ? "right" : "left";
      const camOffsetX = panelSide === "right" ? 0.55 : -0.55;
      return {
        position: [x, y + 0.32, z],
        rotation: [0, x < 0 ? 0.26 : x > 0 ? -0.26 : 0, 0],
        supportY: -0.34,
        spotlightPos: [x, 3.0, z + 0.9],
        labelOffset: [0, 1.1, 0],
        inspectCameraPos: [x + camOffsetX, y + 0.85, z + 2.4],
        inspectTarget: [x + camOffsetX * 0.32, y + 0.4, z],
        fallbackPanelSide: panelSide,
      };
    }
  }
}

/**
 * Determine which side the HTML inspection panel should appear on so it never covers the product.
 * screenXRatio is in [0, 1] (0 = far left of viewport, 1 = far right).
 */
export function computeOverlaySide(
  screenXRatio: number | null | undefined,
  fallbackSide: "left" | "right"
): "left" | "right" {
  if (typeof screenXRatio !== "number" || Number.isNaN(screenXRatio)) {
    return fallbackSide;
  }
  return screenXRatio <= 0.5 ? "right" : "left";
}
