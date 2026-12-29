"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export type ParticleShapeKind = "figure8" | "text" | "cloud" | "sphere" | "ring";

export interface ParticleMorphPalette {
  goldPrimary?: string;
  goldHighlight?: string;
  nebulaPurple?: string;
  nebulaPink?: string;
  nebulaCyan?: string;
}

export interface ParticleMorphProps {
  scrollProgressRef: React.MutableRefObject<number>;
  /** Desktop target count (e.g. 56000); scaled automatically by particleScale */
  count?: number;
  /** Device tier scale factor (0.25 .. 1.0) */
  particleScale?: number;
  /** Lines of 3D text to morph into during Scroll 1 */
  textLines?: string[];
  /** Custom pre-sampled target shapes (overrides built-ins if provided) */
  customTargets?: {
    stageA?: Float32Array;
    stageB?: Float32Array;
    stageC?: Float32Array;
  };
  /** Configurable colors for any brand/industry */
  palette?: ParticleMorphPalette;
  /** Whether to render the glowing wireframe figure-8 mesh at opening/loop */
  showWireframeLoop?: boolean;
  /** Point size multiplier */
  pointSize?: number;
}

/** Deterministic PRNG so shape sampling is crisp and reproducible */
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Parametric 3D figure-8 / lemniscate ribbon curve */
export function evaluateFigure8(t: number, scaleX = 2.65, scaleY = 1.38, depthZ = 0.68): THREE.Vector3 {
  const denom = 1 + Math.sin(t) * Math.sin(t);
  const x = (scaleX * Math.cos(t)) / denom;
  const y = (scaleY * Math.sin(t) * Math.cos(t) * 2.0) / denom;
  const z = Math.sin(t * 2.0) * depthZ;
  return new THREE.Vector3(x, y, z);
}

/** Sample N points along a glowing volumetric figure-8 tube */
export function sampleFigure8Positions(count: number, seed = 101): Float32Array {
  const rand = mulberry32(seed);
  const out = new Float32Array(count * 3);
  const tubeRadius = 0.28;

  for (let i = 0; i < count; i++) {
    const t = rand() * Math.PI * 2;
    const center = evaluateFigure8(t);
    const next = evaluateFigure8(t + 0.01);
    const tangent = next.sub(center).normalize();
    const up = new THREE.Vector3(0, 1, 0);
    const normal = new THREE.Vector3().crossVectors(tangent, up).normalize();
    if (normal.lengthSq() < 0.01) normal.set(1, 0, 0);
    const binormal = new THREE.Vector3().crossVectors(tangent, normal).normalize();

    const angle = rand() * Math.PI * 2;
    // Bias particles toward the wireframe shell with a soft luminous core
    const radial = tubeRadius * (0.62 + 0.38 * Math.sqrt(rand()));
    const ox = (normal.x * Math.cos(angle) + binormal.x * Math.sin(angle)) * radial;
    const oy = (normal.y * Math.cos(angle) + binormal.y * Math.sin(angle)) * radial;
    const oz = (normal.z * Math.cos(angle) + binormal.z * Math.sin(angle)) * radial;

    out[i * 3] = center.x + ox;
    out[i * 3 + 1] = center.y + oy;
    out[i * 3 + 2] = center.z + oz;
  }
  return out;
}

/** Sample N points forming bold 3D extruded typography using an offscreen 2D canvas */
export function sampleTextPositions(
  count: number,
  lines: string[] = ["CREATIVE", "DIGITAL", "EXPERIENCES"],
  seed = 202
): Float32Array {
  const rand = mulberry32(seed);
  const out = new Float32Array(count * 3);

  if (typeof document === "undefined") {
    return sampleRingPositions(count, 2.5, seed);
  }

  const w = 1024;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  if (!ctx) {
    return sampleRingPositions(count, 2.5, seed);
  }

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const lineCount = lines.length;
  const fontSize = lineCount >= 3 ? 112 : lineCount === 2 ? 132 : 150;
  ctx.font = `900 ${fontSize}px "Space Grotesk", "Inter", system-ui, -apple-system, sans-serif`;

  const lineHeight = fontSize * 1.12;
  const startY = h / 2 - ((lineCount - 1) * lineHeight) / 2;

  lines.forEach((line, idx) => {
    ctx.fillText(line.toUpperCase(), w / 2, startY + idx * lineHeight);
  });

  const img = ctx.getImageData(0, 0, w, h).data;
  const validPixels: number[] = [];

  // Step 2px for crisp coverage + fast sampling
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const alpha = img[(y * w + x) * 4 + 3];
      if (alpha > 110) {
        validPixels.push(x, y);
      }
    }
  }

  const numValid = validPixels.length / 2;
  if (numValid === 0) {
    return sampleRingPositions(count, 2.5, seed);
  }

  const worldWidth = 7.4;
  const worldHeight = worldWidth * (h / w);

  for (let i = 0; i < count; i++) {
    // 92% crisp text body, 8% ambient sparkling halo around text
    const isHalo = i > count * 0.92;
    const pick = Math.floor(rand() * numValid) * 2;
    const px = validPixels[pick];
    const py = validPixels[pick + 1];

    const nx = (px / w - 0.5) * worldWidth;
    const ny = -(py / h - 0.5) * worldHeight;

    if (isHalo) {
      out[i * 3] = nx + (rand() - 0.5) * 3.8;
      out[i * 3 + 1] = ny + (rand() - 0.5) * 2.4;
      out[i * 3 + 2] = (rand() - 0.5) * 2.6;
    } else {
      out[i * 3] = nx + (rand() - 0.5) * 0.025;
      out[i * 3 + 1] = ny + (rand() - 0.5) * 0.025;
      // Subtle 3D extrusion depth
      out[i * 3 + 2] = (rand() - 0.5) * 0.28;
    }
  }

  return out;
}

