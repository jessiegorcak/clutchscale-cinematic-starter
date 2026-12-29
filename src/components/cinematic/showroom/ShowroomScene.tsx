"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Lightformer, OrbitControls, PerformanceMonitor } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import gsap from "gsap";
import type { ShowroomLayoutPreset, ShowroomProduct, ShowroomVariant } from "./types";
import {
  computeOverlaySide,
  getOverviewCamera,
  getProductSlotTransform,
  type ProductSlotTransform,
} from "./layouts";
import { ShowroomEnvironment } from "./ShowroomEnvironments";
import { ShowroomProductModel } from "./ProceduralModels";

export interface ShowroomSceneProps {
  products: ShowroomProduct[];
  layout: ShowroomLayoutPreset;
  currency: string;
  hoveredId: string | null;
  selectedId: string | null;
  selectedVariants: Record<string, string>;
  isMobile: boolean;
  reducedMotion: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string, overlaySide: "left" | "right") => void;
  onInspectOrbitReady?: (ready: boolean) => void;
}

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

interface ProductStageItemProps {
  product: ShowroomProduct;
  variant: ShowroomVariant;
  slot: ProductSlotTransform;
  currency: string;
  isHovered: boolean;
  isSelected: boolean;
  hasSelection: boolean;
  isLowTier: boolean;
  reducedMotion: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string, screenXRatio: number | null) => void;
}

