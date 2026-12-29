"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";

export interface GlassCarouselCard {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  metric: string;
  accent: string;
  secondary?: string;
}

export interface GlassCardCarouselProps {
  scrollProgressRef: React.MutableRefObject<number>;
  cards: GlassCarouselCard[];
  /** Scroll range [start, end] during which the carousel is visible and rotating */
  scrollRange?: [number, number];
  /** Ring radius in world units */
  radius?: number;
  /** World-space center of the ring */
  position?: [number, number, number];
  /** Enable full MeshTransmissionMaterial refraction (disable on low/mobile tiers) */
  highQualityGlass?: boolean;
  /** Callback when the front-most focused card changes */
  onFocusChange?: (index: number) => void;
}

/** Build a smooth rounded-rectangle 2D shape centered at (0,0) */
function createRoundedRectShape(width: number, height: number, r: number): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const radius = Math.min(r, hw * 0.45, hh * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + radius, -hh);
  shape.lineTo(hw - radius, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + radius);
  shape.lineTo(hw, hh - radius);
  shape.quadraticCurveTo(hw, hh, hw - radius, hh);
  shape.lineTo(-hw + radius, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - radius);
  shape.lineTo(-hw, -hh + radius);
  shape.quadraticCurveTo(-hw, -hh, -hw + radius, -hh);
  return shape;
}

/** Draw a rounded rectangle path in 2D canvas */
function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** Draw bespoke editorial vector artwork in the upper-right of each glass card */
function drawEditorialArtwork(
  ctx: CanvasRenderingContext2D,
  index: number,
  w: number,
  h: number,
  accent: string,
  secondary: string
) {
  ctx.save();
  const cx = w * 0.77;
  const cy = h * 0.34;

  // Soft studio rim halo behind the emblem (subtle, never a cheap solid circle)
  const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 210);
  glow.addColorStop(0, accent + "48");
  glow.addColorStop(0.5, secondary + "1e");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(w * 0.42, 0, w * 0.58, h * 0.78);

  ctx.strokeStyle = accent + "aa";
  ctx.lineWidth = 1.6;

  const variant = index % 5;
  if (variant === 0) {
    // Spatial OS: concentric tilted orbital perspective rings
    for (let r = 34; r <= 122; r += 22) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.35 + r * 0.002);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.15, r * 0.58, 0, 0, Math.PI * 2);
      ctx.strokeStyle = r === 78 ? "#ffffff99" : accent + "77";
      ctx.stroke();
      ctx.restore();
    }
  } else if (variant === 1) {
    // Quantum FinTech: precision liquidity contour wave curves
    for (let i = 0; i < 7; i++) {
      ctx.beginPath();
      const yOff = cy - 66 + i * 22;
      for (let x = cx - 130; x <= cx + 130; x += 6) {
        const t = (x - cx) / 130;
        const y = yOff + Math.sin(t * Math.PI * 1.8 + i * 0.55) * 18 * Math.exp(-t * t * 0.6);
        if (x === cx - 130) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = i === 3 ? "#ffffffaa" : accent + "66";
      ctx.stroke();
    }
  } else if (variant === 2) {
    // Hypercar Atelier: aerodynamic speed-arc streamlines
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      const rad = 52 + i * 18;
      ctx.arc(cx + 20, cy + 50, rad, Math.PI * 1.08, Math.PI * 1.82);
      ctx.strokeStyle = i === 2 ? "#ffffffbb" : accent + "78";
      ctx.lineWidth = i === 2 ? 2.2 : 1.3;
      ctx.stroke();
    }
  } else if (variant === 3) {
    // Spatial Audio: harmonic interference frequency arcs
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, 108, 34, 0, 0, Math.PI * 2);
      ctx.strokeStyle = i % 3 === 0 ? "#ffffff88" : accent + "55";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Orbital Robotics: precision telemetry reticle & golden-ratio arcs
    for (let r = 30; r <= 118; r += 29) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = accent + "58";
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx - 135, cy);
    ctx.lineTo(cx + 135, cy);
    ctx.moveTo(cx, cy - 125);
    ctx.lineTo(cx, cy + 125);
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.restore();
}

