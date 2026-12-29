"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export interface CameraFlythroughProps {
  scrollProgressRef: React.MutableRefObject<number>;
  wireframeColor?: string;
  coreColor?: string;
  tunnelMetalColor?: string;
  tunnelLightColor?: string;
}

/**
 * Procedural smooth liquid-metal normal map for the Core sphere.
 * Produces organic, silky mercury/glass ripples that bend the Studio HDRI
 * reflections into sculptural S-curves.
 */
function createLiquidNormalMap(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const img = ctx.createImageData(size, size);
  const d = img.data;
  const twoPi = Math.PI * 2;

  const heightAt = (u: number, v: number) => {
    const a = u * twoPi;
    const b = v * twoPi;
    return (
      Math.sin(a * 2.0 + Math.cos(b * 2.0) * 0.9) * 0.48 +
      Math.cos(b * 2.0 - Math.sin(a * 2.0) * 0.85) * 0.40 +
      Math.sin((a + b) * 3.0) * 0.16 +
      Math.cos((a - b) * 4.0) * 0.08
    );
  };

  const eps = 1 / size;
  const strength = 0.72;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const hL = heightAt(u - eps, v);
      const hR = heightAt(u + eps, v);
      const hD = heightAt(u, v - eps);
      const hU = heightAt(u, v + eps);

      const dx = (hR - hL) * strength;
      const dy = (hU - hD) * strength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz);

      const idx = (y * size + x) * 4;
      d[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.2, 1.2);
  return tex;
}

/** Smooth grazing-angle champagne-gold optical Fresnel & subtle caustic sheen on the Core */
const CORE_CAUSTIC_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = position;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_CAUSTIC_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;
  uniform float uTime;
  uniform vec3 uGoldColor;
  uniform float uOpacity;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float ndv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndv, 3.6);

    // Ultra-soft organic caustic shimmer near the rim (no hard contour lines)
    float w1 = sin(vLocalPos.x * 2.1 + vLocalPos.y * 1.6 + uTime * 0.45);
    float w2 = cos(vLocalPos.y * 2.3 - vLocalPos.z * 1.8 - uTime * 0.35);
    float shimmer = smoothstep(-0.2, 1.0, w1 * w2) * fresnel;

    vec3 col = mix(vec3(0.45, 0.58, 0.84), uGoldColor, 0.78) * (fresnel * 0.82 + shimmer * 0.65);
    float alpha = clamp((fresnel * 0.58 + shimmer * 0.25) * uOpacity, 0.0, 0.88);
    gl_FragColor = vec4(col, alpha);
  }
`;

/** Soft atmospheric champagne-gold & midnight-navy volumetric aura behind the Core */
const CORE_HALO_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CORE_HALO_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uGoldColor;
  uniform float uOpacity;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float pulse = 0.94 + 0.06 * sin(uTime * 1.0);

    float coreGlow = exp(-r * r * 6.0) * 0.38;
    float softHalo = exp(-r * r * 2.1) * 0.24;
    float navyFog = exp(-r * r * 1.05) * 0.16;
    float edgeFade = 1.0 - smoothstep(0.22, 0.96, r);

    vec3 navyMist = vec3(0.08, 0.16, 0.34);
    vec3 col = uGoldColor * (coreGlow + softHalo * 0.62) + navyMist * (softHalo * 0.7 + navyFog);
    float alpha = (coreGlow + softHalo + navyFog) * edgeFade * pulse * uOpacity;
    gl_FragColor = vec4(col, alpha);
  }
`;

