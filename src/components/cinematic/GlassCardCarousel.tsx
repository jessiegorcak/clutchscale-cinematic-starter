"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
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
  /** Callback when the front-most focused card changes */
  onFocusChange?: (index: number) => void;
}

function createCardTexture(card: GlassCarouselCard, index: number): THREE.CanvasTexture {
  const w = 768;
  const h = 480;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Dark frosted glass gradient backing
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "rgba(14, 16, 30, 0.88)");
  bg.addColorStop(0.55, "rgba(22, 18, 42, 0.78)");
  bg.addColorStop(1, "rgba(10, 14, 26, 0.92)");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Abstract glowing nebula orb inside the glass card
  const orb = ctx.createRadialGradient(w * 0.76, h * 0.34, 16, w * 0.76, h * 0.34, 240);
  orb.addColorStop(0, card.accent + "cc");
  orb.addColorStop(0.45, (card.secondary ?? "#ec4899") + "55");
  orb.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = orb;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid lines
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.lineWidth = 1;
  for (let x = 48; x < w; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 48; y < h; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Frosted specular diagonal sheen
  const sheen = ctx.createLinearGradient(0, 0, w * 0.7, h);
  sheen.addColorStop(0, "rgba(255,255,255,0.16)");
  sheen.addColorStop(0.32, "rgba(255,255,255,0.03)");
  sheen.addColorStop(1, "rgba(255,255,255,0.0)");
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // Outer luminous glass border
  ctx.strokeStyle = card.accent + "aa";
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Top index & tag pill
  ctx.fillStyle = "rgba(255,255,255,0.10)";
  ctx.fillRect(42, 42, 230, 38);
  ctx.strokeStyle = card.accent + "99";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 42, 230, 38);

  ctx.fillStyle = "#ffffff";
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(`0${index + 1} · ${card.tag.toUpperCase()}`, 58, 67);

  // Project Title
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 54px "Space Grotesk", "Inter", sans-serif';
  ctx.fillText(card.title, 42, 215);

  // Subtitle
  ctx.fillStyle = "rgba(226, 232, 240, 0.82)";
  ctx.font = '400 24px "Inter", sans-serif';
  ctx.fillText(card.subtitle, 42, 266);

  // Divider
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(42, 344);
  ctx.lineTo(w - 42, 344);
  ctx.stroke();

  // Bottom Metric + CTA hint
  ctx.fillStyle = card.accent;
  ctx.font = '700 30px "Space Grotesk", "Inter", sans-serif';
  ctx.fillText(card.metric, 42, 405);

  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.textAlign = "right";
  ctx.fillText("CASE STUDY ↗", w - 42, 402);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function GlassCardCarousel({
  scrollProgressRef,
  cards,
  scrollRange = [0.43, 0.72],
  radius = 3.65,
  position = [0, 0, -0.4],
  onFocusChange,
}: GlassCardCarouselProps) {
  const rootRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);
  const cardRefs = useRef<Array<THREE.Group | null>>([]);
  const lastFocusRef = useRef<number>(-1);

  const textures = useMemo(() => {
    if (typeof document === "undefined") return [];
    return cards.map((card, i) => createCardTexture(card, i));
  }, [cards]);

  useEffect(() => {
    return () => {
      textures.forEach((t) => t.dispose());
    };
  }, [textures]);

  const cardWidth = 2.48;
  const cardHeight = 1.55;

  const edgeGeom = useMemo(
    () => new THREE.EdgesGeometry(new THREE.BoxGeometry(cardWidth + 0.02, cardHeight + 0.02, 0.07)),
    [cardWidth, cardHeight]
  );

  useEffect(() => {
    return () => {
      edgeGeom.dispose();
    };
  }, [edgeGeom]);

  useFrame((state) => {
    const root = rootRef.current;
    const ring = ringRef.current;
    if (!root || !ring) return;

    const s = scrollProgressRef.current;
    const [start, end] = scrollRange;

    const fadeIn = THREE.MathUtils.smoothstep(s, start - 0.04, start + 0.05);
    const fadeOut = 1 - THREE.MathUtils.smoothstep(s, end - 0.04, end + 0.04);
    const vis = fadeIn * fadeOut;

    root.visible = vis > 0.01;
    if (!root.visible) return;

    const localProgress = THREE.MathUtils.clamp((s - start) / Math.max(0.001, end - start), 0, 1);
    const totalCards = Math.max(1, cards.length);
    const stepAngle = (Math.PI * 2) / totalCards;

    // Rotate the ring so each card visits the front-center focus
    const targetRotY = -localProgress * stepAngle * (totalCards - 0.35);
    ring.rotation.y = THREE.MathUtils.lerp(ring.rotation.y, targetRotY, 0.14);

    // Subtle float & entry scale
    const sScale = 0.65 + vis * 0.35;
    root.scale.setScalar(sScale);
    root.position.set(
      position[0],
      position[1] + Math.sin(state.clock.elapsedTime * 0.9) * 0.06,
      position[2]
    );

    // Determine focused card (closest to +Z in world space)
    let bestIdx = 0;
    let bestDot = -Infinity;

    for (let i = 0; i < totalCards; i++) {
      const grp = cardRefs.current[i];
      if (!grp) continue;
      const baseAngle = i * stepAngle;
      const worldAngle = baseAngle + ring.rotation.y;
      // Front-facing card has cos(worldAngle) close to +1
      const focus = Math.cos(worldAngle);
      if (focus > bestDot) {
        bestDot = focus;
        bestIdx = i;
      }

      const boost = THREE.MathUtils.smoothstep(focus, 0.5, 1.0);
      const scale = 0.86 + boost * 0.28;
      grp.scale.setScalar(scale);
      grp.position.y = Math.sin(state.clock.elapsedTime * 1.1 + i * 1.4) * 0.05 + boost * 0.08;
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
              {/* Frosted Transmission Glass Slab */}
              <mesh>
                <boxGeometry args={[cardWidth, cardHeight, 0.06]} />
                <meshPhysicalMaterial
                  color="#1a1f36"
                  transmission={0.62}
                  opacity={1}
                  transparent
                  roughness={0.18}
                  metalness={0.12}
                  ior={1.45}
                  thickness={0.4}
                  clearcoat={0.9}
                  clearcoatRoughness={0.12}
                />
              </mesh>

              {/* High-DPI Editorial Project Face */}
              {textures[i] && (
                <mesh position={[0, 0, 0.036]}>
                  <planeGeometry args={[cardWidth * 0.96, cardHeight * 0.95]} />
                  <meshBasicMaterial map={textures[i]} transparent opacity={0.96} />
                </mesh>
              )}

              {/* Subtle Glowing Accent Rim Frame */}
              <lineSegments geometry={edgeGeom}>
                <lineBasicMaterial color={card.accent} transparent opacity={0.78} />
              </lineSegments>
            </group>
          );
        })}
      </group>
    </group>
  );
}
