"use client";

import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ContactShadows, MeshReflectorMaterial, RoundedBox, useTexture } from "@react-three/drei";
import type { ShowroomLayoutPreset } from "./types";
import type { ProductSlotTransform } from "./layouts";
import { createArchitecturalConcreteTextures } from "./ProceduralTextures";

interface ShowroomEnvironmentProps {
  layout: ShowroomLayoutPreset;
  slots: ProductSlotTransform[];
  isLowTier: boolean;
  isPortraitMobile?: boolean;
}

export function ShowroomEnvironment({
  layout,
  slots,
  isLowTier,
  isPortraitMobile = false,
}: ShowroomEnvironmentProps) {
  const [
    wallDiff,
    wallNor,
    wallRough,
    stoneDiff,
    stoneNor,
    stoneRough,
    oakDiff,
    oakNor,
    oakRough,
  ] = useTexture([
    "/cinematic/showroom/textures/gallery-wall-diff.webp",
    "/cinematic/showroom/textures/gallery-wall-nor.webp",
    "/cinematic/showroom/textures/gallery-wall-rough.webp",
    "/cinematic/showroom/textures/stone-plinth-diff.webp",
    "/cinematic/showroom/textures/stone-plinth-nor.webp",
    "/cinematic/showroom/textures/stone-plinth-rough.webp",
    "/cinematic/showroom/textures/oak-floor-diff.webp",
    "/cinematic/showroom/textures/oak-floor-nor.webp",
    "/cinematic/showroom/textures/oak-floor-rough.webp",
  ]);

  const garageTex = useMemo(() => createArchitecturalConcreteTextures("garage-floor"), []);

  useEffect(() => {
    const setup = (t: THREE.Texture, rx: number, ry: number, srgb = false) => {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry);
      t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      t.anisotropy = 4;
      t.needsUpdate = true;
    };
    setup(wallDiff, 4.0, 2.6, true);
    setup(wallNor, 4.0, 2.6, false);
    setup(wallRough, 4.0, 2.6, false);

    setup(stoneDiff, 1.4, 1.4, true);
    setup(stoneNor, 1.4, 1.4, false);
    setup(stoneRough, 1.4, 1.4, false);

    setup(oakDiff, 5.0, 5.0, true);
    setup(oakNor, 5.0, 5.0, false);
    setup(oakRough, 5.0, 5.0, false);

    garageTex.map.repeat.set(4, 4);
    garageTex.bumpMap.repeat.set(4, 4);

    return () => {
      garageTex.dispose();
    };
  }, [wallDiff, wallNor, wallRough, stoneDiff, stoneNor, stoneRough, oakDiff, oakNor, oakRough, garageTex]);

  return (
    <group>
      {/* 1. WALL SHELVES — Honed Venetian Plaster Flagship Gallery + Bevelled Nero Stone & Bronze Shelves */}
      {layout === "wall-shelves" && (
        <group>
          {/* Full-height architectural Venetian plaster back wall (extends deep below y=-6 so no bottom seam ever appears) */}
          <mesh position={[0, 0.2, -0.82]} receiveShadow>
            <planeGeometry args={[22, 16]} />
            <meshStandardMaterial
              map={wallDiff}
              normalMap={wallNor}
              normalScale={new THREE.Vector2(0.35, 0.35)}
              roughnessMap={wallRough}
              roughness={0.86}
              metalness={0.04}
              color="#3a3d45"
              envMapIntensity={0.45}
            />
          </mesh>

          {/* Subtle architectural vertical bay reveals (luxury boutique panelling) */}
          {[-3.65, -1.22, 1.22, 3.65].map((rx) => (
            <mesh key={rx} position={[rx, 0.2, -0.805]}>
              <boxGeometry args={[0.022, 12, 0.018]} />
              <meshStandardMaterial color="#181a1f" roughness={0.65} metalness={0.35} />
            </mesh>
          ))}

          {/* Overhead recessed architectural cove valance + warm champagne light strip (landscape/desktop) */}
          {!isPortraitMobile && (
            <group>
              <mesh position={[0, 3.45, -0.25]}>
                <boxGeometry args={[20, 0.32, 1.4]} />
                <meshStandardMaterial color="#14161b" roughness={0.78} metalness={0.12} />
              </mesh>
              <mesh position={[0, 3.28, -0.74]}>
                <boxGeometry args={[14, 0.022, 0.06]} />
                <meshStandardMaterial
                  color="#fff4e0"
                  emissive="#f5d5a3"
                  emissiveIntensity={1.65}
                  toneMapped={false}
                />
              </mesh>
            </group>
          )}

          {/* Dark honed basalt gallery floor — omitted on portrait mobile so the vertical gallery wall fills the frame cleanly */}
          {!isPortraitMobile && (
            <mesh position={[0, -2.55, 2.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[22, 16]} />
              {isLowTier ? (
                <meshStandardMaterial color="#090a0d" roughness={0.65} metalness={0.15} envMapIntensity={0.2} />
              ) : (
                <MeshReflectorMaterial
                  blur={[380, 120]}
                  resolution={512}
                  mixBlur={1}
                  mixStrength={1.2}
                  roughness={0.68}
                  depthScale={1.0}
                  minDepthThreshold={0.4}
                  maxDepthThreshold={1.4}
                  color="#0b0c10"
                  metalness={0.35}
                  mirror={0.22}
                />
              )}
            </mesh>
          )}

          {/* Sculpted bevelled honed Nero Marquina stone shelves with concealed cantilever mount & warm bronze reveal */}
          {slots.map((slot, idx) => (
            <group key={idx} position={[slot.position[0], slot.supportY, slot.position[2] - 0.14]}>
              {/* Main bevelled honed stone shelf body — receives real shadows & subtle reflections */}
              <RoundedBox
                args={[1.76, 0.072, 0.98]}
                radius={0.014}
                smoothness={4}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial
                  map={stoneDiff}
                  normalMap={stoneNor}
                  normalScale={new THREE.Vector2(0.22, 0.22)}
                  roughnessMap={stoneRough}
                  color="#262930"
                  roughness={0.30}
                  metalness={0.14}
                  envMapIntensity={0.75}
                />
              </RoundedBox>

              {/* Recessed brushed warm champagne-bronze front inlay trim */}
              <mesh position={[0, -0.008, 0.486]}>
                <boxGeometry args={[1.72, 0.014, 0.012]} />
                <meshStandardMaterial
                  color="#c9ab7e"
                  metalness={0.88}
                  roughness={0.26}
                  envMapIntensity={1.2}
                />
              </mesh>

              {/* Subtle warm architectural LED under-shelf grazing strip (hidden flush underneath) */}
              <mesh position={[0, -0.038, -0.18]}>
                <boxGeometry args={[1.38, 0.008, 0.03]} />
                <meshStandardMaterial
                  color="#ffe9c7"
                  emissive="#f3cb8f"
                  emissiveIntensity={1.35}
                  toneMapped={false}
                />
              </mesh>

              {/* Soft ambient occlusion contact shadow grounding the product on the stone shelf */}
              <ContactShadows
                position={[0, 0.038, 0.14]}
                opacity={0.62}
                scale={1.85}
                blur={1.85}
                far={1.4}
                resolution={isLowTier ? 128 : 256}
                color="#040507"
                frames={1}
              />
            </group>
          ))}
        </group>
      )}

      {/* 2. PEDESTAL GALLERY — Sculpted Honed Stone Museum Plinths with Bronze Reveal */}
      {layout === "pedestal-gallery" && (
        <group>
          <mesh position={[0, 1.0, -3.2]} receiveShadow>
            <planeGeometry args={[24, 14]} />
            <meshStandardMaterial
              map={wallDiff}
              normalMap={wallNor}
              normalScale={new THREE.Vector2(0.3, 0.3)}
              roughnessMap={wallRough}
              color="#434750"
              roughness={0.88}
            />
          </mesh>
          <mesh position={[0, -1.78, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[24, 18]} />
            <meshStandardMaterial color="#101216" roughness={0.48} metalness={0.16} />
          </mesh>
          {slots.map((slot, idx) => {
            const h = Math.max(0.3, slot.surfaceY - 0.015 + 1.78);
            return (
              <group key={idx} position={[slot.position[0], (slot.surfaceY - 0.015 - 1.78) / 2, slot.position[2]]}>
                <RoundedBox args={[1.22, h, 1.22]} radius={0.02} smoothness={4} castShadow receiveShadow>
                  <meshStandardMaterial
                    map={stoneDiff}
                    normalMap={stoneNor}
                    roughnessMap={stoneRough}
                    roughness={0.38}
                    metalness={0.1}
                    color="#2c3038"
                  />
                </RoundedBox>
                <mesh position={[0, h / 2 - 0.012, 0]}>
                  <boxGeometry args={[1.235, 0.014, 1.235]} />
                  <meshStandardMaterial color="#c9ab7e" metalness={0.88} roughness={0.26} />
                </mesh>
                <ContactShadows
                  position={[0, h / 2 + 0.005, 0]}
                  opacity={0.65}
                  scale={1.5}
                  blur={1.8}
                  far={1.4}
                  resolution={isLowTier ? 128 : 256}
                  color="#040507"
                  frames={1}
                />
              </group>
            );
          })}
        </group>
      )}

      {/* 3. CAROUSEL RING — Obsidian & Brushed Bronze Circular Exhibition Ring */}
      {layout === "carousel-ring" && (
        <group>
          <mesh position={[0, -1.12, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[12, 64]} />
            <meshStandardMaterial color="#0b0d12" roughness={0.42} metalness={0.3} />
          </mesh>
          <mesh position={[0, -0.78, 0]} receiveShadow castShadow>
            <cylinderGeometry args={[3.45, 3.65, 0.64, 64]} />
            <meshStandardMaterial
              map={stoneDiff}
              roughnessMap={stoneRough}
              color="#1b1e25"
              roughness={0.32}
              metalness={0.24}
            />
          </mesh>
          <mesh position={[0, -0.455, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[3.38, 3.45, 64]} />
            <meshStandardMaterial color="#d4b483" emissive="#c9a56e" emissiveIntensity={0.45} metalness={0.9} roughness={0.2} />
          </mesh>
          <ContactShadows
            position={[0, -0.44, 0]}
            opacity={0.55}
            scale={9}
            blur={2}
            far={2}
            resolution={isLowTier ? 128 : 256}
            frames={1}
          />
        </group>
      )}

      {/* 4. GARAGE BAY — Architectural Concrete Studio Bay with Linear LED Lightbars */}
      {layout === "garage-lot" && (
        <group>
          <mesh position={[0, -1.05, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[28, 20]} />
            <meshStandardMaterial
              map={garageTex.map}
              bumpMap={garageTex.bumpMap}
              bumpScale={0.015}
              color="#181b21"
              roughness={0.34}
              metalness={0.28}
            />
          </mesh>
          <mesh position={[0, 2.0, -4.6]} receiveShadow>
            <planeGeometry args={[28, 10]} />
            <meshStandardMaterial map={wallDiff} normalMap={wallNor} color="#282c34" roughness={0.86} />
          </mesh>
          {[-2.4, 0, 2.4].map((x) => (
            <mesh key={x} position={[x, 3.6, -0.4]}>
              <boxGeometry args={[1.6, 0.05, 0.14]} />
              <meshStandardMaterial color="#f8fafc" emissive="#e2e8f0" emissiveIntensity={1.6} toneMapped={false} />
            </mesh>
          ))}
          <ContactShadows
            position={[0, -1.03, 0]}
            opacity={0.62}
            scale={12}
            blur={2}
            far={2.2}
            resolution={isLowTier ? 128 : 256}
            frames={1}
          />
        </group>
      )}

      {/* 5. LIVING ROOM — Warm Daylight Architectural Room with Poly Haven Oak Floorboards */}
      {layout === "furniture-room" && (
        <group>
          <mesh position={[0, -1.15, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[24, 18]} />
            <meshStandardMaterial
              map={oakDiff}
              normalMap={oakNor}
              normalScale={new THREE.Vector2(0.3, 0.3)}
              roughnessMap={oakRough}
              roughness={0.64}
              metalness={0.04}
              color="#b89f82"
            />
          </mesh>
          <mesh position={[0, 2.0, -3.8]} receiveShadow>
            <planeGeometry args={[24, 10]} />
            <meshStandardMaterial map={wallDiff} normalMap={wallNor} color="#dfd6c8" roughness={0.9} />
          </mesh>
          <ContactShadows
            position={[0, -1.13, 0]}
            opacity={0.48}
            scale={11}
            blur={2.2}
            far={2.2}
            resolution={isLowTier ? 128 : 256}
            frames={1}
          />
        </group>
      )}
    </group>
  );
}
