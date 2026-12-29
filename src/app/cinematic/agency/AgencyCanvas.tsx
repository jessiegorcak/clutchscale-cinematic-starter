"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import type { PerformanceProfile } from "@/components/engine/usePerformanceTier";
import {
  LiquidDistortionBackground,
  ParticleMorph,
  GlassCardCarousel,
  CameraFlythrough,
  CinematicPostFX,
  type GlassCarouselCard,
} from "@/components/cinematic";

export interface AgencyCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  profile: PerformanceProfile;
  projects: GlassCarouselCard[];
  particleCount: number;
  onFocusChange: (index: number) => void;
  onFpsSample: (fps: number) => void;
}

function FpsReporter({ onFpsSample }: { onFpsSample: (fps: number) => void }) {
  const framesRef = useRef(0);
  const lastTimeRef = useRef(typeof performance !== "undefined" ? performance.now() : 0);

  useFrame(() => {
    framesRef.current += 1;
    const now = performance.now();
    const elapsed = now - lastTimeRef.current;
    if (elapsed >= 500) {
      const fps = Math.round((framesRef.current * 1000) / elapsed);
      onFpsSample(fps);
      framesRef.current = 0;
      lastTimeRef.current = now;
    }
  });

  return null;
}

export default function AgencyCanvas({
  scrollProgressRef,
  profile,
  projects,
  particleCount,
  onFocusChange,
  onFpsSample,
}: AgencyCanvasProps) {
  const highQualityGlass = profile.tier !== "low" && (typeof window === "undefined" || window.innerWidth >= 768);

  return (
    <Canvas
      dpr={profile.dpr}
      camera={{ position: [0, 0, 6.4], fov: 44, near: 0.1, far: 150 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
        stencil: false,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.04,
      }}
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      <color attach="background" args={["#04050a"]} />
      <fogExp2 attach="fog" args={["#04050a", 0.008]} />

      {/* Studio Three-Point Key / Rim / Fill Lighting */}
      <ambientLight intensity={0.28} />
      <directionalLight position={[5, 7, 9]} intensity={1.9} color="#fff5e0" />
      <directionalLight position={[-6, -3, 5]} intensity={1.0} color="#818cf8" />
      <directionalLight position={[0, 4, -8]} intensity={0.9} color="#38bdf8" />

      {/* Procedural Studio IBL Softbox Environment for Crystal Glass & Brushed Metal Reflections */}
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 4, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={2.4}
            color="#fff6e5"
            position={[0, 6, 4]}
            scale={[14, 2.2, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color="#a78bfa"
            position={[-8, 1, 2]}
            scale={[4, 10, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.5}
            color="#38bdf8"
            position={[8, -1, 2]}
            scale={[4, 10, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={1.8}
            color="#f5d08a"
            position={[0, -5, -4]}
            scale={8}
            target={[0, 0, 0]}
          />
        </group>
      </Environment>

      <LiquidDistortionBackground
        scrollProgressRef={scrollProgressRef}
        baseColor="#04050a"
        goldColor="#e8be66"
        nebulaColorA="#5b21b6"
        nebulaColorB="#0284c7"
        coreColor="#6d28d9"
      />

      <ParticleMorph
        scrollProgressRef={scrollProgressRef}
        count={particleCount}
        particleScale={profile.particleScale}
        textLines={["CREATIVE", "DIGITAL", "EXPERIENCES"]}
        showWireframeLoop
        pointSize={1.45}
      />

      <GlassCardCarousel
        scrollProgressRef={scrollProgressRef}
        cards={projects}
        scrollRange={[0.43, 0.71]}
        radius={3.85}
        position={[0, 0, -0.55]}
        highQualityGlass={highQualityGlass}
        onFocusChange={onFocusChange}
      />

      <CameraFlythrough
        scrollProgressRef={scrollProgressRef}
        wireframeColor="#6366f1"
        coreColor="#a855f7"
        tunnelMetalColor="#202430"
        tunnelLightColor="#e8be66"
      />

      <CinematicPostFX
        enabled={profile.enableBloom}
        bloomIntensity={0.58}
        bloomThreshold={0.76}
        chromaticOffset={0.00055}
        noiseOpacity={0.022}
        vignetteDarkness={0.58}
      />

      <FpsReporter onFpsSample={onFpsSample} />
    </Canvas>
  );
}