/** Soft-feathered volumetric architectural God-ray light shaft */
const LIGHT_SHAFT_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const LIGHT_SHAFT_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  uniform float uTime;
  uniform vec3 uLightColor;
  uniform float uOpacity;
  uniform float uPhase;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float viewFade = pow(abs(dot(N, V)), 1.35);

    float xEdge = smoothstep(0.0, 0.26, vUv.x) * (1.0 - smoothstep(0.74, 1.0, vUv.x));
    float xBeam = exp(-pow((vUv.x - 0.5) * 3.0, 2.0)) * xEdge;
    float yFade = smoothstep(0.0, 0.32, vUv.y) * (1.0 - smoothstep(0.22, 1.0, vUv.y));
    float dust = 0.72 + 0.28 * noise(vec2(vUv.x * 3.5 + uPhase, vUv.y * 2.8 - uTime * 0.12));

    float ray = xBeam * yFade * viewFade * dust;
    vec3 col = mix(vec3(0.18, 0.30, 0.56), uLightColor, smoothstep(0.12, 0.88, vUv.y));
    gl_FragColor = vec4(col * 0.95, ray * uOpacity);
  }
`;

/**
 * True Real-Time GLSL Raymarched Volumetric Architectural Light Tunnel (Scene 4B).
 * Marches through a curved, fluted obsidian-navy architectural corridor with
 * volumetric champagne-gold light shafts, realistic exponential fog, and a warm
 * horizon aperture — zero polygonal rings, zero flat bullseyes.
 */
const RAYMARCH_TUNNEL_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RAYMARCH_TUNNEL_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;

  uniform float uTime;
  uniform float uTravel;
  uniform vec2 uPointer;
  uniform vec3 uGoldColor;
  uniform vec3 uNavyColor;
  uniform float uOpacity;

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  // Smooth curving architectural corridor centerline
  vec2 tunnelPath(float z) {
    return vec2(sin(z * 0.085) * 0.85, cos(z * 0.065) * 0.45);
  }

  // Signed distance field of a sculpted fluted obsidian-navy architectural vault
  float mapVault(vec3 p) {
    vec2 center = tunnelPath(p.z);
    vec2 q = p.xy - center;
    float ang = atan(q.y, q.x);
    float rad = length(q);

    // Crisp architectural fluting + sculpted recessed monolithic bay arches
    float flutes = sin(ang * 16.0) * 0.055;
    float bays = smoothstep(0.62, 0.98, cos(p.z * 0.95)) * 0.30;
    float vaultRadius = 3.20 + flutes - bays;

    // Subtle flat obsidian architectural floor for grounded perspective
    float floorDist = q.y + 2.35;
    float tubeDist = vaultRadius - rad;
    return min(tubeDist, floorDist);
  }

  vec3 calcNormal(vec3 p) {
    vec2 e = vec2(0.012, 0.0);
    return normalize(vec3(
      mapVault(p + e.xyy) - mapVault(p - e.xyy),
      mapVault(p + e.yxy) - mapVault(p - e.yxy),
      mapVault(p + e.yyx) - mapVault(p - e.yyx)
    ));
  }

  void main() {
    vec2 uv = (vUv - 0.5) * vec2(1.777, 1.0);
    float zCam = uTravel * 26.0 + uTime * 1.45;
    vec3 ro = vec3(tunnelPath(zCam) + uPointer * vec2(0.28, 0.16), zCam);
    vec3 ta = vec3(tunnelPath(zCam + 6.5), zCam + 6.5);

    vec3 ww = normalize(ta - ro);
    vec3 uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0)));
    vec3 vv = cross(uu, ww);
    vec3 rd = normalize(uv.x * uu + uv.y * vv + 1.38 * ww);

    float t = 0.2;
    float hit = 0.0;
    vec3 volAccum = vec3(0.0);

    // 44-step raymarch with simultaneous volumetric champagne-gold light shaft accumulation
    for (int i = 0; i < 44; i++) {
      vec3 p = ro + rd * t;
      float d = mapVault(p);

      // Focused, moody volumetric champagne-gold light shafts slicing through arch bays
      float bayLight = pow(max(0.0, cos(p.z * 0.95)), 18.0);
      vec2 q = p.xy - tunnelPath(p.z);
      float topShaft = exp(-pow((q.x - sin(p.z * 0.35) * 0.75) * 1.35, 2.0)) *
                       smoothstep(-2.3, 2.5, q.y);
      float mist = 0.65 + 0.35 * sin(p.x * 1.6 + uTime * 0.35) * cos(p.z * 0.5 - uTime * 0.25);
      float atten = exp(-t * 0.11);
      volAccum += uGoldColor * (bayLight * topShaft * mist * 0.0024 * atten);

      if (d < 0.015) {
        hit = 1.0;
        break;
      }
      t += clamp(d * 0.74, 0.08, 1.45);
      if (t > 38.0) break;
    }

    // Crisp, jewel-like champagne horizon aperture at the vanishing point (never blown out)
    float centerAlign = max(dot(rd, ww), 0.0);
    float horizonCore = pow(centerAlign, 128.0);
    float horizonMist = pow(centerAlign, 26.0);

    vec3 deepFog = vec3(0.004, 0.009, 0.024);
    vec3 col = deepFog;

    if (hit > 0.5) {
      vec3 pos = ro + rd * t;
      vec3 n = calcNormal(pos);
      vec3 lightPos = vec3(tunnelPath(pos.z + 6.5) + vec2(0.0, 1.4), pos.z + 6.5);
      vec3 lDir = normalize(lightPos - pos);
      vec3 hDir = normalize(lDir - rd);

      float diff = max(dot(n, lDir), 0.0);
      float spec = pow(max(dot(n, hDir), 0.0), 64.0);
      float fres = pow(1.0 - max(dot(n, -rd), 0.0), 4.8);

      // Subtle indirect champagne architectural cove glow tucked inside bay recesses
      float bayCove = pow(max(0.0, cos(pos.z * 0.95)), 32.0);

      // Polished dark-navy marble floor reflection accent
      float isFloor = smoothstep(0.65, 0.95, n.y);
      vec3 obsidianWall = mix(vec3(0.005, 0.010, 0.028), uNavyColor * 0.60, 0.45);
      obsidianWall = mix(obsidianWall, vec3(0.003, 0.006, 0.018), isFloor * 0.55);

      vec3 litWall =
        obsidianWall * (0.20 + diff * 0.78) +
        uGoldColor * (spec * (0.34 + isFloor * 0.25) + bayCove * 0.16 + fres * 0.12) +
        vec3(0.16, 0.28, 0.56) * fres * 0.20;

      float fogFactor = 1.0 - exp(-t * 0.068);
      col = mix(litWall, deepFog, fogFactor);
    }

    // Restrained volumetric champagne light shafts + focused horizon vanishing point
    col += volAccum * 0.55;
    col += uGoldColor * horizonMist * 0.11;
    col += vec3(1.0, 0.94, 0.82) * horizonCore * 0.46;

    // Deep editorial dark-navy vignette
    float edgeVig = 1.0 - smoothstep(0.24, 1.22, length(uv));
    col *= mix(0.24, 1.0, edgeVig);

    gl_FragColor = vec4(col, uOpacity);
  }
`;