/** Sample N points in a dense volumetric nebula cloud (for Carousel stage) */
export function sampleNebulaCloudPositions(count: number, seed = 303): Float32Array {
  const rand = mulberry32(seed);
  const out = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    // Layered spiral nebula arms + outer starfield
    const arm = i % 3;
    const r = Math.pow(rand(), 0.65) * 6.8 + 0.6;
    const theta = r * 0.85 + arm * ((Math.PI * 2) / 3) + (rand() - 0.5) * 1.45;
    const spreadY = (rand() - 0.5) * (2.2 + r * 0.42);
    const zOffset = -2.2 + (rand() - 0.5) * 4.5;

    out[i * 3] = Math.cos(theta) * r * 1.15;
    out[i * 3 + 1] = spreadY;
    out[i * 3 + 2] = Math.sin(theta) * r * 0.72 + zOffset;
  }
  return out;
}

/** Sample N points on a 3D ring (generic reusable shape) */
export function sampleRingPositions(count: number, radius = 2.4, seed = 404): Float32Array {
  const rand = mulberry32(seed);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = rand() * Math.PI * 2;
    const rr = radius + (rand() - 0.5) * 0.45;
    out[i * 3] = Math.cos(a) * rr;
    out[i * 3 + 1] = Math.sin(a) * rr;
    out[i * 3 + 2] = (rand() - 0.5) * 0.4;
  }
  return out;
}

