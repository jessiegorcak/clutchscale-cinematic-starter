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
  bloomIntensity = 0.58,
  bloomThreshold = 0.76,
  chromaticOffset = 0.00055,
  noiseOpacity = 0.022,
  vignetteDarkness = 0.58,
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
        luminanceSmoothing={0.38}
        radius={0.62}
      />
      <ChromaticAberration
        offset={offsetVec}
        radialModulation
        modulationOffset={0.42}
      />
      <Noise opacity={noiseOpacity} blendFunction={BlendFunction.SOFT_LIGHT} />
      <Vignette eskil={false} offset={0.26} darkness={vignetteDarkness} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
