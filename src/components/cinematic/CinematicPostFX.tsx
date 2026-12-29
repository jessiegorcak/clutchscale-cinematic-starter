"use client";

import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Noise,
  Vignette,
  ToneMapping,
} from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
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
  bloomIntensity = 0.48,
  bloomThreshold = 0.80,
  chromaticOffset = 0.00045,
  noiseOpacity = 0.032,
  vignetteDarkness = 0.60,
}: CinematicPostFXProps) {
  const offsetVec = useMemo(
    () => new THREE.Vector2(chromaticOffset, chromaticOffset * 0.6),
    [chromaticOffset]
  );

  if (!enabled) return null;

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        intensity={bloomIntensity}
        luminanceThreshold={bloomThreshold}
        luminanceSmoothing={0.36}
        radius={0.58}
      />
      <ChromaticAberration
        offset={offsetVec}
        radialModulation
        modulationOffset={0.44}
      />
      <Noise opacity={noiseOpacity} blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette eskil={false} offset={0.25} darkness={vignetteDarkness} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
