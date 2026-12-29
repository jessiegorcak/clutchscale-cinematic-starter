import type { ShowroomLayoutPreset } from "./types";

export interface ProductSlotTransform {
  position: [number, number, number];
  rotation: [number, number, number];
  supportY: number;
  /** World Y of the surface the product stands on (shelf top, plinth top, floor). */
  surfaceY: number;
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

export function getOverviewCamera(
  layout: ShowroomLayoutPreset,
  isMobile = false,
  aspect = 16 / 9
): OverviewCameraConfig {
  // Portrait phones have a narrow horizontal field of view, so pull the camera back
  // until the full row of products fits across the width.
  const portrait = aspect < 1;
  // Portrait phones stack the products vertically (see stackSlotsForPortrait), so the
  // camera only needs a modest pull-back and the products stay large.
  const zBoost = isMobile ? (portrait ? 3.0 : 2.1) : 0;
  switch (layout) {
    case "wall-shelves":
      return { position: [0, 0.28, 7.05 + zBoost], target: [0, 0.12, 0], fov: isMobile ? 46 : 36 };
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
      const spacing = safeTotal <= 3 ? 2.02 : Math.max(1.65, 5.8 / safeTotal);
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
        surfaceY: y - 0.32 + 0.048,
        spotlightPos: [x, y + 2.35, z + 0.55],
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
        surfaceY: -0.325,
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
        rotation: [0, x < 0 ? 0.42 : x > 0 ? -0.42 : 0.1, 0],
        supportY: -0.32,
        surfaceY: -0.318,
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
        surfaceY: -0.358,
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
        surfaceY: -0.348,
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

/**
 * Product-shot inspect camera. Frames the product in the open area beside the
 * inspection panel (desktop) or in the upper part of the screen above the bottom
 * sheet (mobile), at a flattering three-quarter eye level.
 */
export function getInspectCamera(
  slot: ProductSlotTransform,
  productHeight: number,
  opts: { isMobile: boolean; aspect: number; fovDeg: number; panelSide: "left" | "right" }
): { position: [number, number, number]; target: [number, number, number] } {
  const [x, , z] = slot.position;
  const h = Math.max(0.4, productHeight);
  const cy = slot.surfaceY + h * 0.48;
  const vfov = (opts.fovDeg * Math.PI) / 180;
  const aspect = Math.max(0.3, opts.aspect);
  if (opts.isMobile) {
    // Product occupies ~62% of the width and sits in the top ~48% of the screen.
    const dist = (h * 1.35) / (2 * Math.tan(vfov / 2) * aspect * 0.56);
    const d = Math.max(dist, h * 2.2);
    const visibleH = 2 * d * Math.tan(vfov / 2);
    // Shift the target down so the product rises into the upper area.
    const targetY = cy - visibleH * 0.13;
    return { position: [x + h * 0.35, cy + h * 0.45, z + d], target: [x, targetY, z] };
  }
  // Desktop: panel covers ~34% of width on one side. Use the remaining width.
  const freeFrac = 0.62;
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
  const dist = (h * 1.45) / (2 * Math.tan(hfov / 2) * freeFrac * 0.7);
  const d = Math.max(dist, h * 2.55);
  const visibleW = 2 * d * Math.tan(hfov / 2);
  // Move target toward the panel side so the product appears centred in the free area.
  const shift = visibleW * 0.165 * (opts.panelSide === "right" ? 1 : -1);
  const yaw = 0.32 * (opts.panelSide === "right" ? -1 : 1);
  return {
    position: [x + shift + Math.sin(yaw) * d, cy + h * 0.38, z + Math.cos(yaw) * d],
    target: [x + shift, cy - h * 0.04, z],
  };
}

/**
 * Portrait phones have a narrow horizontal field of view. Laying three products out in a
 * row forces the camera far back and makes them tiny, so stack them vertically instead:
 * each product steps down the screen with a small horizontal offset, using the tall screen.
 */
export function stackSlotsForPortrait(
  slots: ProductSlotTransform[],
  layout: ShowroomLayoutPreset
): ProductSlotTransform[] {
  const n = slots.length;
  const step = layout === "wall-shelves" ? 1.28 : 1.42;
  return slots.map((slot, i) => {
    const row = i - (n - 1) / 2; // -1, 0, 1 for three products
    const dy = -row * step;
    const x = row * 0.62;
    return {
      ...slot,
      position: [x, slot.position[1] + dy, slot.position[2]],
      rotation: [slot.rotation[0], row === 0 ? 0.12 : row < 0 ? 0.3 : -0.3, slot.rotation[2]],
      supportY: slot.supportY + dy,
      surfaceY: slot.surfaceY + dy,
      spotlightPos: [x, slot.spotlightPos[1] + dy, slot.spotlightPos[2]],
      fallbackPanelSide: "right",
    };
  });
}
