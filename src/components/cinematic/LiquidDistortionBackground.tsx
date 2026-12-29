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

  // Compact 2D simplex-style value noise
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
      p = rot * p * 2.03 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);
    vec2 uv = (vUv - 0.5) * aspect;

    // Domain-warped liquid glass distortion
    float t = uTime * 0.22;
    vec2 p = uv * 2.1 + uPointer * 0.18;
    vec2 q = vec2(
      fbm(p + vec2(t * 0.7, t * 0.4)),
      fbm(p + vec2(-t * 0.5, t * 0.6) + vec2(5.2, 1.3))
    );
    vec2 r = vec2(
      fbm(p + 2.4 * q + vec2(1.7, 9.2) + t * 0.35),
      fbm(p + 2.4 * q + vec2(8.3, 2.8) - t * 0.3)
    );
    float f = fbm(p + 2.1 * r);

    // Specular caustic ridge for liquid-glass refraction feel
    float ridge = pow(1.0 - abs(f * 2.0 - 1.0), 3.0);
    float shimmer = smoothstep(0.45, 0.92, f);

    // Scroll-driven palette weights
    float wText = smoothstep(0.08, 0.22, uScroll) * (1.0 - smoothstep(0.38, 0.50, uScroll));
    float wNebula = smoothstep(0.38, 0.52, uScroll) * (1.0 - smoothstep(0.68, 0.78, uScroll));
    float wFly = smoothstep(0.70, 0.80, uScroll) * (1.0 - smoothstep(0.94, 1.0, uScroll));
    float wLoopGold = smoothstep(0.88, 0.98, uScroll) + (1.0 - smoothstep(0.0, 0.14, uScroll));

    vec3 col = uBaseColor;

    // Subtle dark gold liquid sheen for opening & text morph
    float goldMask = clamp(wText * 0.95 + wLoopGold * 0.35, 0.0, 1.0);
    col += uGoldColor * (ridge * 0.22 + shimmer * 0.10) * goldMask;

    // Purple / pink / cyan liquid nebula for carousel act
    vec3 nebMix = mix(uNebulaA, uNebulaB, smoothstep(0.25, 0.85, q.x + r.y * 0.5));
    col += nebMix * (ridge * 0.32 + shimmer * 0.16) * wNebula;

    // Deep sci-fi core pulse during flythrough
    col += uCoreColor * (ridge * 0.24 + shimmer * 0.08) * wFly;

    // Soft radial vignette so foreground 3D pops
    float dist = length(uv);
    float vig = smoothstep(1.35, 0.22, dist);
    col = mix(uBaseColor * 0.65, col, mix(0.45, 1.0, vig));

    gl_FragColor = vec4(col * uIntensity, 1.0);
  }
`;

export function LiquidDistortionBackground({
  scrollProgressRef,
  baseColor = "#05060b",
  goldColor = "#f5b841",
  nebulaColorA = "#9333ea",
  nebulaColorB = "#06b6d4",
  coreColor = "#7c3aed",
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
    mat.uniforms.uPointer.value.lerp(pointer, 0.05);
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