/** Sample N points on a sphere (generic reusable shape) */
export function sampleSpherePositions(count: number, radius = 2.2, seed = 505): Float32Array {
  const rand = mulberry32(seed);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const u = rand();
    const v = rand();
    const theta = u * Math.PI * 2;
    const phi = Math.acos(2 * v - 1);
    const r = radius * (0.85 + 0.15 * rand());
    out[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    out[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    out[i * 3 + 2] = r * Math.cos(phi);
  }
  return out;
}

const PARTICLE_VERT = /* glsl */ `
  attribute vec3 aPosText;
  attribute vec3 aPosCloud;
  attribute vec3 aRandom;

  uniform float uTime;
  uniform float uScroll;
  uniform float uPixelRatio;
  uniform float uPointSize;
  uniform vec2 uPointer;

  varying float vStageNebula;
  varying float vRandom;
  varying float vAlpha;
  varying float vSparkle;

  // Lightweight 3D swirl vector field
  vec3 swirlField(vec3 p, float t) {
    float s1 = sin(p.y * 1.4 + t * 1.2);
    float c1 = cos(p.x * 1.4 - t * 1.1);
    float s2 = sin(p.z * 1.2 + t * 0.9);
    return vec3(s1 - s2, c1 + s2, s1 * c1);
  }

  void main() {
    vec3 pFig = position;
    vec3 pTxt = aPosText;
    vec3 pCld = aPosCloud;

    // 1) Opening Figure-8 -> Text morph (0.08 -> 0.30)
    float m1 = smoothstep(0.08, 0.30, uScroll);
    // Explosive burst peak right in the middle of the morph (0.12 -> 0.24)
    float burst1 = sin(clamp((uScroll - 0.08) / 0.22, 0.0, 1.0) * 3.14159265);
    burst1 = pow(burst1, 1.15);

    // 2) Text -> Nebula Cloud morph (0.39 -> 0.54)
    float m2 = smoothstep(0.39, 0.54, uScroll);
    float burst2 = sin(clamp((uScroll - 0.39) / 0.15, 0.0, 1.0) * 3.14159265);

    // 3) Dissolve outward as camera dives into wireframe room (0.69 -> 0.80)
    float dissolve = smoothstep(0.69, 0.82, uScroll);

    // 4) Seamless loop-back reconvergence into Figure-8 (0.93 -> 1.0)
    float loopBack = smoothstep(0.93, 1.0, uScroll);

    // Blend base positions
    vec3 pos = mix(pFig, pTxt, m1);
    pos = mix(pos, pCld, m2);

    // Explosion & vortex swirl during Figure-8 -> Text transition
    vec3 radialDir = normalize(pFig + aRandom * 0.65 + vec3(0.001));
    vec3 swirl = swirlField(pos * 0.65 + aRandom, uTime * 0.85);
    float burstAmp = burst1 * (2.6 + aRandom.x * 2.4) + burst2 * (1.5 + aRandom.y * 1.6);
    pos += radialDir * burstAmp * 0.85 + swirl * (burst1 * 1.35 + burst2 * 0.9);

    // Gentle living motion per stage
    float figIdle = (1.0 - m1) * 0.06;
    float txtIdle = m1 * (1.0 - m2) * 0.035;
    float cldIdle = m2 * (1.0 - dissolve) * 0.38;

    pos += swirlField(pos * 0.5, uTime * 0.45 + aRandom.z * 6.28) * (figIdle + txtIdle + cldIdle);

    // Slow galactic drift during nebula cloud stage
    if (m2 > 0.01) {
      float angle = uTime * 0.11 * m2;
      float ca = cos(angle);
      float sa = sin(angle);
      vec2 rotXZ = mat2(ca, -sa, sa, ca) * pos.xz;
      pos.x = mix(pos.x, rotXZ.x, m2 * 0.75);
      pos.z = mix(pos.z, rotXZ.y, m2 * 0.75);
    }

    // Mouse parallax subtle tilt
    pos.x += uPointer.x * 0.25 * (1.0 - dissolve);
    pos.y += uPointer.y * 0.18 * (1.0 - dissolve);

    // Dissolve outward into star-streaks during flythrough
    float flyOut = dissolve * (1.0 - loopBack);
    pos += normalize(pos + aRandom + vec3(0.001)) * flyOut * (6.5 + aRandom.x * 5.0);

    // Reconverge cleanly onto the Figure-8 at loop end
    pos = mix(pos, pFig, loopBack);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Distance-attenuated crisp point size
    float sizeRand = 0.65 + aRandom.y * 1.15;
    float stageBoost = 1.0 + burst1 * 0.55 + m2 * 0.35;
    float pt = uPointSize * sizeRand * stageBoost * uPixelRatio * (18.0 / max(-mvPosition.z, 1.2));
    gl_PointSize = clamp(pt, 1.2, 24.0);

    vStageNebula = m2 * (1.0 - loopBack);
    vRandom = aRandom.z;
    vSparkle = 0.6 + 0.4 * sin(uTime * (2.0 + aRandom.x * 3.5) + aRandom.y * 12.0);
    float openingCalm = mix(0.42, 1.0, smoothstep(0.02, 0.12, uScroll));
    vAlpha = openingCalm * (1.0 - flyOut * 0.92);
  }
`;

const PARTICLE_FRAG = /* glsl */ `
  precision highp float;

  uniform vec3 uGoldPrimary;
  uniform vec3 uGoldHighlight;
  uniform vec3 uNebulaPurple;
  uniform vec3 uNebulaPink;
  uniform vec3 uNebulaCyan;

  varying float vStageNebula;
  varying float vRandom;
  varying float vAlpha;
  varying float vSparkle;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // Soft glowing hot core + smooth halo
    float core = smoothstep(0.5, 0.05, d);
    float hot = pow(core, 2.4);

    // Gold + white sparkling palette (Opening & Text Morph)
    vec3 goldCol = mix(uGoldPrimary, uGoldHighlight, smoothstep(0.45, 0.92, vRandom));
    goldCol = mix(goldCol, vec3(1.0, 0.98, 0.92), hot * 0.55);

    // Purple + pink + cyan shifting nebula palette (Carousel stage)
    vec3 nebCol = vRandom < 0.42
      ? mix(uNebulaPurple, uNebulaPink, vRandom / 0.42)
      : mix(uNebulaPink, uNebulaCyan, (vRandom - 0.42) / 0.58);
    nebCol = mix(nebCol, vec3(1.0), hot * 0.35);

    vec3 col = mix(goldCol, nebCol, vStageNebula);
    float alpha = core * vAlpha * vSparkle * 0.88;

    gl_FragColor = vec4(col * (1.05 + hot * 0.65), alpha);
  }
`;

function createFigure8Curve(): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  const segments = 96;
  for (let i = 0; i < segments; i++) {
    pts.push(evaluateFigure8((i / segments) * Math.PI * 2));
  }
  return new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.5);
}

