"use client";

import React, { Suspense, useEffect, useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import type { MaterialFinish, ProceduralModelKind, ShowroomProduct, ShowroomVariant } from "./types";

function materialPropsForFinish(colorHex: string, finish: MaterialFinish = "matte") {
  switch (finish) {
    case "metallic":
      return { color: colorHex, metalness: 0.88, roughness: 0.22, clearcoat: 0.35 };
    case "gloss":
      return { color: colorHex, metalness: 0.12, roughness: 0.12, clearcoat: 0.9, clearcoatRoughness: 0.08 };
    case "suede":
      return { color: colorHex, metalness: 0.02, roughness: 0.92, clearcoat: 0.0 };
    case "glass":
      return { color: colorHex, metalness: 0.05, roughness: 0.08, clearcoat: 1.0, transparent: true, opacity: 0.72 };
    case "matte":
    default:
      return { color: colorHex, metalness: 0.08, roughness: 0.62, clearcoat: 0.12 };
  }
}

/**
 * High-craft procedural architectural performance sneaker (AERO-01 style).
 * Responds live to variant colorHex, accentHex, and finish.
 */
function SneakerModel({ variant }: { variant: ShowroomVariant }) {
  const primary = materialPropsForFinish(variant.colorHex, variant.finish ?? "matte");
  const accent = variant.accentHex || "#e2e8f0";

  // Contoured midsole silhouette via ExtrudeGeometry
  const { soleGeo, upperGeo } = useMemo(() => {
    const soleShape = new THREE.Shape();
    soleShape.moveTo(-0.56, -0.14);
    soleShape.quadraticCurveTo(-0.58, 0.06, -0.36, 0.08);
    soleShape.lineTo(0.18, 0.05);
    soleShape.quadraticCurveTo(0.56, 0.02, 0.6, -0.1);
    soleShape.quadraticCurveTo(0.52, -0.2, 0.14, -0.19);
    soleShape.lineTo(-0.42, -0.2);
    soleShape.quadraticCurveTo(-0.56, -0.2, -0.56, -0.14);

    const sole = new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.045,
      bevelSize: 0.035,
      bevelSegments: 4,
      curveSegments: 20,
    });
    sole.center();

    const upperShape = new THREE.Shape();
    upperShape.moveTo(-0.46, -0.02);
    upperShape.lineTo(-0.42, 0.34);
    upperShape.quadraticCurveTo(-0.24, 0.38, -0.14, 0.24);
    upperShape.quadraticCurveTo(0.06, 0.28, 0.26, 0.16);
    upperShape.quadraticCurveTo(0.5, 0.1, 0.52, -0.02);
    upperShape.closePath();

    const upper = new THREE.ExtrudeGeometry(upperShape, {
      depth: 0.27,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.038,
      bevelSegments: 5,
      curveSegments: 20,
    });
    upper.center();

    return { soleGeo: sole, upperGeo: upper };
  }, []);

  useEffect(() => {
    return () => {
      soleGeo.dispose();
      upperGeo.dispose();
    };
  }, [soleGeo, upperGeo]);

  return (
    <group position={[0, 0.26, 0]} rotation={[0, -0.35, 0.04]}>
      {/* Sculpted dual-density midsole */}
      <mesh geometry={soleGeo} position={[0, -0.1, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial color="#f1f5f9" roughness={0.42} metalness={0.05} clearcoat={0.2} />
      </mesh>

      {/* Carbon midfoot shank & outsole tread */}
      <mesh position={[0.02, -0.23, 0]} castShadow>
        <boxGeometry args={[1.1, 0.045, 0.36]} />
        <meshStandardMaterial color="#18181b" roughness={0.8} metalness={0.15} />
      </mesh>
      <mesh position={[-0.08, -0.14, 0]} castShadow>
        <boxGeometry args={[0.38, 0.06, 0.42]} />
        <meshPhysicalMaterial color={accent} metalness={0.65} roughness={0.25} clearcoat={0.5} />
      </mesh>

      {/* Contoured knit upper */}
      <mesh geometry={upperGeo} position={[-0.02, 0.13, 0]} castShadow receiveShadow>
        <meshPhysicalMaterial {...primary} />
      </mesh>

      {/* Sculpted TPU heel stabilizer cage */}
      <mesh position={[-0.44, 0.12, 0]} rotation={[0, 0, -0.12]} castShadow>
        <boxGeometry args={[0.22, 0.28, 0.36]} />
        <meshPhysicalMaterial color={accent} metalness={0.55} roughness={0.28} clearcoat={0.6} />
      </mesh>

      {/* Sculpted ankle collar */}
      <mesh position={[-0.28, 0.31, 0]} rotation={[0, 0, -0.18]} castShadow>
        <torusGeometry args={[0.14, 0.042, 16, 28]} />
        <meshPhysicalMaterial {...primary} />
      </mesh>

      {/* Lace bars across vamp */}
      {[0, 1, 2, 3].map((i) => (
        <mesh
          key={i}
          position={[-0.02 + i * 0.085, 0.24 - i * 0.036, 0]}
          rotation={[0, 0, -0.35]}
          castShadow
        >
          <boxGeometry args={[0.032, 0.018, 0.25]} />
          <meshStandardMaterial color={accent} roughness={0.4} metalness={0.3} />
        </mesh>
      ))}

      {/* Pull tab */}
      <mesh position={[-0.46, 0.34, 0]} rotation={[0, 0, 0.45]} castShadow>
        <boxGeometry args={[0.06, 0.14, 0.05]} />
        <meshStandardMaterial color={accent} roughness={0.35} metalness={0.45} />
      </mesh>
    </group>
  );
}

/**
 * Precision-machined architectural chronograph timepiece on a display stand.
 */
function ChronographModel({ variant }: { variant: ShowroomVariant }) {
  const primary = materialPropsForFinish(variant.colorHex, variant.finish ?? "metallic");
  const accent = variant.accentHex || "#f59e0b";

  return (
    <group position={[0, 0.36, 0]} rotation={[0.18, -0.22, 0]}>
      {/* Minimalist display stand */}
      <mesh position={[0, -0.33, -0.06]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.28, 0.04, 40]} />
        <meshStandardMaterial color="#18181b" metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.17, -0.1]} rotation={[0.22, 0, 0]} castShadow>
        <boxGeometry args={[0.1, 0.34, 0.05]} />
        <meshStandardMaterial color="#27272a" metalness={0.7} roughness={0.28} />
      </mesh>

      {/* Watch case */}
      <group position={[0, 0.04, 0.04]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.31, 0.32, 0.12, 48]} />
          <meshPhysicalMaterial {...primary} />
        </mesh>

        {/* Fluted outer bezel */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.055]} castShadow>
          <torusGeometry args={[0.295, 0.028, 20, 48]} />
          <meshPhysicalMaterial {...primary} metalness={0.92} roughness={0.16} />
        </mesh>

        {/* Recessed matte obsidian dial */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.058]}>
          <cylinderGeometry args={[0.265, 0.265, 0.015, 48]} />
          <meshStandardMaterial color="#0b0d12" roughness={0.55} metalness={0.25} />
        </mesh>

        {/* 12 hour indices */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const r = 0.215;
          return (
            <mesh
              key={i}
              position={[Math.sin(angle) * r, Math.cos(angle) * r, 0.072]}
              rotation={[0, 0, -angle]}
            >
              <boxGeometry args={[i % 3 === 0 ? 0.018 : 0.01, i % 3 === 0 ? 0.055 : 0.036, 0.008]} />
              <meshStandardMaterial color="#f8fafc" metalness={0.85} roughness={0.18} />
            </mesh>
          );
        })}

        {/* Hands */}
        <mesh position={[0.04, 0.05, 0.082]} rotation={[0, 0, -0.7]}>
          <boxGeometry args={[0.016, 0.14, 0.008]} />
          <meshStandardMaterial color="#f8fafc" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[-0.06, 0.06, 0.086]} rotation={[0, 0, 0.85]}>
          <boxGeometry args={[0.012, 0.19, 0.008]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.15} />
        </mesh>
        <mesh position={[0, -0.04, 0.092]} rotation={[0, 0, 0.25]}>
          <boxGeometry args={[0.006, 0.22, 0.006]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.35} />
        </mesh>

        {/* Domed sapphire crystal */}
        <mesh position={[0, 0, 0.074]}>
          <sphereGeometry args={[0.275, 36, 18, 0, Math.PI * 2, 0, Math.PI * 0.28]} />
          <meshPhysicalMaterial
            color="#ffffff"
            transparent
            opacity={0.24}
            roughness={0.04}
            metalness={0.1}
            clearcoat={1}
            ior={1.77}
          />
        </mesh>

        {/* Knurled crown & chrono pushers */}
        <mesh position={[0.33, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.036, 0.036, 0.06, 20]} />
          <meshPhysicalMaterial color={accent} metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0.29, 0.15, 0]} rotation={[0, 0, Math.PI / 3]} castShadow>
          <cylinderGeometry args={[0.024, 0.024, 0.055, 16]} />
          <meshPhysicalMaterial {...primary} />
        </mesh>
        <mesh position={[0.29, -0.15, 0]} rotation={[0, 0, -Math.PI / 3]} castShadow>
          <cylinderGeometry args={[0.024, 0.024, 0.055, 16]} />
          <meshPhysicalMaterial {...primary} />
        </mesh>

        {/* Integrated bracelet lugs */}
        <mesh position={[0, 0.34, -0.02]} rotation={[0.28, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.14, 0.05]} />
          <meshPhysicalMaterial {...primary} />
        </mesh>
        <mesh position={[0, -0.34, -0.02]} rotation={[-0.28, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.14, 0.05]} />
          <meshPhysicalMaterial {...primary} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Cantilevered studio acoustic headphones on a brushed aluminum stand.
 */
