"use client";

import { EffectComposer, Bloom, ChromaticAberration, Noise, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { useMemo } from "react";
import * as THREE from "three";

export interface CinematicPostFXProps {
  enabled?: boolean;
  bloomIntensity?: number;
  bloomThreshold?: number;
  chromaticOffset?: number;
  noiseOpacity?: number;
  vignetteDarkness?: number;
}

export function CinematicPostFX({
  enabled = true,
  bloomIntensity = 1.15,
  bloomThreshold = 0.25,
  chromaticOffset = 0.00075,
  noiseOpacity = 0.035,
  vignetteDarkness = 0.55,
}: CinematicPostFXProps) {
  const offsetVec = useMemo(
    () => new THREE.Vector2(chromaticOffset, chromaticOffset * 0.65),
    [chromaticOffset]
  );

  if (!enabled) return null;

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        intensity={bloomIntensity}
        luminanceThreshold={bloomThreshold}
        luminanceSmoothing={0.35}
        radius={0.72}
      />
      <ChromaticAberration
        offset={offsetVec}
        radialModulation
        modulationOffset={0.35}
      />
      <Noise opacity={noiseOpacity} blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette eskil={false} offset={0.22} darkness={vignetteDarkness} />
    </EffectComposer>
  );
}
