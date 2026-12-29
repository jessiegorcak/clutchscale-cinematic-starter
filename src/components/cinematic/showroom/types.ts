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

export interface ShowroomTurntableConfig {
  /** Base directory containing frame-00.webp .. frame-(N-1).webp */
  dir: string;
  /** Total frame count in the 360° sequence */
  frames: number;
  /** Optional caption shown in the Cycles Studio badge */
  badge?: string;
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
  /** Optional Apple-style pre-rendered Blender Cycles 360° turntable sequence. */
  turntable?: ShowroomTurntableConfig;
  /** Fallback or standalone procedural Three.js model kind. */
  proceduralModel?: ProceduralModelKind;
  variants: ShowroomVariant[];
  scale?: number;
  rotationOffset?: [number, number, number];
  /** Euler rotation (radians) applied to the GLB so it faces the camera and stands upright. */
  modelRotation?: [number, number, number];
  /** Largest dimension of the normalized model, in scene units (default 1.0). */
  modelSize?: number;
  /** Maps product variant id -> KHR_materials_variants variant name inside the GLB. */
  materialVariants?: Record<string, string>;
  /**
   * Per-variant material overrides keyed by glTF material name, for models without
   * KHR_materials_variants. `tintTexture` multiplies an authored base-colour texture.
   */
  variantMaterials?: Record<
    string,
    Record<string, { color?: string; tintTexture?: string; roughness?: number; metalness?: number }>
  >;
  /** Attribution line for the 3D asset (shown in the demo credits). */
  modelCredit?: string;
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
