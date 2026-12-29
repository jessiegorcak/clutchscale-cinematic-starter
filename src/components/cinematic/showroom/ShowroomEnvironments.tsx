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
    setup(wallDiff, 2.2, 1.5, true);
    setup(wallNor, 2.2, 1.5, false);
    setup(wallRough, 2.2, 1.5, false);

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
          {/* Full-height smooth luxury Venetian lime-plaster gallery wall (subtle trowel satin sheen, NOT rough concrete) */}
          <mesh position={[0, 0.2, -0.82]} receiveShadow>
            <planeGeometry args={[24, 16]} />
            <meshStandardMaterial
              map={wallDiff}
              normalMap={wallNor}
              normalScale={new THREE.Vector2(0.055, 0.055)}
              roughnessMap={wallRough}
              roughness={0.76}
              metalness={0.03}
              color="#302e2c"
              envMapIntensity={0.55}
            />
          </mesh>

          {/* Architectural brushed champagne-bronze vertical bay inlays framing the 3 product alcoves */}
          {[-3.04, -1.01, 1.01, 3.04].map((rx) => (
            <mesh key={rx} position={[rx, 0.2, -0.808]}>
              <boxGeometry args={[0.014, 12, 0.012]} />
              <meshStandardMaterial color="#6e5c45" roughness={0.36} metalness={0.78} envMapIntensity={1.1} />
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

          {/* Sculpted bevelled honed limestone/travertine stone shelves with brushed bronze reveal & real warm under-shelf wash */}
          {slots.map((slot, idx) => (
            <group key={idx} position={[slot.position[0], slot.supportY, slot.position[2] - 0.14]}>
              {/* Main bevelled honed stone shelf body — visibly sculpted stone with warm chamfered bevel */}
              <RoundedBox
                args={[1.54, 0.096, 0.94]}
                radius={0.022}
                smoothness={5}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial
                  map={stoneDiff}
                  normalMap={stoneNor}
                  normalScale={new THREE.Vector2(0.14, 0.14)}
                  roughnessMap={stoneRough}
                  color="#54514b"
                  roughness={0.36}
                  metalness={0.08}
                  envMapIntensity={0.95}
                />
              </RoundedBox>

              {/* Brushed warm champagne-bronze architectural front reveal */}
              <mesh position={[0, -0.012, 0.466]}>
                <boxGeometry args={[1.50, 0.018, 0.014]} />
                <meshStandardMaterial
                  color="#d9ba8a"
                  metalness={0.88}
                  roughness={0.24}
                  envMapIntensity={1.3}
                />
              </mesh>

              {/* Visible warm architectural LED under-shelf linear diffuser */}
              <mesh position={[0, -0.050, 0.12]}>
                <boxGeometry args={[1.32, 0.012, 0.045]} />
                <meshStandardMaterial
                  color="#fff0d4"
                  emissive="#f6c982"
                  emissiveIntensity={1.85}
                  toneMapped={false}
                />
              </mesh>

              {/* Real warm under-shelf wall-wash point light grazing the smooth plaster wall beneath each shelf */}
              <pointLight
                position={[0, -0.18, -0.22]}
                color="#ffcf8c"
                intensity={2.4}
                distance={2.6}
                decay={2}
              />

              {/* Soft grounded contact shadow directly under the product on the stone shelf */}
              <ContactShadows
                position={[0, 0.050, 0.14]}
                opacity={0.78}
                scale={1.65}
                blur={1.7}
                far={1.3}
                resolution={isLowTier ? 128 : 256}
                color="#050404"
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
