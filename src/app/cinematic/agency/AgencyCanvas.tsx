"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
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
  return (
    <Canvas
      dpr={profile.dpr}
      camera={{ position: [0, 0, 6.35], fov: 46, near: 0.1, far: 140 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        alpha: false,
        stencil: false,
      }}
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      <color attach="background" args={["#05060b"]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 8]} intensity={1.8} color="#fff2d6" />
      <directionalLight position={[-5, -3, 4]} intensity={1.1} color="#a855f7" />

      <LiquidDistortionBackground
        scrollProgressRef={scrollProgressRef}
        baseColor="#05060b"
        goldColor="#f5b841"
        nebulaColorA="#9333ea"
        nebulaColorB="#06b6d4"
        coreColor="#7c3aed"
      />

      <ParticleMorph
        scrollProgressRef={scrollProgressRef}
        count={particleCount}
        particleScale={profile.particleScale}
        textLines={["CREATIVE", "DIGITAL", "EXPERIENCES"]}
        showWireframeLoop
      />

      <GlassCardCarousel
        scrollProgressRef={scrollProgressRef}
        cards={projects}
        scrollRange={[0.43, 0.71]}
        radius={3.65}
        position={[0, 0, -0.35]}
        onFocusChange={onFocusChange}
      />

      <CameraFlythrough
        scrollProgressRef={scrollProgressRef}
        wireframeColor="#6366f1"
        coreColor="#a855f7"
        tunnelMetalColor="#262936"
        tunnelLightColor="#f5b841"
      />

      <CinematicPostFX
        enabled={profile.enableBloom}
        bloomIntensity={1.15}
        bloomThreshold={0.28}
        chromaticOffset={0.0007}
        noiseOpacity={0.032}
      />

      <FpsReporter onFpsSample={onFpsSample} />
    </Canvas>
  );
}