/** Fine drifting champagne-gold atmospheric dust motes */
const DUST_VERT = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.x += sin(uTime * 0.28 + aPhase * 6.283) * 0.22;
    pos.y += cos(uTime * 0.22 + aPhase * 4.712) * 0.18;
    pos.z += sin(uTime * 0.16 + aPhase * 3.141) * 0.26;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float dist = max(-mvPos.z, 1.0);
    gl_PointSize = clamp(aScale * uPixelRatio * (18.0 / dist), 1.0, 8.0);

    float twinkle = 0.55 + 0.45 * sin(uTime * 1.4 + aPhase * 12.0);
    float depthFade = (1.0 - smoothstep(3.5, 32.0, dist)) * smoothstep(0.8, 3.0, dist);
    vAlpha = twinkle * depthFade * 0.58;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DUST_FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uGoldColor;
  uniform float uOpacity;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float soft = exp(-d * d * 4.2);
    gl_FragColor = vec4(mix(uGoldColor, vec3(1.0, 0.97, 0.90), soft * 0.45), soft * vAlpha * uOpacity);
  }
`;

export function CameraFlythrough({
  scrollProgressRef,
  wireframeColor = "#162445",
  coreColor = "#e6c37a",
  tunnelMetalColor = "#080e1f",
  tunnelLightColor = "#e6c37a",
}: CameraFlythroughProps) {
  const { camera, pointer, scene, size, gl } = useThree();

  const flyGroupRef = useRef<THREE.Group>(null);
  const sanctuaryGroupRef = useRef<THREE.Group>(null);
  const coreGroupRef = useRef<THREE.Group>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const coreCausticMatRef = useRef<THREE.ShaderMaterial>(null);
  const coreHaloMatRef = useRef<THREE.ShaderMaterial>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const raymarchMeshRef = useRef<THREE.Mesh>(null);
  const raymarchMatRef = useRef<THREE.ShaderMaterial>(null);
  const dustMatRef = useRef<THREE.ShaderMaterial>(null);
  const shaftMatsRef = useRef<(THREE.ShaderMaterial | null)[]>([]);

  const liquidNormalMap = useMemo(() => {
    if (typeof document === "undefined") return null;
    return createLiquidNormalMap();
  }, []);

  // Architectural colonnade pillar positions (left & right receding perspective rows)
  const pillarRows = useMemo(() => {
    const zs = [-11.5, -15.5, -19.5, -23.5, -27.5, -31.5];
    const items: { x: number; z: number; side: number }[] = [];
    for (const z of zs) {
      items.push({ x: -4.45, z, side: -1 });
      items.push({ x: 4.45, z, side: 1 });
    }
    return items;
  }, []);

  const dustGeom = useMemo(() => {
    const count = 380;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rand() - 0.5) * 8.4;
      positions[i * 3 + 1] = -2.6 + rand() * 6.4;
      positions[i * 3 + 2] = -10 - rand() * 28;
      scales[i] = 0.6 + rand() * 1.55;
      phases[i] = rand();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    g.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    return g;
  }, []);

  useEffect(() => {
    return () => {
      liquidNormalMap?.dispose();
      dustGeom.dispose();
    };
  }, [liquidNormalMap, dustGeom]);

  const goldCol = useMemo(() => new THREE.Color(tunnelLightColor), [tunnelLightColor]);
  const coreGoldCol = useMemo(() => new THREE.Color(coreColor), [coreColor]);
  const navyCol = useMemo(() => new THREE.Color(wireframeColor), [wireframeColor]);

  const coreCausticUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uGoldColor: { value: coreGoldCol.clone() },
      uOpacity: { value: 1 },
    }),
    [coreGoldCol]
  );

  const coreHaloUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uGoldColor: { value: goldCol.clone() },
      uOpacity: { value: 1 },
    }),
    [goldCol]
  );

  const raymarchUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTravel: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uGoldColor: { value: goldCol.clone() },
      uNavyColor: { value: navyCol.clone() },
      uOpacity: { value: 0 },
    }),
    [goldCol, navyCol]
  );

  const dustUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uGoldColor: { value: goldCol.clone() },
      uOpacity: { value: 1 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [goldCol]
  );

  // Diagonal volumetric God-ray light shafts streaming across the architectural sanctuary
  const lightShafts = useMemo(
    () => [
      { z: -16.8, x: -1.5, rotZ: -0.26, phase: 0.3, width: 3.4, height: 7.4, opacity: 0.22 },
      { z: -20.6, x: 1.3, rotZ: 0.22, phase: 1.7, width: 4.0, height: 7.6, opacity: 0.26 },
      { z: -24.4, x: -0.3, rotZ: -0.16, phase: 2.9, width: 4.6, height: 7.8, opacity: 0.24 },
      { z: -28.6, x: 1.0, rotZ: 0.20, phase: 4.2, width: 4.2, height: 7.6, opacity: 0.20 },
    ],
    []
  );

  const shaftUniformsList = useMemo(
    () =>
      lightShafts.map((s) => ({
        uTime: { value: 0 },
        uLightColor: { value: goldCol.clone() },
        uOpacity: { value: s.opacity },
        uPhase: { value: s.phase },
      })),
    [lightShafts, goldCol]
  );

  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const lookAtTarget = useMemo(() => new THREE.Vector3(), []);
  const fogDark = useMemo(() => new THREE.Color("#040712"), []);
  const fogVault = useMemo(() => new THREE.Color("#050a18"), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const s = scrollProgressRef.current;

    const flyT = THREE.MathUtils.smoothstep(s, 0.68, 0.985);
    const loopBack = THREE.MathUtils.smoothstep(s, 0.982, 1.0);

    const aspect = (size.width || 1280) / Math.max(size.height || 720, 1);
    const mobileZBoost = aspect < 0.85 ? 2.55 : aspect < 1.15 ? 1.1 : 0;

    // Smooth camera glide into the Sanctuary (z = -15 at s=0.80) and through the Core into Scene 4B
    let baseZ = 6.4 + mobileZBoost;
    if (s > 0.68) {
      baseZ = THREE.MathUtils.lerp(6.4 + mobileZBoost, -34.0, flyT);
      if (loopBack > 0) {
        baseZ = THREE.MathUtils.lerp(baseZ, 6.4 + mobileZBoost, loopBack);
      }
    }

    const swayX = pointer.x * (0.34 - flyT * 0.14) + Math.sin(t * 0.35) * 0.05 * flyT;
    const swayY = pointer.y * (0.20 - flyT * 0.07) + Math.cos(t * 0.28) * 0.035 * flyT;

    targetPos.set(swayX, swayY, baseZ);
    const camLerp = 1 - Math.exp(-8.5 * dt);
    camera.position.lerp(targetPos, camLerp);
    lookAtTarget.set(swayX * 0.14, swayY * 0.14, baseZ - 12);
    camera.lookAt(lookAtTarget);

    // Deep exponential navy fog for real architectural perspective
    if (scene.fog instanceof THREE.FogExp2) {
      const vaultWeight = THREE.MathUtils.smoothstep(s, 0.69, 0.77);
      scene.fog.density = 0.008 + vaultWeight * 0.044;
      scene.fog.color.copy(fogDark);
      if (vaultWeight > 0.01) scene.fog.color.lerp(fogVault, vaultWeight);
    }

    const flyVis =
      THREE.MathUtils.smoothstep(s, 0.68, 0.74) * (1 - THREE.MathUtils.smoothstep(s, 0.985, 1.0));
    if (flyGroupRef.current) {
      flyGroupRef.current.visible = flyVis > 0.005;
    }

    // Scene 4A Sanctuary (Colonnade + Liquid-Metal Core) fades cleanly as we enter the Raymarched Tunnel
    const sanctuaryVis = flyVis * (1 - THREE.MathUtils.smoothstep(s, 0.84, 0.89));
    if (sanctuaryGroupRef.current) {
      sanctuaryGroupRef.current.visible = sanctuaryVis > 0.005;
    }

    if (coreGroupRef.current) {
      const breath = 1 + Math.sin(t * 1.1) * 0.016;
      coreGroupRef.current.scale.setScalar(breath);
    }

    if (coreMeshRef.current) {
      coreMeshRef.current.rotation.y = t * 0.15;
      coreMeshRef.current.rotation.x = Math.sin(t * 0.2) * 0.12;
    }

    if (liquidNormalMap) {
      liquidNormalMap.offset.x = (t * 0.024) % 1;
      liquidNormalMap.offset.y = (t * 0.017) % 1;
    }

    if (coreCausticMatRef.current) {
      coreCausticMatRef.current.uniforms.uTime.value = t;
      coreCausticMatRef.current.uniforms.uOpacity.value = sanctuaryVis;
    }

    if (coreHaloMatRef.current) {
      coreHaloMatRef.current.uniforms.uTime.value = t;
      coreHaloMatRef.current.uniforms.uOpacity.value = sanctuaryVis;
    }

    if (coreLightRef.current) {
      coreLightRef.current.intensity = (2.8 + Math.sin(t * 1.4) * 0.3) * sanctuaryVis;
    }

    // Scene 4B: Raymarched Volumetric Light Tunnel locked smoothly ahead of the camera
    const tunnelVis =
      THREE.MathUtils.smoothstep(s, 0.835, 0.89) * (1 - THREE.MathUtils.smoothstep(s, 0.978, 0.998));
    if (raymarchMeshRef.current && raymarchMatRef.current) {
      raymarchMeshRef.current.visible = tunnelVis > 0.005;
      raymarchMeshRef.current.position.set(camera.position.x, camera.position.y, camera.position.z - 8.5);
      raymarchMeshRef.current.quaternion.copy(camera.quaternion);
      raymarchMatRef.current.uniforms.uTime.value = t;
      raymarchMatRef.current.uniforms.uTravel.value = THREE.MathUtils.clamp((s - 0.82) / 0.18, 0, 1);
      raymarchMatRef.current.uniforms.uPointer.value.lerp(pointer, 0.06);
      raymarchMatRef.current.uniforms.uOpacity.value = tunnelVis;
    }

    if (dustMatRef.current) {
      dustMatRef.current.uniforms.uTime.value = t;
      dustMatRef.current.uniforms.uOpacity.value = sanctuaryVis;
    }

    for (let i = 0; i < shaftMatsRef.current.length; i++) {
      const m = shaftMatsRef.current[i];
      if (m) {
        m.uniforms.uTime.value = t;
        m.uniforms.uOpacity.value = lightShafts[i].opacity * sanctuaryVis;
      }
    }
  });

  return (
    <group ref={flyGroupRef} visible={false}>
      {/* ================================================================
          SCENE 4A: MONOLITHIC OBSIDIAN-NAVY COLONNADE & LIQUID-METAL CORE
      ================================================================ */}
      <group ref={sanctuaryGroupRef}>
        {/* Receding sculpted dark-navy architectural monolith pillars + indirect gold light slits */}
        {pillarRows.map((p) => (
          <group key={p.x + "_" + p.z} position={[p.x, 0.4, p.z]}>
            <mesh>
              <boxGeometry args={[0.62, 10.5, 1.15]} />
              <meshPhysicalMaterial
                color={tunnelMetalColor}
                metalness={0.88}
                roughness={0.28}
                clearcoat={0.6}
                clearcoatRoughness={0.22}
                envMapIntensity={1.6}
              />
            </mesh>
            {/* Subtle recessed champagne-gold indirect architectural light slit */}
            <mesh position={[-p.side * 0.315, 0, 0]}>
              <boxGeometry args={[0.015, 7.6, 0.035]} />
              <meshStandardMaterial
                color="#261c0c"
                emissive={tunnelLightColor}
                emissiveIntensity={0.32}
                metalness={0.92}
                roughness={0.25}
              />
            </mesh>
          </group>
        ))}

        {/* Deep polished obsidian-navy architectural floor fading seamlessly into fog */}
        <mesh position={[0, -3.35, -42]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[28, 96]} />
          <meshPhysicalMaterial
            color="#050916"
            metalness={0.92}
            roughness={0.14}
            clearcoat={1.0}
            clearcoatRoughness={0.08}
            envMapIntensity={1.8}
          />
        </mesh>

        {/* Deep obsidian-navy ceiling fading seamlessly into fog */}
        <mesh position={[0, 5.2, -42]} rotation={[Math.PI / 2, 0, 0]}>
          <planeGeometry args={[28, 96]} />
          <meshStandardMaterial color="#040712" metalness={0.8} roughness={0.45} />
        </mesh>

        {/* Seamless obsidian-navy fog termination wall eliminating any rectangular doorway cutout */}
        <mesh position={[0, 0.8, -45]}>
          <planeGeometry args={[32, 16]} />
          <meshBasicMaterial color="#050a18" />
        </mesh>

        {/* Diagonal volumetric champagne-gold God-ray light shafts */}
        {lightShafts.map((shaft, idx) => (
          <mesh
            key={shaft.z}
            position={[shaft.x, 0.7, shaft.z]}
            rotation={[0, 0, shaft.rotZ]}
          >
            <planeGeometry args={[shaft.width, shaft.height]} />
            <shaderMaterial
              ref={(el) => {
                shaftMatsRef.current[idx] = el;
              }}
              vertexShader={LIGHT_SHAFT_VERT}
              fragmentShader={LIGHT_SHAFT_FRAG}
              uniforms={shaftUniformsList[idx]}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}

        {/* Hero Liquid-Metal / Smoked-Obsidian HDRI Core Sphere (z = -22.5) */}
        <group ref={coreGroupRef} position={[0, 0.05, -22.5]}>
          {/* Soft atmospheric champagne-gold & navy halo behind the sphere */}
          <mesh position={[0, 0, -1.2]}>
            <planeGeometry args={[6.4, 6.4]} />
            <shaderMaterial
              ref={coreHaloMatRef}
              vertexShader={CORE_HALO_VERT}
              fragmentShader={CORE_HALO_FRAG}
              uniforms={coreHaloUniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Liquid Dark-Chrome / Obsidian Mirror Core with animated liquid normal map */}
          <mesh ref={coreMeshRef}>
            <icosahedronGeometry args={[1.76, 56]} />
            <meshPhysicalMaterial
              color="#0d1322"
              metalness={0.98}
              roughness={0.055}
              clearcoat={1.0}
              clearcoatRoughness={0.02}
              iridescence={0.18}
              iridescenceIOR={1.32}
              sheen={0.5}
              sheenColor="#f5dfb0"
              normalMap={liquidNormalMap ?? undefined}
              normalScale={new THREE.Vector2(0.46, 0.46)}
              envMapIntensity={2.85}
            />
          </mesh>

          {/* Delicate grazing-angle champagne-gold optical Fresnel & caustic sheen */}
          <mesh>
            <icosahedronGeometry args={[1.81, 40]} />
            <shaderMaterial
              ref={coreCausticMatRef}
              vertexShader={CORE_CAUSTIC_VERT}
              fragmentShader={CORE_CAUSTIC_FRAG}
              uniforms={coreCausticUniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* Warm champagne key light & cool moonlight rim light on the Core & floor */}
          <pointLight
            ref={coreLightRef}
            color="#f5dfb0"
            intensity={2.8}
            distance={20}
            decay={2}
            position={[2.6, 2.4, 3.6]}
          />
          <pointLight
            color="#7a98cc"
            intensity={1.6}
            distance={18}
            decay={2}
            position={[-3.2, -1.5, 2.8]}
          />
        </group>

        {/* Fine drifting champagne-gold atmospheric dust motes */}
        <points geometry={dustGeom} frustumCulled={false}>
          <shaderMaterial
            ref={dustMatRef}
            vertexShader={DUST_VERT}
            fragmentShader={DUST_FRAG}
            uniforms={dustUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      {/* ================================================================
          SCENE 4B: REAL-TIME GLSL RAYMARCHED VOLUMETRIC LIGHT TUNNEL
      ================================================================ */}
      <mesh ref={raymarchMeshRef} visible={false} renderOrder={20}>
        <planeGeometry args={[15.5, 8.8]} />
        <shaderMaterial
          ref={raymarchMatRef}
          vertexShader={RAYMARCH_TUNNEL_VERT}
          fragmentShader={RAYMARCH_TUNNEL_FRAG}
          uniforms={raymarchUniforms}
          transparent
          depthWrite={false}
          depthTest={false}
        />
      </mesh>
    </group>
  );
}