function ProductStageItem({
  product,
  variant,
  slot,
  currency,
  isHovered,
  isSelected,
  hasSelection,
  isLowTier,
  reducedMotion,
  onHover,
  onSelect,
}: ProductStageItemProps) {
  const groupRef = useRef<THREE.Group>(null);
  const spotRef = useRef<THREE.SpotLight>(null);
  const targetObj = useMemo(() => new THREE.Object3D(), []);
  const { camera } = useThree();

  useEffect(() => {
    targetObj.position.set(slot.position[0], slot.position[1], slot.position[2]);
  }, [targetObj, slot.position]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);

    // Smooth spotlight intensity: bright dramatic gallery beam on hover or inspect
    if (spotRef.current) {
      const desiredIntensity = isSelected ? 42 : isHovered ? 38 : hasSelection ? 2 : 7;
      spotRef.current.intensity = THREE.MathUtils.lerp(spotRef.current.intensity, desiredIntensity, dt * 6);
    }

    // Smooth product lift & subtle turntable on hover
    if (groupRef.current) {
      const targetY = slot.position[1] + (isHovered && !isSelected && !reducedMotion ? 0.09 : 0);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, dt * 7);

      if (isHovered && !isSelected && !reducedMotion) {
        groupRef.current.rotation.y += dt * 0.45;
      } else if (!isSelected) {
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, slot.rotation[1], dt * 5);
      }

      const targetScale = isSelected ? 1.08 : isHovered ? 1.04 : hasSelection ? 0.94 : 1.0;
      const cur = groupRef.current.scale.x;
      const next = THREE.MathUtils.lerp(cur, targetScale, dt * 6);
      groupRef.current.scale.setScalar(next);
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    // Compute projected screen X [0..1] to place the HTML product panel on the open side
    const worldPos = new THREE.Vector3(...slot.position);
    worldPos.project(camera);
    const screenXRatio = (worldPos.x + 1) / 2;
    onSelect(product.id, screenXRatio);
  };

  const price = product.price + (variant.priceDelta ?? 0);

  return (
    <group>
      <primitive object={targetObj} />
      <spotLight
        ref={spotRef}
        position={slot.spotlightPos}
        target={targetObj}
        angle={0.44}
        penumbra={0.78}
        distance={9}
        decay={1.8}
        intensity={7}
        color={isHovered || isSelected ? "#fff8ee" : "#dbeafe"}
        castShadow={!isLowTier}
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />

      <group
        ref={groupRef}
        position={slot.position}
        rotation={slot.rotation}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!hasSelection) {
            document.body.style.cursor = "pointer";
            onHover(product.id);
          }
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "auto";
          if (!hasSelection) {
            onHover(null);
          }
        }}
        onClick={handleClick}
      >
        <ShowroomProductModel product={product} variant={variant} isLowTier={isLowTier} />

        {/* Architectural wall label that fades in on hover when browsing */}
        {!hasSelection && (
          <Html
            position={slot.labelOffset}
            center
            distanceFactor={6.2}
            style={{
              pointerEvents: "none",
              transition: "opacity 240ms ease, transform 240ms ease",
              opacity: isHovered ? 1 : 0,
              transform: isHovered ? "translateY(0px)" : "translateY(8px)",
            }}
          >
            <div className="whitespace-nowrap rounded-lg border border-white/15 bg-zinc-950/80 px-3.5 py-2 text-center backdrop-blur-md shadow-2xl">
              <div className="text-[9px] font-medium uppercase tracking-[0.22em] text-zinc-400">
                {product.category}
              </div>
              <div className="mt-0.5 text-sm font-semibold tracking-tight text-white">
                {product.name}
              </div>
              <div className="mt-0.5 text-xs font-mono text-amber-300">
                {formatPrice(price, currency)} · Click to inspect
              </div>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}

interface CameraRigProps {
  layout: ShowroomLayoutPreset;
  selectedSlot: ProductSlotTransform | null;
  isMobile: boolean;
  reducedMotion: boolean;
  onOrbitReady?: (ready: boolean) => void;
}

function CameraChoreographyRig({
  layout,
  selectedSlot,
  isMobile,
  reducedMotion,
  onOrbitReady,
}: CameraRigProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const lookAtRef = useRef(new THREE.Vector3(0, 0.15, 0));
  const isAnimatingRef = useRef(false);
  const [orbitEnabled, setOrbitEnabled] = useState(false);

  const overview = useMemo(() => getOverviewCamera(layout, isMobile), [layout, isMobile]);

  useEffect(() => {
    const duration = reducedMotion ? 0.01 : 0.95;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(lookAtRef.current);

    if (selectedSlot) {
      isAnimatingRef.current = true;
      setOrbitEnabled(false);
      onOrbitReady?.(false);

      const [cx, cy, cz] = selectedSlot.inspectCameraPos;
      const [tx, ty, tz] = selectedSlot.inspectTarget;

      gsap.to(camera.position, {
        x: cx,
        y: cy,
        z: isMobile ? cz + 0.75 : cz,
        duration,
        ease: "power3.inOut",
      });
      gsap.to(lookAtRef.current, {
        x: tx,
        y: ty,
        z: tz,
        duration,
        ease: "power3.inOut",
        onComplete: () => {
          isAnimatingRef.current = false;
          if (controlsRef.current) {
            controlsRef.current.target.copy(lookAtRef.current);
            controlsRef.current.update();
          }
          setOrbitEnabled(true);
          onOrbitReady?.(true);
        },
      });
    } else {
      isAnimatingRef.current = true;
      setOrbitEnabled(false);
      onOrbitReady?.(false);

      const [ox, oy, oz] = overview.position;
      const [tx, ty, tz] = overview.target;

      gsap.to(camera.position, {
        x: ox,
        y: oy,
        z: oz,
        duration,
        ease: "power3.inOut",
      });
      gsap.to(lookAtRef.current, {
        x: tx,
        y: ty,
        z: tz,
        duration,
        ease: "power3.inOut",
        onComplete: () => {
          isAnimatingRef.current = false;
        },
      });
    }
  }, [selectedSlot, overview, camera, isMobile, reducedMotion, onOrbitReady]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (!selectedSlot && !isAnimatingRef.current && !reducedMotion) {
      // Subtle mouse camera parallax while browsing the wide showroom
      const targetX = overview.position[0] + state.pointer.x * (isMobile ? 0.12 : 0.42);
      const targetY = overview.position[1] + state.pointer.y * (isMobile ? 0.08 : 0.22);
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, dt * 3.2);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, dt * 3.2);
      camera.lookAt(lookAtRef.current);
    } else if (isAnimatingRef.current) {
      camera.lookAt(lookAtRef.current);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={orbitEnabled}
      enablePan={false}
      enableDamping
      dampingFactor={0.07}
      minDistance={1.35}
      maxDistance={4.4}
      minPolarAngle={Math.PI * 0.22}
      maxPolarAngle={Math.PI * 0.68}
    />
  );
}

