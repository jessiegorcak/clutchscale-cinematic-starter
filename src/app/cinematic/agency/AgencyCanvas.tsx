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
  const highQualityGlass =
    profile.tier !== "low" && (typeof window === "undefined" || window.innerWidth >= 768);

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
      <color attach="background" args={["#040712"]} />
      <fogExp2 attach="fog" args={["#040712", 0.008]} />

      {/* Restrained Luxury Editorial Three-Point Studio Lighting (Champagne & Moonlight Navy) */}
      <ambientLight intensity={0.24} color="#c9d6ed" />
      <directionalLight position={[5.5, 7.5, 9]} intensity={2.05} color="#fff3dc" />
      <directionalLight position={[-6.5, -2.5, 5.5]} intensity={1.05} color="#8ba6d9" />
      <directionalLight position={[0, 4.5, -9]} intensity={0.95} color="#e6c37a" />

      {/* Unified Studio HDRI Softbox Environment (Champagne-Gold & Cool Slate-Navy) */}
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 5, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={2.8}
            color="#fff4e0"
            position={[0, 6.5, 4.5]}
            scale={[14, 2.0, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.7}
            color="#96b2e3"
            position={[-8.5, 1.5, 2.5]}
            scale={[3.2, 11, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={2.1}
            color="#f0ce86"
            position={[8.5, -0.5, 3.0]}
            scale={[2.6, 10, 1]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={1.3}
            color="#e6c37a"
            position={[0, -6.5, 2.5]}
            scale={[12, 2.4, 1]}
            target={[0, 0, 0]}
          />
        </group>
      </Environment>

      <LiquidDistortionBackground
        scrollProgressRef={scrollProgressRef}
        baseColor="#040712"
        goldColor="#e6c37a"
        nebulaColorA="#1d356b"
        nebulaColorB="#0f4c81"
        coreColor="#0d1b38"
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
        wireframeColor="#162340"
        coreColor="#e6c37a"
        tunnelMetalColor="#0b1224"
        tunnelLightColor="#e6c37a"
      />

      <CinematicPostFX
        enabled={profile.enableBloom}
        bloomIntensity={0.48}
        bloomThreshold={0.80}
        chromaticOffset={0.00045}
        noiseOpacity={0.032}
        vignetteDarkness={0.60}
      />

      <FpsReporter onFpsSample={onFpsSample} />
    </Canvas>
  );
}