function AcousticHeadphoneModel({ variant }: { variant: ShowroomVariant }) {
  const primary = materialPropsForFinish(variant.colorHex, variant.finish ?? "metallic");
  const accent = variant.accentHex || "#38bdf8";

  return (
    <group position={[0, 0.38, 0]} rotation={[0, 0.25, 0]}>
      {/* Display stand */}
      <mesh position={[0, -0.36, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.26, 0.03, 36]} />
        <meshStandardMaterial color="#1f2329" metalness={0.7} roughness={0.28} />
      </mesh>
      <mesh position={[0, -0.02, -0.06]} castShadow>
        <cylinderGeometry args={[0.02, 0.024, 0.68, 16]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.2} />
      </mesh>

      {/* Spring-steel headband arch */}
      <mesh position={[0, 0.1, 0]} castShadow>
        <torusGeometry args={[0.28, 0.034, 18, 40, Math.PI]} />
        <meshPhysicalMaterial {...primary} />
      </mesh>

      {/* Anodized yokes */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.28, -0.04, 0]}>
          <mesh position={[0, 0.08, 0]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.16, 14]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.18} />
          </mesh>
          {/* Outer machined earcup */}
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
            <cylinderGeometry args={[0.145, 0.13, 0.09, 36]} />
            <meshPhysicalMaterial {...primary} />
          </mesh>
          {/* Acoustic ring accent */}
          <mesh position={[side * 0.048, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.1, 0.01, 12, 32]} />
            <meshStandardMaterial color={accent} metalness={0.8} roughness={0.2} emissive={accent} emissiveIntensity={0.25} />
          </mesh>
          {/* Plush lambskin ear cushion */}
          <mesh position={[-side * 0.055, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
            <torusGeometry args={[0.11, 0.04, 16, 32]} />
            <meshStandardMaterial color="#18181b" roughness={0.85} metalness={0.05} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Sculptural cantilevered lounge chair (furniture-room preset showcase).
 */
function SculpturalChairModel({ variant }: { variant: ShowroomVariant }) {
  const primary = materialPropsForFinish(variant.colorHex, variant.finish ?? "suede");
  const accent = variant.accentHex || "#d4d4d8";
  return (
    <group position={[0, 0.24, 0]} rotation={[0, -0.35, 0]}>
      {/* Tubular steel cantilever frame */}
      {[-0.26, 0.26].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.03, 0.03, 0.56]} />
            <meshStandardMaterial color={accent} metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, 0.0, 0.26]} castShadow>
            <boxGeometry args={[0.03, 0.44, 0.03]} />
            <meshStandardMaterial color={accent} metalness={0.9} roughness={0.18} />
          </mesh>
        </group>
      ))}
      {/* Seat cushion */}
      <mesh position={[0, 0.02, 0]} rotation={[-0.08, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.58, 0.1, 0.54]} />
        <meshPhysicalMaterial {...primary} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.3, -0.22]} rotation={[-0.22, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.58, 0.48, 0.09]} />
        <meshPhysicalMaterial {...primary} />
      </mesh>
    </group>
  );
}

