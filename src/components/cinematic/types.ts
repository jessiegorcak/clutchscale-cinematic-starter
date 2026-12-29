export interface CinematicManifest {
  slug: string;
  frameCount: number;
  mobileFrameCount: number;
  fps: number;
  mobileFps?: number;
  durationSec: number;
  width: number;
  height: number;
  mobileWidth: number;
  mobileHeight: number;
  formats: string[];
  poster: string;
  posterAvif?: string;
  desktopPattern: string;
  mobilePattern: string;
  indexPad: number;
  indexStart: number;
  totalDesktopBytes: number;
  totalMobileBytes: number;
  avgDesktopFrameKB?: number;
  avgMobileFrameKB?: number;
  source: string;
}

export interface HotspotItem {
  id: string;
  number: string | number;
  label: string;
  subtitle?: string;
  x: number;
  y: number;
  startProgress?: number;
  endProgress?: number;
  floor?: string;
  metrics?: { label: string; value: string }[];
  description: string;
  image?: string;
  ctaLabel?: string;
}

export interface ParallaxLayerItem {
  id: string;
  label: string;
  sublabel?: string;
  emoji?: string;
  accent?: string;
  x: number;
  y: number;
  depth: number;
  size?: "sm" | "md" | "lg";
}

export interface ExplodedLayerItem {
  id: string;
  code: string;
  name: string;
  material: string;
  thickness: string;
  description: string;
  accent: string;
  offsetMultiplier: number;
}

export interface CompareVehicle {
  id: string;
  name: string;
  category: string;
  price: number;
  dailyRate?: number;
  horsepower: number;
  zeroToSixty: string;
  topSpeed: string;
  drivetrain: string;
  rangeOrFuel: string;
  accent: string;
  tagline: string;
}

export interface LeadSubmissionPayload {
  demoSlug: string;
  name: string;
  email: string;
  phone?: string;
  service: string;
  preferredDate?: string;
  preferredTime?: string;
  vehicleOrUnit?: string;
  notes?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface LeadRecord extends LeadSubmissionPayload {
  id: string;
  createdAt: string;
  smsPreview?: string;
  forwardedToMasterBrain: boolean;
  status: "new" | "confirmed";
}
