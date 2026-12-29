"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Html, OrbitControls, PerformanceMonitor } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import gsap from "gsap";
import type { ShowroomLayoutPreset, ShowroomProduct, ShowroomVariant } from "./types";
import {
  computeOverlaySide,
  getInspectCamera,
  getOverviewCamera,
  getProductSlotTransform,
  stackSlotsForPortrait,
  type ProductSlotTransform,
} from "./layouts";
import { ShowroomEnvironment } from "./ShowroomEnvironments";
import { GlbProductModel, preloadShowroomModels } from "./GlbProductModel";

export const SHOWROOM_HDRI = {
  dark: "/cinematic/showroom/hdri/studio-dark.hdr",
  warm: "/cinematic/showroom/hdri/studio-warm.hdr",
};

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
  overlaySide?: "left" | "right";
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
  // GLB products are normalized with their base at local y=0, so stand them on the support surface.
  const baseY = (product.glbUrl ? slot.surfaceY : slot.position[1]) + (product.id === 'chrono-04' ? -0.065 : 0);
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
      const desiredIntensity = isSelected ? 4.4 : isHovered ? 6.8 : hasSelection ? 1.8 : 5.2;
      spotRef.current.intensity = THREE.MathUtils.lerp(spotRef.current.intensity, desiredIntensity, dt * 6);
    }

    // Smooth product lift & subtle turntable on hover
    if (groupRef.current) {
      const targetY = baseY + (isHovered && !isSelected && !reducedMotion ? 0.09 : 0);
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
      {/* Tight contact shadow grounding the product on its shelf / plinth */}
      <ContactShadows
        position={[slot.position[0], (product.glbUrl ? slot.surfaceY : slot.supportY) + 0.004, slot.position[2]]}
        opacity={hasSelection && !isSelected ? 0.4 : 0.9}
        scale={Math.max(1.4, (product.modelSize ?? 1) * 1.9)}
        blur={1.35}
        far={Math.max(0.6, (product.modelSize ?? 1) * 0.9)}
        resolution={isLowTier ? 256 : 512}
        color="#000000"
        frames={Infinity}
      />
      <spotLight
        ref={spotRef}
        position={slot.spotlightPos}
        target={targetObj}
        angle={0.40}
        penumbra={0.82}
        distance={9}
        decay={1.7}
        intensity={5.2}
        color={isHovered || isSelected ? "#fff6e8" : "#ffeed9"}
        castShadow={!isLowTier}
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
      />

      <group
        ref={groupRef}
        position={[slot.position[0], baseY, slot.position[2]]}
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
        <GlbProductModel product={product} variant={variant} isLowTier={isLowTier} />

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
  selectedProduct: ShowroomProduct | null;
  overlaySide: "left" | "right";
  isMobile: boolean;
  reducedMotion: boolean;
  onOrbitReady?: (ready: boolean) => void;
}