export function ShowroomScene(props: ShowroomSceneProps) {
  const {
    products,
    layout,
    currency,
    hoveredId,
    selectedId,
    selectedVariants,
    isMobile,
    reducedMotion,
    onHover,
    onSelect,
    onInspectOrbitReady,
  } = props;

  const [dpr, setDpr] = useState<[number, number]>(isMobile ? [1, 1.35] : [1, 1.8]);
  const [degraded, setDegraded] = useState(false);

  const isLowTier = isMobile || degraded;
  const overview = useMemo(() => getOverviewCamera(layout, isMobile), [layout, isMobile]);
  const slots = useMemo(
    () => products.map((_, i) => getProductSlotTransform(layout, i, products.length)),
    [products, layout]
  );

  const selectedIndex = selectedId ? products.findIndex((p) => p.id === selectedId) : -1;
  const selectedSlot = selectedIndex >= 0 ? slots[selectedIndex] : null;

  const bgHex = layout === "furniture-room" ? "#c8bfb2" : "#111318";

  return (
    <Canvas
      shadows={!isLowTier}
      dpr={dpr}
      camera={{ position: overview.position, fov: overview.fov, near: 0.1, far: 60 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
      onPointerMissed={() => {
        if (!selectedId) onHover(null);
      }}
      className="h-full w-full touch-none"
    >
      <color attach="background" args={[bgHex]} />
      <fog attach="fog" args={[bgHex, 9, 22]} />

      <PerformanceMonitor
        onDecline={() => {
          setDpr([1, 1]);
          setDegraded(true);
        }}
        onIncline={() => {
          if (!isMobile) {
            setDpr([1, 1.8]);
            setDegraded(false);
          }
        }}
      />

      {/* Base architectural fill lighting */}
      <ambientLight intensity={layout === "furniture-room" ? 0.55 : 0.34} />
      <directionalLight
        position={[3.5, 5.5, 4.5]}
        intensity={layout === "furniture-room" ? 1.15 : 0.72}
        color={layout === "furniture-room" ? "#fff7ed" : "#e2e8f0"}
      />

      {/* Procedural studio softbox IBL (zero network HDRI fetch) */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={2.4}
          position={[0, 5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[10, 3, 1]}
          color="#f8fafc"
        />
        <Lightformer
          form="rect"
          intensity={1.5}
          position={[-5, 2, 3]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[4, 5, 1]}
          color="#e0f2fe"
        />
        <Lightformer
          form="rect"
          intensity={1.4}
          position={[5, 2, 3]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[4, 5, 1]}
          color="#fef3c7"
        />
      </Environment>

      <ShowroomEnvironment layout={layout} slots={slots} isLowTier={isLowTier} />

      {products.map((product, idx) => {
        const variantId = selectedVariants[product.id] || product.variants[0]?.id;
        const variant = product.variants.find((v) => v.id === variantId) || product.variants[0];
        const slot = slots[idx];
        return (
          <ProductStageItem
            key={product.id}
            product={product}
            variant={variant}
            slot={slot}
            currency={currency}
            isHovered={hoveredId === product.id}
            isSelected={selectedId === product.id}
            hasSelection={Boolean(selectedId)}
            isLowTier={isLowTier}
            reducedMotion={reducedMotion}
            onHover={onHover}
            onSelect={(id, screenXRatio) => {
              const side = computeOverlaySide(screenXRatio, slot.fallbackPanelSide);
              onSelect(id, side);
            }}
          />
        );
      })}

      <CameraChoreographyRig
        layout={layout}
        selectedSlot={selectedSlot}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        onOrbitReady={onInspectOrbitReady}
      />
    </Canvas>
  );
}