export function ParticleMorph({
  scrollProgressRef,
  count = 56000,
  particleScale = 1,
  textLines = ["CREATIVE", "DIGITAL", "EXPERIENCES"],
  customTargets,
  palette,
  showWireframeLoop = true,
  pointSize = 1.65,
}: ParticleMorphProps) {
  const { gl, pointer } = useThree();
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const wireGroupRef = useRef<THREE.Group>(null);
  const wireMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const innerMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const actualCount = Math.max(8000, Math.round(count * Math.max(0.25, Math.min(1, particleScale))));

  const geometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const figPos = customTargets?.stageA ?? sampleFigure8Positions(actualCount, 101);
    const txtPos = customTargets?.stageB ?? sampleTextPositions(actualCount, textLines, 202);
    const cldPos = customTargets?.stageC ?? sampleNebulaCloudPositions(actualCount, 303);

    const rand = mulberry32(909);
    const randoms = new Float32Array(actualCount * 3);
    for (let i = 0; i < actualCount * 3; i++) {
      randoms[i] = rand();
    }

    geom.setAttribute("position", new THREE.BufferAttribute(figPos, 3));
    geom.setAttribute("aPosText", new THREE.BufferAttribute(txtPos, 3));
    geom.setAttribute("aPosCloud", new THREE.BufferAttribute(cldPos, 3));
    geom.setAttribute("aRandom", new THREE.BufferAttribute(randoms, 3));
    geom.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 20);
    return geom;
  }, [actualCount, customTargets, textLines]);

  const tubeGeometries = useMemo(() => {
    const curve = createFigure8Curve();
    const outer = new THREE.TubeGeometry(curve, 160, 0.28, 18, true);
    const inner = new THREE.TubeGeometry(curve, 160, 0.055, 10, true);
    return { outer, inner };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      tubeGeometries.outer.dispose();
      tubeGeometries.inner.dispose();
    };
  }, [geometry, tubeGeometries]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uPointSize: { value: pointSize },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uGoldPrimary: { value: new THREE.Color(palette?.goldPrimary ?? "#f5b841") },
      uGoldHighlight: { value: new THREE.Color(palette?.goldHighlight ?? "#fff6d6") },
      uNebulaPurple: { value: new THREE.Color(palette?.nebulaPurple ?? "#a855f7") },
      uNebulaPink: { value: new THREE.Color(palette?.nebulaPink ?? "#ec4899") },
      uNebulaCyan: { value: new THREE.Color(palette?.nebulaCyan ?? "#22d3ee") },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = scrollProgressRef.current;

    if (matRef.current) {
      matRef.current.uniforms.uTime.value += dt;
      matRef.current.uniforms.uScroll.value = s;
      matRef.current.uniforms.uPixelRatio.value = Math.min(gl.getPixelRatio(), 2);
      matRef.current.uniforms.uPointer.value.lerp(pointer, 0.06);
    }

    if (wireGroupRef.current && showWireframeLoop) {
      // Visible at opening (0.0 -> 0.12) and seamless loop-back (0.94 -> 1.0)
      const openFade = 1 - THREE.MathUtils.smoothstep(s, 0.05, 0.14);
      const loopFade = THREE.MathUtils.smoothstep(s, 0.94, 0.99);
      const vis = Math.max(openFade, loopFade);

      wireGroupRef.current.visible = vis > 0.005;
      wireGroupRef.current.rotation.y = Math.sin(performance.now() * 0.00045) * 0.22 + pointer.x * 0.18;
      wireGroupRef.current.rotation.x = Math.cos(performance.now() * 0.00035) * 0.12 - pointer.y * 0.12;
      const expand = 1 + (1 - openFade) * 0.45 * (s < 0.5 ? 1 : 0);
      wireGroupRef.current.scale.setScalar(expand);

      if (wireMatRef.current) {
        wireMatRef.current.opacity = vis * 0.85;
      }
      if (innerMatRef.current) {
        innerMatRef.current.opacity = vis * 0.95;
      }
    }
  });

  return (
    <group>
      {/* Glowing Gold Wireframe Figure-8 Loop */}
      {showWireframeLoop && (
        <group ref={wireGroupRef}>
          <mesh geometry={tubeGeometries.outer}>
            <meshStandardMaterial
              ref={wireMatRef}
              color={palette?.goldPrimary ?? "#f5b841"}
              emissive={palette?.goldPrimary ?? "#f5b841"}
              emissiveIntensity={1.85}
              wireframe
              transparent
              opacity={0.85}
              depthWrite={false}
            />
          </mesh>
          <mesh geometry={tubeGeometries.inner}>
            <meshBasicMaterial
              ref={innerMatRef}
              color={palette?.goldHighlight ?? "#fff3c4"}
              transparent
              opacity={0.95}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* GPU-driven 50k+ Morphing Particle Cloud */}
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={matRef}
          vertexShader={PARTICLE_VERT}
          fragmentShader={PARTICLE_FRAG}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
