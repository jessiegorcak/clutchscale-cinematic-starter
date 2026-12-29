export type ShowroomLayoutPreset =
  | "wall-shelves"
  | "pedestal-gallery"
  | "carousel-ring"
  | "garage-lot"
  | "furniture-room";

export type MaterialFinish = "matte" | "gloss" | "metallic" | "suede" | "glass";

export type ProceduralModelKind =
  | "sneaker"
  | "chronograph"
  | "acoustic-headphone"
  | "sculptural-chair"
  | "aero-coupe";

export interface ShowroomVariant {
  id: string;
  name: string;
  colorHex: string;
  accentHex?: string;
  finish?: MaterialFinish;
  priceDelta?: number;
  sizes?: string[];
}

export interface ShowroomProductSpec {
  label: string;
  value: string;
}

export interface ShowroomProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  badge?: string;
  edition?: string;
  description: string;
  specs: ShowroomProductSpec[];
  /** Optional Draco/Meshopt-compressed GLB URL (with optional LOD URLs). */
  glbUrl?: string;
  lodUrls?: {
    high?: string;
    medium?: string;
    low?: string;
  };
  /** Fallback or standalone procedural Three.js model kind. */
  proceduralModel?: ProceduralModelKind;
  variants: ShowroomVariant[];
  scale?: number;
  rotationOffset?: [number, number, number];
}

export interface ShowroomCartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  variantId: string;
  variantName: string;
  colorHex: string;
  size?: string;
  unitPrice: number;
  quantity: number;
}

export interface SpatialShowroomConfig {
  brandName: string;
  brandTagline?: string;
  currency?: string;
  defaultLayout?: ShowroomLayoutPreset;
  allowLayoutSwitch?: boolean;
  accentColor?: string;
  products: ShowroomProduct[];
  stripeCheckoutEndpoint?: string;
  onAddToCart?: (item: ShowroomCartItem) => void;
}
