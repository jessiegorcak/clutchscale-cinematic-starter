"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export interface LiquidDistortionBackgroundProps {
  scrollProgressRef: React.MutableRefObject<number>;
  baseColor?: string;
  goldColor?: string;
  nebulaColorA?: string;
  nebulaColorB?: string;
  coreColor?: string;
  speed?: number;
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

    float t = uTime * 0.13;
    vec2 p = uv * 1.65 + uPointer * 0.10;
    vec2 q = vec2(
      fbm(p + vec2(t * 0.52, t * 0.34)),
      fbm(p + vec2(-t * 0.40, t * 0.45) + vec2(5.2, 1.3))
    );
    vec2 r = vec2(
      fbm(p + 2.0 * q + vec2(1.7, 9.2) + t * 0.25),
      fbm(p + 2.0 * q + vec2(8.3, 2.8) - t * 0.22)
    );
    float f = fbm(p + 1.80 * r);

    float caustic = pow(1.0 - abs(f * 2.0 - 1.0), 6.0);
    float silk = smoothstep(0.56, 0.94, f);
    float centerGlow = exp(-dist * dist * 2.8);

    float wOpen = 1.0 - smoothstep(0.06, 0.18, uScroll);
    float wText = smoothstep(0.10, 0.26, uScroll) * (1.0 - smoothstep(0.38, 0.50, uScroll));
    float wNebula = smoothstep(0.40, 0.52, uScroll) * (1.0 - smoothstep(0.68, 0.77, uScroll));
    float wCore = smoothstep(0.70, 0.79, uScroll) * (1.0 - smoothstep(0.86, 0.92, uScroll));
    float wTunnel = smoothstep(0.85, 0.93, uScroll) * (1.0 - smoothstep(0.96, 1.0, uScroll));
    float wLoop = smoothstep(0.95, 1.0, uScroll);

    vec3 col = uBaseColor;

    // Scene 1 & 2: Deep editorial navy-obsidian with restrained champagne-gold silk caustics
    float goldWeight = clamp((wOpen + wLoop) * 0.85 + wText * 0.75, 0.0, 1.0);
    vec3 navySilk = vec3(0.055, 0.10, 0.22);
    col += navySilk * (silk * 0.16 + centerGlow * 0.14) * goldWeight;
    col += uGoldColor * (caustic * 0.085 + centerGlow * 0.032) * goldWeight;

    // Scene 3: Calm midnight-navy & champagne aurora behind the refractive glass carousel
    vec3 auroraA = uNebulaA * 0.88;
    vec3 auroraB = uNebulaB * 0.76;
    float band = smoothstep(0.20, 0.82, q.x * 0.65 + r.y * 0.55);
    vec3 nebMix = mix(auroraA, auroraB, band);
    nebMix = mix(nebMix, uGoldColor * 0.42, smoothstep(0.60, 0.94, q.y) * 0.35);
    float horizonRibbon = exp(-pow(uv.y * 1.9 + (q.x - 0.5) * 0.35, 2.0));
    col += nebMix * (caustic * 0.16 + silk * 0.10 + horizonRibbon * 0.16) * wNebula;

    // Scene 4A: Deep architectural midnight-navy atmosphere behind the Liquid-Metal Core
    col += uCoreColor * (silk * 0.28 + centerGlow * 0.26) * wCore;
    col += uGoldColor * (caustic * 0.06 + centerGlow * 0.04) * wCore;

    // Scene 4B: Deep navy-to-champagne corridor atmosphere
    col += uCoreColor * silk * 0.20 * wTunnel;
    col += uGoldColor * (caustic * 0.07 + centerGlow * 0.09) * wTunnel;

    float vig = 1.0 - smoothstep(0.18, 1.38, dist);
    col = mix(uBaseColor * 0.50, col, mix(0.26, 1.0, vig));

    gl_FragColor = vec4(col * uIntensity, 1.0);
  }
`;

export function LiquidDistortionBackground({
  scrollProgressRef,
  baseColor = "#040712",
  goldColor = "#e6c37a",
  nebulaColorA = "#1d356b",
  nebulaColorB = "#0f4c81",
  coreColor = "#0d1b38",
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