function CameraChoreographyRig({
  layout,
  selectedSlot,
  selectedProduct,
  overlaySide,
  isMobile,
  reducedMotion,
  onOrbitReady,
}: CameraRigProps) {
  const { camera, size } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const lookAtRef = useRef(new THREE.Vector3(0, 0.12, 0));
  const isAnimatingRef = useRef(false);
  const onOrbitReadyRef = useRef(onOrbitReady);
  onOrbitReadyRef.current = onOrbitReady;
  const [orbitEnabled, setOrbitEnabled] = useState(false);

  const viewportAspect = size.width / Math.max(1, size.height);
  const overview = useMemo(
    () => getOverviewCamera(layout, isMobile, viewportAspect),
    [layout, isMobile, viewportAspect]
  );

  const selectedIdKey = selectedProduct?.id ?? null;
  const slotPosKey = selectedSlot ? selectedSlot.position.join(",") : "";

  useEffect(() => {
    const duration = reducedMotion ? 0.01 : 0.85;
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(lookAtRef.current);

    if (selectedSlot && selectedProduct) {
      isAnimatingRef.current = true;
      setOrbitEnabled(false);
      onOrbitReadyRef.current?.(false);

      const persp = camera as THREE.PerspectiveCamera;
      const shot = getInspectCamera(selectedSlot, selectedProduct.modelSize ?? 1, {
        isMobile,
        aspect: size.width / Math.max(1, size.height),
        fovDeg: persp.fov,
        panelSide: overlaySide,
      });
      const [cx, cy, cz] = selectedProduct.glbUrl ? shot.position : selectedSlot.inspectCameraPos;
      const [tx, ty, tz] = selectedProduct.glbUrl ? shot.target : selectedSlot.inspectTarget;

      const finalizeInspect = () => {
        gsap.killTweensOf(camera.position);
        gsap.killTweensOf(lookAtRef.current);
        camera.position.set(cx, cy, cz);
        lookAtRef.current.set(tx, ty, tz);
        camera.lookAt(tx, ty, tz);
        if (controlsRef.current) {
          controlsRef.current.target.set(tx, ty, tz);
          controlsRef.current.update();
        }
        isAnimatingRef.current = false;
        setOrbitEnabled(true);
        onOrbitReadyRef.current?.(true);
      };

      const readyTimer = window.setTimeout(finalizeInspect, (duration + 0.45) * 1000);

      gsap.to(camera.position, {
        x: cx,
        y: cy,
        z: cz,
        duration,
        ease: "power3.inOut",
      });
      gsap.to(lookAtRef.current, {
        x: tx,
        y: ty,
        z: tz,
        duration,
        ease: "power3.inOut",
        onUpdate: () => {
          camera.lookAt(lookAtRef.current);
          if (controlsRef.current) {
            controlsRef.current.target.copy(lookAtRef.current);
          }
        },
        onComplete: () => {
          window.clearTimeout(readyTimer);
          finalizeInspect();
        },
      });
      return () => window.clearTimeout(readyTimer);
    } else {
      isAnimatingRef.current = true;
      setOrbitEnabled(false);
      onOrbitReadyRef.current?.(false);

      const [ox, oy, oz] = overview.position;
      const [tx, ty, tz] = overview.target;

      const finalizeOverview = () => {
        gsap.killTweensOf(camera.position);
        gsap.killTweensOf(lookAtRef.current);
        camera.position.set(ox, oy, oz);
        lookAtRef.current.set(tx, ty, tz);
        camera.lookAt(tx, ty, tz);
        if (controlsRef.current) {
          controlsRef.current.target.set(tx, ty, tz);
          controlsRef.current.update();
        }
        isAnimatingRef.current = false;
      };

      const resetTimer = window.setTimeout(finalizeOverview, (duration + 0.45) * 1000);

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
        onUpdate: () => {
          camera.lookAt(lookAtRef.current);
          if (controlsRef.current) {
            controlsRef.current.target.copy(lookAtRef.current);
          }
        },
        onComplete: () => {
          window.clearTimeout(resetTimer);
          finalizeOverview();
        },
      });
      return () => window.clearTimeout(resetTimer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIdKey, slotPosKey, layout, overlaySide, camera, size.width, size.height, isMobile, reducedMotion]);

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
      maxDistance={selectedSlot ? 4.4 : 18}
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
    overlaySide = "right",
  } = props;

  const [dpr, setDpr] = useState<[number, number]>(isMobile ? [1, 1.35] : [1, 1.8]);
  const [degraded, setDegraded] = useState(false);

  const isLowTier = isMobile || degraded;
  const [viewportAspect, setViewportAspect] = useState(16 / 9);
  useEffect(() => {
    const update = () => setViewportAspect(window.innerWidth / Math.max(1, window.innerHeight));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  const overview = useMemo(
    () => getOverviewCamera(layout, isMobile, viewportAspect),
    [layout, isMobile, viewportAspect]
  );
  const slots = useMemo(
    () => {
      const base = products.map((_, i) => getProductSlotTransform(layout, i, products.length));
      return isMobile && viewportAspect < 1 ? stackSlotsForPortrait(base, layout) : base;
    },
    [products, layout, isMobile, viewportAspect]
  );

  const selectedIndex = selectedId ? products.findIndex((p) => p.id === selectedId) : -1;
  const selectedSlot = selectedIndex >= 0 ? slots[selectedIndex] : null;

  const bgHex = layout === "furniture-room" ? "#c8bfb2" : "#111318";

  return (
    <Canvas
      shadows={!isLowTier}
      dpr={dpr}
      camera={{ position: overview.position, fov: overview.fov, near: 0.1, far: 60 }}
      gl={{ antialias: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.94 }}
      onPointerMissed={() => {
        if (!selectedId) onHover(null);
      }}
      className="h-full w-full touch-none"
    >
      <color attach="background" args={[bgHex]} />
      <fog attach="fog" args={[bgHex, isMobile && viewportAspect < 1 ? 16 : 9, isMobile && viewportAspect < 1 ? 34 : 22]} />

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
      <ambientLight intensity={layout === "furniture-room" ? 0.28 : 0.16} />
      <directionalLight
        position={[3.6, 5.8, 4.6]}
        intensity={layout === "furniture-room" ? 0.85 : 0.68}
        color={layout === "furniture-room" ? "#fff7ed" : "#fff5e6"}
        castShadow={!isLowTier}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />

      {/* HDRI studio lighting (Poly Haven CC0), self-hosted. Background stays the designed set. */}
      <Environment
        files={layout === "furniture-room" ? SHOWROOM_HDRI.warm : SHOWROOM_HDRI.dark}
        environmentIntensity={layout === "furniture-room" ? 0.85 : 0.88}
        environmentRotation={[0, Math.PI * 0.18, 0]}
      />
      {/* Cool rim light for sculptural edge separation */}
      <directionalLight
        position={[-4.2, 3.4, 2.8]}
        intensity={layout === "furniture-room" ? 0.32 : 0.45}
        color="#d8e6fb"
      />
      {/* Warm architectural overhead cove grazing light */}
      <pointLight
        position={[0, 3.1, 0.4]}
        intensity={layout === "furniture-room" ? 0.45 : 0.65}
        distance={10}
        decay={2}
        color="#ffe6c2"
      />

      <Suspense fallback={null}>
        <ShowroomEnvironment
          layout={layout}
          slots={slots}
          isLowTier={isLowTier}
          isPortraitMobile={isMobile && viewportAspect < 1}
        />
      </Suspense>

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

      {!isLowTier && (
        <EffectComposer multisampling={4}>
          <Bloom mipmapBlur luminanceThreshold={1.42} intensity={0.18} />
          <Vignette eskil={false} offset={0.26} darkness={0.40} />
        </EffectComposer>
      )}

      <CameraChoreographyRig
        layout={layout}
        selectedSlot={selectedSlot}
        selectedProduct={selectedIndex >= 0 ? products[selectedIndex] : null}
        overlaySide={overlaySide}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
        onOrbitReady={onInspectOrbitReady}
      />
    </Canvas>
  );
}