/**
 * Sculptural speedform aero coupe (garage-lot preset showcase).
 */
function AeroCoupeModel({ variant }: { variant: ShowroomVariant }) {
  const primary = materialPropsForFinish(variant.colorHex, variant.finish ?? "gloss");
  const accent = variant.accentHex || "#38bdf8";
  return (
    <group position={[0, 0.18, 0]} rotation={[0, -0.35, 0]}>
      {/* Main aero body */}
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.18, 0.18, 0.5]} />
        <meshPhysicalMaterial {...primary} />
      </mesh>
      {/* Glass canopy */}
      <mesh position={[-0.04, 0.14, 0]} castShadow>
        <boxGeometry args={[0.62, 0.14, 0.4]} />
        <meshPhysicalMaterial color="#0f172a" roughness={0.08} metalness={0.2} clearcoat={1} />
      </mesh>
      {/* LED lightbar */}
      <mesh position={[0.59, 0.03, 0]}>
        <boxGeometry args={[0.02, 0.025, 0.44]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.6} />
      </mesh>
      {/* 4 Wheels */}
      {[
        [-0.36, -0.07, 0.25],
        [-0.36, -0.07, -0.25],
        [0.36, -0.07, 0.25],
        [0.36, -0.07, -0.25],
      ].map(([x, y, z], idx) => (
        <mesh key={idx} position={[x, y, z]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.11, 0.11, 0.08, 24]} />
          <meshStandardMaterial color="#111318" roughness={0.75} metalness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Loads a Draco/Meshopt-compressed GLB via drei's useGLTF, normalizes its scale to fit
 * the showroom slot, and applies live variant tint/finish overrides when selected.
 */
function GlbModelInner({
  url,
  variant,
}: {
  url: string;
  variant: ShowroomVariant;
}) {
  // drei's useGLTF automatically enables Draco & Meshopt decoders when given true
  const gltf = useGLTF(url, true, true);

  const cloned = useMemo(() => {
    const scene = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetSize = 0.95;
    const scale = targetSize / maxDim;
    scene.scale.setScalar(scale);
    scene.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
    return scene;
  }, [gltf.scene]);

  useEffect(() => {
    const props = materialPropsForFinish(variant.colorHex, variant.finish ?? "matte");
    cloned.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const mat = mesh.material;
        if (mat && "color" in mat && mat instanceof THREE.MeshStandardMaterial) {
          // Only re-tint meshes tagged as primary/body or when no texture map exists
          if (!mat.map || /primary|body|upper|shell|paint/i.test(mesh.name)) {
            mat.color.set(props.color);
            mat.roughness = props.roughness;
            mat.metalness = props.metalness;
            mat.needsUpdate = true;
          }
        }
      }
    });
  }, [cloned, variant.colorHex, variant.finish]);

  return <primitive object={cloned} />;
}

