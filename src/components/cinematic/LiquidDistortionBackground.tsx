"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export interface LiquidDistortionBackgroundProps {
  scrollProgressRef: React.MutableRefObject<number>;
  /** Deep base background color */
  baseColor?: string;
  /** Primary warm highlight (opening & text morph) */
  goldColor?: string;
  /** Nebula accent 1 (carousel stage) */
  nebulaColorA?: string;
  /** Nebula accent 2 (carousel stage) */
  nebulaColorB?: string;
  /** Tunnel / core accent */
  coreColor?: string;
  /** Flow speed multiplier */
  speed?: number;
  /** Overall opacity/intensity */
  intensity?: number;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.9999, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  uniform vec2 uResolution;
  uniform vec3 uBaseColor;
  uniform vec3 uGoldColor;
  uniform vec3 uNebulaA;
  uniform vec3 uNebulaB;
  uniform vec3 uCoreColor;
  uniform float uIntensity;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 uv = (vUv - 0.5) * aspect;
    float dist = length(uv);

    // Slow, velvety silk-obsidian domain warp
    float t = uTime * 0.14;
    vec2 p = uv * 1.65 + uPointer * 0.12;
    vec2 q = vec2(
      fbm(p + vec2(t * 0.55, t * 0.35)),
      fbm(p + vec2(-t * 0.42, t * 0.48) + vec2(5.2, 1.3))
    );
    vec2 r = vec2(
      fbm(p + 2.1 * q + vec2(1.7, 9.2) + t * 0.28),
      fbm(p + 2.1 * q + vec2(8.3, 2.8) - t * 0.24)
    );
    float f = fbm(p + 1.85 * r);

    // Delicate, high-contrast caustic filaments (never muddy wash)
    float caustic = pow(1.0 - abs(f * 2.0 - 1.0), 5.0);
    float silk = smoothstep(0.54, 0.94, f);
    float centerGlow = exp(-dist * dist * 2.6);

    // Smooth scroll-driven scene weights
    float wOpen = 1.0 - smoothstep(0.06, 0.18, uScroll);
    float wText = smoothstep(0.10, 0.26, uScroll) * (1.0 - smoothstep(0.38, 0.50, uScroll));
    float wNebula = smoothstep(0.40, 0.52, uScroll) * (1.0 - smoothstep(0.68, 0.77, uScroll));
    float wCore = smoothstep(0.70, 0.79, uScroll) * (1.0 - smoothstep(0.86, 0.92, uScroll));
    float wTunnel = smoothstep(0.85, 0.93, uScroll) * (1.0 - smoothstep(0.96, 1.0, uScroll));
    float wLoop = smoothstep(0.95, 1.0, uScroll);

    // Start from true deep luxury obsidian
    vec3 col = uBaseColor;

    // Scene 1 & 2: Deep obsidian with restrained champagne-bronze caustic veins
    float goldWeight = clamp((wOpen + wLoop) * 0.85 + wText * 0.72, 0.0, 1.0);
    vec3 bronzeTint = uGoldColor * vec3(0.72, 0.55, 0.30);
    col += bronzeTint * (caustic * 0.13 + silk * 0.032) * goldWeight;
    col += uGoldColor * centerGlow * 0.045 * goldWeight;

    // Scene 3: Velvety midnight aurora behind the refractive glass carousel
    // Gives MeshTransmissionMaterial rich, calm color gradients to bend & refract
    vec3 auroraA = uNebulaA * 0.72;
    vec3 auroraB = uNebulaB * 0.68;
    vec3 auroraRose = vec3(0.55, 0.14, 0.38);
    float band = smoothstep(0.20, 0.82, q.x * 0.65 + r.y * 0.55);
    vec3 nebMix = mix(auroraA, auroraB, band);
    nebMix = mix(nebMix, auroraRose, smoothstep(0.55, 0.92, q.y) * 0.45);
    float horizonRibbon = exp(-pow(uv.y * 1.9 + (q.x - 0.5) * 0.35, 2.0));
    col += nebMix * (caustic * 0.18 + silk * 0.09 + horizonRibbon * 0.14) * wNebula;

    // Scene 4A: Abyssal twilight indigo-violet behind the Singularity Core
    col += uCoreColor * (caustic * 0.14 + centerGlow * 0.16) * wCore;
    col += vec3(0.08, 0.14, 0.32) * silk * 0.12 * wCore;

    // Scene 4B: Deep warm obsidian-amber atmosphere in the Metallic Tunnel
    col += uGoldColor * (caustic * 0.10 + centerGlow * 0.14) * wTunnel;

    // Refined studio vignette keeping corners deep and editorial
    float vig = smoothstep(1.38, 0.18, dist);
    col = mix(uBaseColor * 0.55, col, mix(0.28, 1.0, vig));

    gl_FragColor = vec4(col * uIntensity, 1.0);
  }
`;

export function LiquidDistortionBackground({
  scrollProgressRef,
  baseColor = "#04050a",
  goldColor = "#e8be66",
  nebulaColorA = "#5b21b6",
  nebulaColorB = "#0284c7",
  coreColor = "#6d28d9",
  speed = 1,
  intensity = 1,
}: LiquidDistortionBackgroundProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const { size, pointer } = useThree();

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uResolution: { value: new THREE.Vector2(size.width || 1280, size.height || 720) },
      uBaseColor: { value: new THREE.Color(baseColor) },
      uGoldColor: { value: new THREE.Color(goldColor) },
      uNebulaA: { value: new THREE.Color(nebulaColorA) },
      uNebulaB: { value: new THREE.Color(nebulaColorB) },
      uCoreColor: { value: new THREE.Color(coreColor) },
      uIntensity: { value: intensity },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((_, delta) => {
    const mat = matRef.current;
    if (!mat) return;
    mat.uniforms.uTime.value += Math.min(delta, 0.05) * speed;
    mat.uniforms.uScroll.value = scrollProgressRef.current;
    mat.uniforms.uPointer.value.lerp(pointer, 0.045);
    mat.uniforms.uResolution.value.set(size.width || 1280, size.height || 720);
  });

  return (
    <mesh frustumCulled={false} renderOrder={-100}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}
