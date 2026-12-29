"use client";

import React, { useEffect, useMemo } from "react";
import { ContactShadows, MeshReflectorMaterial } from "@react-three/drei";
import type { ShowroomLayoutPreset } from "./types";
import type { ProductSlotTransform } from "./layouts";
import { createArchitecturalConcreteTextures } from "./ProceduralTextures";

interface ShowroomEnvironmentProps {
  layout: ShowroomLayoutPreset;
  slots: ProductSlotTransform[];
  isLowTier: boolean;
}

export function ShowroomEnvironment({ layout, slots, isLowTier }: ShowroomEnvironmentProps) {
  const wallTex = useMemo(() => createArchitecturalConcreteTextures("gallery-wall"), []);
  const garageTex = useMemo(() => createArchitecturalConcreteTextures("garage-floor"), []);
  const oakTex = useMemo(() => createArchitecturalConcreteTextures("oak-floor"), []);

  useEffect(() => {
    wallTex.map.repeat.set(3.2, 1.8);
    wallTex.bumpMap.repeat.set(3.2, 1.8);
    wallTex.roughnessMap.repeat.set(3.2, 1.8);

    garageTex.map.repeat.set(4, 4);
    garageTex.bumpMap.repeat.set(4, 4);

    oakTex.map.repeat.set(4, 4);
    oakTex.bumpMap.repeat.set(4, 4);

    return () => {
      wallTex.dispose();
      garageTex.dispose();
      oakTex.dispose();
    };
  }, [wallTex, garageTex, oakTex]);

  return (
    <group>
      {/* 1. WALL SHELVES — Board-formed concrete gallery wall + floating frosted glass shelves */}
      {layout === "wall-shelves" && (
        <group>
          {/* Photoreal architectural concrete back wall */}
          <mesh position={[0, 0.8, -0.78]} receiveShadow>
            <planeGeometry args={[18, 10]} />
            <meshStandardMaterial
              map={wallTex.map}
              bumpMap={wallTex.bumpMap}
              bumpScale={0.03}
              roughnessMap={wallTex.roughnessMap}
              roughness={0.86}
              metalness={0.04}
              color="#6b7078"
            />
          </mesh>

          {/* Subtle architectural ceiling overhang with cove wash */}
          <mesh position={[0, 3.6, -0.25]}>
            <boxGeometry args={[18, 0.3, 1.6]} />
            <meshStandardMaterial color="#1f2228" roughness={0.78} />
          </mesh>

          {/* Dark polished gallery floor with a subtle reflection */}
          <mesh position={[0, -2.15, 2.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[20, 14]} />
            {isLowTier ? (
              <meshStandardMaterial color="#0d0f12" roughness={0.7} metalness={0.05} envMapIntensity={0.15} />
            ) : (
              <MeshReflectorMaterial
                blur={[400, 120]}
                resolution={1024}
                mixBlur={1}
                mixStrength={1.4}
                roughness={0.72}
                depthScale={1.1}
                minDepthThreshold={0.4}
                maxDepthThreshold={1.4}
                color="#15171b"
                metalness={0.45}
                mirror={0.28}
              />
            )}
          </mesh>

          {/* Floating frosted glass shelves with brushed titanium wall brackets */}
          {slots.map((slot, idx) => (
            <group key={idx} position={[slot.position[0], slot.supportY, slot.position[2] - 0.12]}>
              {/* Main glass slab */}
              <mesh castShadow receiveShadow>
                <boxGeometry args={[1.68, 0.055, 0.92]} />
                {isLowTier ? (
                  <meshStandardMaterial
                    color="#0c0e12"
                    roughness={0.55}
                    metalness={0.15}
                    envMapIntensity={0.25}
                  />
                ) : (
                  <meshPhysicalMaterial
                    color="#1c2128"
                    transmission={0.18}
                    thickness={0.42}
                    ior={1.52}
                    roughness={0.14}
                    metalness={0.04}
                    clearcoat={1}
                    clearcoatRoughness={0.08}
                    attenuationColor="#bae6fd"
                    attenuationDistance={1.6}
                  />
                )}
              </mesh>
              {/* Dark polished stone top */}
              <mesh position={[0, 0.0295, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[1.66, 0.9]} />
                <meshBasicMaterial color="#101318" />
              </mesh>
              {/* Crisp frosted front edge highlight */}
              <mesh position={[0, 0, 0.462]}>
                <boxGeometry args={[1.68, 0.052, 0.008]} />
                <meshStandardMaterial color="#3a414b" emissive="#64748b" emissiveIntensity={0.04} roughness={0.35} metalness={0.4} />
              </mesh>
              {/* Recessed brushed titanium wall brackets */}
              {[-0.56, 0.56].map((bx) => (
                <mesh key={bx} position={[bx, -0.045, -0.34]} castShadow>
                  <boxGeometry args={[0.09, 0.05, 0.34]} />
                  <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.22} />
                </mesh>
              ))}
            </group>
          ))}
        </group>
      )}

      {/* 2. PEDESTAL GALLERY — Monolithic museum concrete plinths */}
      {layout === "pedestal-gallery" && (
        <group>
          <mesh position={[0, 1.2, -3.2]} receiveShadow>
            <planeGeometry args={[22, 11]} />
            <meshStandardMaterial
              map={wallTex.map}
              bumpMap={wallTex.bumpMap}
              bumpScale={0.022}
              color="#787c82"
              roughness={0.9}
            />
          </mesh>
          <mesh position={[0, -1.78, 1]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[24, 18]} />
            <meshStandardMaterial color="#181a1f" roughness={0.52} metalness={0.12} />
          </mesh>
          {slots.map((slot, idx) => (
            <group key={idx} position={[slot.position[0], (slot.surfaceY - 0.015 - 1.78) / 2, slot.position[2]]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[1.18, Math.max(0.3, slot.surfaceY - 0.015 + 1.78), 1.18]} />
                <meshStandardMaterial
                  map={wallTex.map}
                  roughness={0.82}
                  metalness={0.06}
                  color="#50545c"
                />
              </mesh>
              {/* Top illuminated trim */}
              <mesh position={[0, Math.max(0.3, slot.surfaceY - 0.015 + 1.78) / 2 + 0.005, 0]}>
                <boxGeometry args={[1.2, 0.02, 1.2]} />
                <meshStandardMaterial color="#15181d" metalness={0.35} roughness={0.32} envMapIntensity={0.4} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 3. CAROUSEL RING — Obsidian & brushed titanium circular exhibition dais */}
      {layout === "carousel-ring" && (
        <group>
          <mesh position={[0, -0.56, 0]} receiveShadow>
            <cylinderGeometry args={[3.4, 3.6, 0.48, 64]} />
            <meshStandardMaterial color="#0e1116" roughness={0.42} metalness={0.3} envMapIntensity={0.45} />
          </mesh>
          {/* Glowing rim accent */}
          <mesh position={[0, -0.32, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[3.42, 0.024, 16, 72]} />
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.85} />
          </mesh>
          {/* Low brushed centre inlay (kept low so it never hides a product) */}
          <mesh position={[0, -0.315, 0]} receiveShadow>
            <cylinderGeometry args={[0.62, 0.62, 0.012, 48]} />
            <meshStandardMaterial color="#2a2f38" metalness={0.85} roughness={0.28} />
          </mesh>
          <mesh position={[0, -0.82, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[28, 28]} />
            <meshStandardMaterial color="#0b0d11" roughness={0.48} metalness={0.2} />
          </mesh>
        </group>
      )}

      {/* 4. GARAGE BAY — Architectural concrete bay + LED lightbars + epoxy floor */}
      {layout === "garage-lot" && (
        <group>
          <mesh position={[0, 1.3, -2.6]} receiveShadow>
            <planeGeometry args={[22, 10]} />
            <meshStandardMaterial
              map={wallTex.map}
              bumpMap={wallTex.bumpMap}
              bumpScale={0.025}
              color="#43474f"
              roughness={0.88}
            />
          </mesh>
          <mesh position={[0, -0.36, 1.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[26, 18]} />
            <meshStandardMaterial
              map={garageTex.map}
              roughness={0.26}
              metalness={0.25}
              color="#1e222b"
            />
          </mesh>
          {/* Overhead studio LED lightbars */}
          {[-2.4, 0, 2.4].map((x) => (
            <mesh key={x} position={[x, 2.95, 0.1]}>
              <boxGeometry args={[1.6, 0.05, 0.14]} />
              <meshStandardMaterial color="#f8fafc" emissive="#e0f2fe" emissiveIntensity={2.2} />
            </mesh>
          ))}
          {/* Bay floor pads */}
          {slots.map((slot, idx) => (
            <mesh key={idx} position={[slot.position[0], -0.345, slot.position[2]]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.72, 0.76, 40]} />
              <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.45} />
            </mesh>
          ))}
        </group>
      )}

      {/* 5. FURNITURE ROOM — Warm daylight architectural gallery with oak floorboards */}
      {layout === "furniture-room" && (
        <group>
          {/* Warm plaster wall */}
          <mesh position={[0, 1.4, -2.4]} receiveShadow>
            <planeGeometry args={[22, 10]} />
            <meshStandardMaterial color="#d6cfc4" roughness={0.92} metalness={0.02} />
          </mesh>
          {/* Baseboard */}
          <mesh position={[0, -0.24, -2.36]}>
            <boxGeometry args={[22, 0.22, 0.06]} />
            <meshStandardMaterial color="#b8afa2" roughness={0.85} />
          </mesh>
          {/* Oak floorboards */}
          <mesh position={[0, -0.35, 1.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[24, 18]} />
            <meshStandardMaterial
              map={oakTex.map}
              bumpMap={oakTex.bumpMap}
              bumpScale={0.02}
              roughness={0.58}
              metalness={0.04}
            />
          </mesh>
        </group>
      )}

      {/* Grounded contact shadows on non-low-tier devices */}
      {!isLowTier && (
        <ContactShadows
          position={[0, layout === "wall-shelves" ? -2.14 : layout === "pedestal-gallery" ? -1.77 : -0.34, 0]}
          opacity={0.45}
          scale={14}
          blur={2.2}
          far={4}
        />
      )}
    </group>
  );
}