function ProceduralFallback({ kind, variant }: { kind: ProceduralModelKind; variant: ShowroomVariant }) {
  switch (kind) {
    case "chronograph":
      return <ChronographModel variant={variant} />;
    case "acoustic-headphone":
      return <AcousticHeadphoneModel variant={variant} />;
    case "sculptural-chair":
      return <SculpturalChairModel variant={variant} />;
    case "aero-coupe":
      return <AeroCoupeModel variant={variant} />;
    case "sneaker":
    default:
      return <SneakerModel variant={variant} />;
  }
}

export function ShowroomProductModel({
  product,
  variant,
  isLowTier,
}: {
  product: ShowroomProduct;
  variant: ShowroomVariant;
  isLowTier?: boolean;
}) {
  const glbUrl = isLowTier
    ? product.lodUrls?.low || product.lodUrls?.medium || product.glbUrl
    : product.lodUrls?.high || product.glbUrl;

  const scale = product.scale ?? 1;
  const rot = product.rotationOffset ?? [0, 0, 0];

  return (
    <group scale={scale} rotation={rot}>
      {glbUrl ? (
        <Suspense fallback={<ProceduralFallback kind={product.proceduralModel ?? "sneaker"} variant={variant} />}>
          <GlbModelInner url={glbUrl} variant={variant} />
        </Suspense>
      ) : (
        <ProceduralFallback kind={product.proceduralModel ?? "sneaker"} variant={variant} />
      )}
    </group>
  );
}