/** Word-wrap helper for crisp editorial subtitles */
function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(" ");
  let line = "";
  let curY = y;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, curY);
}

/**
 * Hi-DPI (1024x640) semi-translucent frosted editorial face with rounded clip
 * so real MeshTransmissionMaterial refraction shines through the glass slab.
 */
function createCardTexture(
  card: GlassCarouselCard,
  index: number,
  total: number
): THREE.CanvasTexture {
  const w = 1024;
  const h = 640;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.clearRect(0, 0, w, h);

  // Clip everything to a smooth rounded rectangle matching the bevelled crystal slab
  const pad = 10;
  const cornerR = 46;
  roundRectPath(ctx, pad, pad, w - pad * 2, h - pad * 2, cornerR);
  ctx.clip();

  // Translucent dark-frosted scrim (lets real glass refraction bleed through!)
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "rgba(10, 12, 24, 0.62)");
  bg.addColorStop(0.55, "rgba(14, 15, 30, 0.50)");
  bg.addColorStop(1, "rgba(8, 10, 20, 0.70)");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Bespoke vector artwork emblem in upper-right
  drawEditorialArtwork(ctx, index, w, h, card.accent, card.secondary ?? "#c084fc");

  // Crisp studio glass diagonal specular sweep
  const sheen = ctx.createLinearGradient(0, 0, w * 0.65, h * 0.85);
  sheen.addColorStop(0, "rgba(255, 255, 255, 0.14)");
  sheen.addColorStop(0.24, "rgba(255, 255, 255, 0.03)");
  sheen.addColorStop(1, "rgba(255, 255, 255, 0.0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // Ultra-fine inner specular hairline border (never thick neon box)
  roundRectPath(ctx, pad + 2, pad + 2, w - (pad + 2) * 2, h - (pad + 2) * 2, cornerR - 2);
  const borderGrad = ctx.createLinearGradient(0, 0, w, h);
  borderGrad.addColorStop(0, "rgba(255, 255, 255, 0.42)");
  borderGrad.addColorStop(0.45, card.accent + "66");
  borderGrad.addColorStop(1, "rgba(255, 255, 255, 0.14)");
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top Header: Index + Rounded Category Pill
  const marginX = 58;
  ctx.fillStyle = "rgba(255, 255, 255, 0.50)";
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.textAlign = "left";
  ctx.fillText(`0${index + 1} / 0${total}`, marginX, 78);

  const tagText = card.tag.toUpperCase();
  ctx.font = '600 16px "JetBrains Mono", monospace';
  const tagWidth = ctx.measureText(tagText).width + 38;
  roundRectPath(ctx, marginX + 94, 52, tagWidth, 38, 19);
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fill();
  ctx.strokeStyle = card.accent + "88";
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.fillStyle = "#f8fafc";
  ctx.fillText(tagText, marginX + 113, 77);

  // Project Title (crisp Swiss editorial display)
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 66px "Space Grotesk", "Inter", system-ui, sans-serif';
  ctx.fillText(card.title, marginX, 305);

  // Subtitle (clean wrapped editorial body)
  ctx.fillStyle = "rgba(226, 232, 240, 0.78)";
  ctx.font = '400 26px "Inter", system-ui, sans-serif';
  drawWrappedText(ctx, card.subtitle, marginX, 358, w * 0.64, 36);

  // Hairline architectural divider
  const divGrad = ctx.createLinearGradient(marginX, 0, w - marginX, 0);
  divGrad.addColorStop(0, "rgba(255,255,255,0.22)");
  divGrad.addColorStop(0.65, "rgba(255,255,255,0.08)");
  divGrad.addColorStop(1, "rgba(255,255,255,0.02)");
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(marginX, 476);
  ctx.lineTo(w - marginX, 476);
  ctx.stroke();

  // Bottom Left: Key Impact Metric
  ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
  ctx.font = '500 14px "JetBrains Mono", monospace';
  ctx.fillText("OUTCOME", marginX, 514);

  ctx.fillStyle = card.accent;
  ctx.font = '700 34px "Space Grotesk", "Inter", sans-serif';
  ctx.fillText(card.metric, marginX, 558);

  // Bottom Right: Refined Case Study Pill
  const ctaText = "VIEW CASE  ↗";
  ctx.font = '600 16px "JetBrains Mono", monospace';
  const ctaW = ctx.measureText(ctaText).width + 44;
  const ctaX = w - marginX - ctaW;
  roundRectPath(ctx, ctaX, 514, ctaW, 48, 24);
  ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.24)";
  ctx.lineWidth = 1.25;
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.90)";
  ctx.textAlign = "center";
  ctx.fillText(ctaText, ctaX + ctaW / 2, 544);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function GlassCardCarousel({
  scrollProgressRef,
  cards,
  scrollRange = [0.43, 0.71],
  radius = 3.85,
  position = [0, 0, -0.55],
  highQualityGlass = true,
  onFocusChange,
}: GlassCardCarouselProps) {
  const rootRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);
  const cardRefs = useRef<Array<THREE.Group | null>>([]);
  const faceMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([]);
  const lastFocusRef = useRef<number>(-1);

  const cardWidth = 2.72;
  const cardHeight = 1.70;
  const cornerRadius = 0.14;

  const textures = useMemo(() => {
    if (typeof document === "undefined") return [];
    return cards.map((card, i) => createCardTexture(card, i, cards.length));
  }, [cards]);

  // Sculpted rounded bevelled crystal glass slab geometry + matching metallic rim bezel
  const { slabGeom, rimGeom, faceGeom } = useMemo(() => {
    const slabShape = createRoundedRectShape(cardWidth, cardHeight, cornerRadius);
    const slab = new THREE.ExtrudeGeometry(slabShape, {
      depth: 0.085,
      bevelEnabled: true,
      bevelThickness: 0.032,
      bevelSize: 0.028,
      bevelSegments: 6,
      curveSegments: 20,
    });
    slab.center();

    // Ultra-sleek machined titanium hairline bezel hugging the crystal bevel
    const outerShape = createRoundedRectShape(
      cardWidth + 0.048,
      cardHeight + 0.048,
      cornerRadius + 0.022
    );
    const innerHole = createRoundedRectShape(
      cardWidth + 0.026,
      cardHeight + 0.026,
      cornerRadius + 0.012
    );
    outerShape.holes.push(innerHole);
    const rim = new THREE.ExtrudeGeometry(outerShape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 20,
    });
    rim.center();

    const face = new THREE.PlaneGeometry(cardWidth * 0.995, cardHeight * 0.995);
    return { slabGeom: slab, rimGeom: rim, faceGeom: face };
  }, [cardWidth, cardHeight, cornerRadius]);

  useEffect(() => {
    return () => {
      textures.forEach((t) => t.dispose());
      slabGeom.dispose();
      rimGeom.dispose();
      faceGeom.dispose();
    };
  }, [textures, slabGeom, rimGeom, faceGeom]);

  useFrame((state, delta) => {
    const root = rootRef.current;
    const ring = ringRef.current;
    if (!root || !ring) return;

    const s = scrollProgressRef.current;
    const [start, end] = scrollRange;

    const fadeIn = THREE.MathUtils.smoothstep(s, start - 0.04, start + 0.055);
    const fadeOut = 1 - THREE.MathUtils.smoothstep(s, end - 0.045, end + 0.035);
    const vis = fadeIn * fadeOut;

    root.visible = vis > 0.01;
    if (!root.visible) return;

    const localProgress = THREE.MathUtils.clamp(
      (s - start) / Math.max(0.001, end - start),
      0,
      1
    );
    const totalCards = Math.max(1, cards.length);
    const stepAngle = (Math.PI * 2) / totalCards;

    // Frame-rate independent smooth orbit so each card locks cleanly into hero front-center framing
    const targetRotY = -localProgress * stepAngle * (totalCards - 1);
    const lerpFactor = 1 - Math.exp(-9 * Math.min(delta, 0.05));
    ring.rotation.y = THREE.MathUtils.lerp(ring.rotation.y, targetRotY, lerpFactor);

    const sScale = 0.72 + vis * 0.28;
    root.scale.setScalar(sScale);
    root.position.set(
      position[0],
      position[1] + Math.sin(state.clock.elapsedTime * 0.75) * 0.045,
      position[2]
    );

    let bestIdx = 0;
    let bestDot = -Infinity;

    for (let i = 0; i < totalCards; i++) {
      const grp = cardRefs.current[i];
      if (!grp) continue;
      const baseAngle = i * stepAngle;
      const worldAngle = baseAngle + ring.rotation.y;
      const focus = Math.cos(worldAngle);
      if (focus > bestDot) {
        bestDot = focus;
        bestIdx = i;
      }

      // Panoramic depth-of-field arc: hide far rear cards so blank card backs never clutter the scene
      const frontFade = THREE.MathUtils.smoothstep(focus, -0.05, 0.35);
      grp.visible = frontFade > 0.01;
      if (!grp.visible) continue;

      const heroBoost = THREE.MathUtils.smoothstep(focus, 0.55, 1.0);
      const scale = (0.76 + heroBoost * 0.30) * (0.85 + frontFade * 0.15);
      grp.scale.setScalar(scale);
      grp.position.y =
        Math.sin(state.clock.elapsedTime * 0.9 + i * 1.35) * 0.03 + heroBoost * 0.06;

      const faceMat = faceMatRefs.current[i];
      if (faceMat) {
        faceMat.opacity = (0.42 + heroBoost * 0.56) * frontFade * vis;
      }
    }

    if (bestIdx !== lastFocusRef.current) {
      lastFocusRef.current = bestIdx;
      onFocusChange?.(bestIdx);
    }
  });

  return (
    <group ref={rootRef} position={position}>
      <group ref={ringRef}>
        {cards.map((card, i) => {
          const angle = (i / Math.max(1, cards.length)) * Math.PI * 2;
          const x = Math.sin(angle) * radius;
          const z = Math.cos(angle) * radius;
          return (
            <group
              key={card.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              position={[x, 0, z]}
              rotation={[0, angle, 0]}
            >
              {/* Rounded Bevelled Crystal Glass Slab with real refraction & chromatic aberration */}
              <mesh geometry={slabGeom}>
                {highQualityGlass ? (
                  <MeshTransmissionMaterial
                    transmission={0.86}
                    thickness={0.48}
                    roughness={0.08}
                    ior={1.48}
                    chromaticAberration={0.038}
                    anisotropy={0.22}
                    distortion={0.04}
                    distortionScale={0.25}
                    temporalDistortion={0.06}
                    clearcoat={1}
                    clearcoatRoughness={0.06}
                    attenuationColor={card.accent}
                    attenuationDistance={3.2}
                    color="#e2e8f0"
                    samples={4}
                    resolution={256}
                    backside={false}
                  />
                ) : (
                  <meshPhysicalMaterial
                    color="#1a2238"
                    transmission={0.68}
                    transparent
                    opacity={0.92}
                    roughness={0.12}
                    metalness={0.1}
                    ior={1.48}
                    thickness={0.45}
                    clearcoat={1}
                    clearcoatRoughness={0.08}
                  />
                )}
              </mesh>

              {/* Precision Machined Brushed-Titanium & Accent Bezel Frame */}
              <mesh geometry={rimGeom}>
                <meshStandardMaterial
                  color="#3b4358"
                  emissive={card.accent}
                  emissiveIntensity={0.22}
                  metalness={0.94}
                  roughness={0.16}
                />
              </mesh>

              {/* Semi-translucent Hi-DPI Editorial Project Face */}
              {textures[i] && (
                <mesh geometry={faceGeom} position={[0, 0, 0.082]}>
                  <meshBasicMaterial
                    ref={(el) => {
                      faceMatRefs.current[i] = el;
                    }}
                    map={textures[i]}
                    transparent
                    opacity={0.96}
                    depthWrite={false}
                  />
                </mesh>
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
}
