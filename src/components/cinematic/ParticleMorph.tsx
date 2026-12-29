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
export function evaluateFigure8(
  t: number,
  scaleX = 2.65,
  scaleY = 1.32,
  depthZ = 0.62
): THREE.Vector3 {
  const denom = 1 + Math.sin(t) * Math.sin(t);
  const x = (scaleX * Math.cos(t)) / denom;
  const y = (scaleY * Math.sin(t) * Math.cos(t) * 2.0) / denom;
  const z = Math.sin(t * 2.0) * depthZ;
  return new THREE.Vector3(x, y, z);
}

/** Sample N points along a refined, sculptural figure-8 orbital halo */
export function sampleFigure8Positions(count: number, seed = 101): Float32Array {
  const rand = mulberry32(seed);
  const out = new Float32Array(count * 3);
  const tubeRadius = 0.22;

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
    // 88% tight sculptural ribbon shell, 12% delicate ambient gold stardust
    const isDust = i > count * 0.88;
    const radial = isDust
      ? tubeRadius * (1.2 + rand() * 3.8)
      : tubeRadius * (0.78 + 0.28 * Math.sqrt(rand()));

    const ox = (normal.x * Math.cos(angle) + binormal.x * Math.sin(angle)) * radial;
    const oy = (normal.y * Math.cos(angle) + binormal.y * Math.sin(angle)) * radial;
    const oz = (normal.z * Math.cos(angle) + binormal.z * Math.sin(angle)) * radial;

    out[i * 3] = center.x + ox;
    out[i * 3 + 1] = center.y + oy;
    out[i * 3 + 2] = center.z + oz + (isDust ? (rand() - 0.5) * 1.6 : 0);
  }
  return out;
}

/**
 * Sample N points forming razor-crisp editorial 3D typography with generous
 * optical kerning on a Hi-DPI 2048x1024 offscreen canvas.
 */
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

  const w = 2048;
  const h = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  if (!ctx) {
    return sampleRingPositions(count, 2.5, seed);
  }

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  const lineCount = lines.length;
  // Slightly lighter weight (700) + generous tracking keeps letter counters razor-sharp
  const fontSize = lineCount >= 3 ? 168 : lineCount === 2 ? 210 : 240;
  const tracking = fontSize * 0.14;
  ctx.font = `700 ${fontSize}px "Space Grotesk", "Inter", system-ui, -apple-system, sans-serif`;

  const lineHeight = fontSize * 1.38;
  const startY = h / 2 - ((lineCount - 1) * lineHeight) / 2;

  lines.forEach((rawLine, idx) => {
    const line = rawLine.toUpperCase();
    const chars = Array.from(line);
    const widths = chars.map((ch) => ctx.measureText(ch).width);
    const totalW =
      widths.reduce((acc, cw) => acc + cw, 0) + Math.max(0, chars.length - 1) * tracking;
    let cursorX = (w - totalW) / 2;
    const y = startY + idx * lineHeight;

    for (let c = 0; c < chars.length; c++) {
      ctx.fillText(chars[c], cursorX, y);
      cursorX += widths[c] + tracking;
    }
  });

  const img = ctx.getImageData(0, 0, w, h).data;
  const validPixels: number[] = [];

  // Step 3px on 2048x1024 gives crisp, high-resolution letterforms
  for (let y = 0; y < h; y += 3) {
    for (let x = 0; x < w; x += 3) {
      const alpha = img[(y * w + x) * 4 + 3];
      if (alpha > 155) {
        validPixels.push(x, y);
      }
    }
  }

  const numValid = validPixels.length / 2;
  if (numValid === 0) {
    return sampleRingPositions(count, 2.5, seed);
  }

  const worldWidth = 7.6;
  const worldHeight = worldWidth * (h / w);

  for (let i = 0; i < count; i++) {
    // 95% crisp letterform body, 5% distant atmospheric stardust behind the text
    const isHalo = i > count * 0.95;

    if (isHalo) {
      const angle = rand() * Math.PI * 2;
      const rad = 2.6 + rand() * 5.2;
      out[i * 3] = Math.cos(angle) * rad * 1.25;
      out[i * 3 + 1] = Math.sin(angle) * rad * 0.65;
      out[i * 3 + 2] = -1.6 - rand() * 4.0;
    } else {
      const pick = Math.floor(rand() * numValid) * 2;
      const px = validPixels[pick];
      const py = validPixels[pick + 1];

      const nx = (px / w - 0.5) * worldWidth;
      const ny = -(py / h - 0.5) * worldHeight;

      // Ultra-tight XY jitter preserves sharp strokes and open counters
      out[i * 3] = nx + (rand() - 0.5) * 0.008;
      out[i * 3 + 1] = ny + (rand() - 0.5) * 0.008;
      out[i * 3 + 2] = (rand() - 0.5) * 0.075;
    }
  }

  return out;
}

/**
 * Sample N points in a calm, art-directed deep-space bokeh field for the Glass Carousel.
 * Keeps a wide, crystal-clear focal corridor around the cards so zero static clutters them.
 */
export function sampleNebulaCloudPositions(count: number, seed = 303): Float32Array {
  const rand = mulberry32(seed);
  const out = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const u = rand();
    // 88% deep atmospheric backdrop galaxy (z = -5.5 .. -15.5)
    // 12% sparse outer-edge soft foreground bokeh motes (well outside center card frame)
    if (u < 0.88) {
      const arm = i % 2;
      const r = 2.2 + Math.pow(rand(), 0.72) * 11.5;
      const theta = r * 0.42 + arm * Math.PI + (rand() - 0.5) * 1.25;
      const yBand = (rand() - 0.5) * (3.6 + r * 0.35);
      const zBack = -5.8 - rand() * 9.5;

      out[i * 3] = Math.cos(theta) * r * 1.25;
      out[i * 3 + 1] = yBand;
      out[i * 3 + 2] = zBack + Math.sin(theta) * 1.8;
    } else {
      // Sparse outer peripheral bokeh frames the sides without crossing the focused card
      const angle = rand() * Math.PI * 2;
      const rx = 5.4 + rand() * 4.5;
      const ry = 2.8 + rand() * 2.8;
      out[i * 3] = Math.cos(angle) * rx;
      out[i * 3 + 1] = Math.sin(angle) * ry;
      out[i * 3 + 2] = -2.2 + (rand() - 0.5) * 4.0;
    }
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
  varying float vStageText;
  varying float vRandom;
  varying float vAlpha;
  varying float vSparkle;
  varying float vBokeh;

  vec3 swirlField(vec3 p, float t) {
    float s1 = sin(p.y * 1.3 + t * 0.9);
    float c1 = cos(p.x * 1.3 - t * 0.85);
    float s2 = sin(p.z * 1.1 + t * 0.7);
    return vec3(s1 - s2, c1 + s2, s1 * c1);
  }

  void main() {
    vec3 pFig = position;
    vec3 pTxt = aPosText;
    vec3 pCld = aPosCloud;

    // 1) Opening Figure-8 -> Text morph (0.08 -> 0.29)
    float m1 = smoothstep(0.08, 0.29, uScroll);
    float burst1 = sin(clamp((uScroll - 0.08) / 0.21, 0.0, 1.0) * 3.14159265);
    burst1 = pow(burst1, 1.25);

    // 2) Text -> Calm Bokeh Nebula morph (0.39 -> 0.53)
    float m2 = smoothstep(0.39, 0.53, uScroll);
    float burst2 = sin(clamp((uScroll - 0.39) / 0.14, 0.0, 1.0) * 3.14159265);

    // 3) Dissolve outward as camera glides into Singularity Gallery (0.69 -> 0.80)
    float dissolve = smoothstep(0.69, 0.81, uScroll);

    // 4) Seamless loop-back reconvergence into Figure-8 (0.94 -> 1.0)
    float loopBack = smoothstep(0.94, 1.0, uScroll);

    vec3 pos = mix(pFig, pTxt, m1);
    pos = mix(pos, pCld, m2);

    // Graceful vortex swirl during transitions
    vec3 radialDir = normalize(pFig + aRandom * 0.55 + vec3(0.001));
    vec3 swirl = swirlField(pos * 0.55 + aRandom, uTime * 0.75);
    float burstAmp = burst1 * (2.1 + aRandom.x * 1.8) + burst2 * (1.2 + aRandom.y * 1.2);
    pos += radialDir * burstAmp * 0.78 + swirl * (burst1 * 1.15 + burst2 * 0.75);

    // Subtle organic breathing per stage (text stays super crisp!)
    float figIdle = (1.0 - m1) * 0.032;
    float txtIdle = m1 * (1.0 - m2) * 0.009;
    float cldIdle = m2 * (1.0 - dissolve) * 0.22;
    pos += swirlField(pos * 0.42, uTime * 0.35 + aRandom.z * 6.28) * (figIdle + txtIdle + cldIdle);

    // Slow galactic drift during carousel
    if (m2 > 0.01) {
      float angle = uTime * 0.055 * m2;
      float ca = cos(angle);
      float sa = sin(angle);
      vec2 rotXZ = mat2(ca, -sa, sa, ca) * pos.xz;
      pos.x = mix(pos.x, rotXZ.x, m2 * 0.6);
      pos.z = mix(pos.z, rotXZ.y, m2 * 0.6);
    }

    // Refined pointer parallax
    pos.x += uPointer.x * 0.20 * (1.0 - dissolve);
    pos.y += uPointer.y * 0.14 * (1.0 - dissolve);

    // Dissolve outward during flythrough
    float flyOut = dissolve * (1.0 - loopBack);
    pos += normalize(pos + aRandom + vec3(0.001)) * flyOut * (6.0 + aRandom.x * 4.5);

    // Reconverge cleanly onto Figure-8 at loop end
    pos = mix(pos, pFig, loopBack);

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depth = max(-mvPosition.z, 1.2);
    float inText = m1 * (1.0 - m2);
    float inNebula = m2 * (1.0 - loopBack);

    // Optical bokeh circle-of-confusion during Carousel stage
    float isBokehOrb = step(0.76, aRandom.x);
    float focusDist = abs(depth - 6.8);
    float coc = smoothstep(2.0, 9.0, focusDist) * inNebula;

    // Fine, jewelry-grade particle sizes (never blobby!)
    float sizeRand = 0.55 + aRandom.y * 0.85;
    float textScale = mix(1.0, 0.80, inText);
    float nebulaScale = mix(1.0, mix(0.68, 3.2, isBokehOrb * coc), inNebula);
    float pt = uPointSize * sizeRand * textScale * nebulaScale * (1.0 + burst1 * 0.35) * uPixelRatio * (13.5 / depth);
    gl_PointSize = clamp(pt, 1.0, mix(10.0, 26.0, isBokehOrb * inNebula));

    vStageNebula = inNebula;
    vStageText = inText;
    vRandom = aRandom.z;
    vBokeh = isBokehOrb * coc;
    vSparkle = 0.72 + 0.28 * sin(uTime * (1.6 + aRandom.x * 2.6) + aRandom.y * 12.0);

    // Careful per-stage alpha art direction:
    // - Opening figure-8: delicate sparkling dust around wireframe (no whiteout)
    // - Text stage: crisp, luminous champagne gold with open letter counters
    // - Carousel stage: ultra-calm, art-directed bokeh field (90% dimmed, zero noise!)
    float openAlpha = 0.28;
    float textAlpha = 0.88;
    float nebAlpha = mix(0.06, 0.28, isBokehOrb);
    float stageAlpha = mix(openAlpha, textAlpha, m1);
    stageAlpha = mix(stageAlpha, nebAlpha, m2);
    stageAlpha = mix(stageAlpha, openAlpha, loopBack);

    // Attenuate a portion of nebula particles completely so field stays airy & editorial
    float nebDensityKeep = mix(1.0, step(0.54, aRandom.x), inNebula);
    vAlpha = stageAlpha * nebDensityKeep * (1.0 - flyOut * 0.94);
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
  varying float vStageText;
  varying float vRandom;
  varying float vAlpha;
  varying float vSparkle;
  varying float vBokeh;

  void main() {
    if (vAlpha < 0.004) discard;

    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // Pinpoint crisp star vs soft optical bokeh aperture disc
    float sharpCore = smoothstep(0.5, 0.04, d);
    float pinpoint = pow(sharpCore, 2.2);

    // Optical bokeh disc: soft body + delicate bright outer aperture ring
    float bokehBody = smoothstep(0.5, 0.14, d) * 0.55;
    float bokehRing = smoothstep(0.5, 0.40, d) * smoothstep(0.24, 0.39, d) * 0.45;
    float bokehShape = bokehBody + bokehRing;

    float shape = mix(pinpoint, bokehShape, vBokeh);

    // Refined 24k champagne-gold & warm ivory palette (Opening & Text)
    vec3 goldCol = mix(uGoldPrimary, uGoldHighlight, smoothstep(0.35, 0.95, vRandom));
    goldCol = mix(goldCol, vec3(1.0, 0.98, 0.92), pinpoint * 0.55);

    // Calm, art-directed midnight twilight palette (Carousel Bokeh)
    vec3 nebCol = vRandom < 0.40
      ? mix(uNebulaPurple, uNebulaPink, vRandom / 0.40)
      : vRandom < 0.78
        ? mix(uNebulaPink, uNebulaCyan, (vRandom - 0.40) / 0.38)
        : mix(uNebulaCyan, uGoldHighlight, (vRandom - 0.78) / 0.22);

    vec3 col = mix(goldCol, nebCol, vStageNebula);

    // Keep text luminance crisp and controlled so bloom adds a silky halo without smearing
    float gain = mix(0.95, 1.24, vStageText);
    gain = mix(gain, 0.85, vStageNebula);

    float alpha = shape * vAlpha * vSparkle;
    gl_FragColor = vec4(col * gain, alpha);
  }
`;

function createFigure8Curve(): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  const segments = 128;
  for (let i = 0; i < segments; i++) {
    pts.push(evaluateFigure8((i / segments) * Math.PI * 2));
  }
  return new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.5);
}


function createHelicalRibbonCurve(
  baseCurve: THREE.CatmullRomCurve3,
  radiusOffset: number,
  twists: number,
  phase: number,
  segments = 240
): THREE.CatmullRomCurve3 {
  const frames = baseCurve.computeFrenetFrames(segments, true);
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const u = i / segments;
    const p = baseCurve.getPointAt(u);
    const angle = u * Math.PI * 2 * twists + phase;
    const normal = frames.normals[i];
    const binormal = frames.binormals[i];
    const offset = new THREE.Vector3()
      .addScaledVector(normal, Math.cos(angle) * radiusOffset)
      .addScaledVector(binormal, Math.sin(angle) * radiusOffset);
    pts.push(p.add(offset));
  }
  return new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.5);
}

const LOOP_SHEEN_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const LOOP_SHEEN_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  uniform vec3 uGoldColor;
  uniform float uOpacity;
  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    vec3 col = mix(vec3(0.45, 0.58, 0.84), uGoldColor, 0.78);
    gl_FragColor = vec4(col * 1.15, fresnel * uOpacity);
  }
`;

export function ParticleMorph({
  scrollProgressRef,
  count = 56000,
  particleScale = 1,
  textLines = ["CREATIVE", "DIGITAL", "EXPERIENCES"],
  customTargets,
  palette,
  showWireframeLoop = true,
  pointSize = 1.45,
}: ParticleMorphProps) {
  const { gl, pointer } = useThree();
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const wireGroupRef = useRef<THREE.Group>(null);
  const solidMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const ribbonAMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const ribbonBMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const sheenMatRef = useRef<THREE.ShaderMaterial>(null);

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
    geom.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 24);
    return geom;
  }, [actualCount, customTargets, textLines]);

  const tubeGeometries = useMemo(() => {
    const curve = createFigure8Curve();
    const coreShell = new THREE.TubeGeometry(curve, 280, 0.195, 36, true);
    const helixA = createHelicalRibbonCurve(curve, 0.215, 6, 0, 240);
    const helixB = createHelicalRibbonCurve(curve, 0.215, 6, Math.PI, 240);
    const ribbonA = new THREE.TubeGeometry(helixA, 280, 0.021, 14, true);
    const ribbonB = new THREE.TubeGeometry(helixB, 280, 0.016, 14, true);
    const sheenShell = new THREE.TubeGeometry(curve, 240, 0.228, 28, true);
    return { coreShell, ribbonA, ribbonB, sheenShell };
  }, []);

  const sheenUniforms = useMemo(
    () => ({
      uGoldColor: { value: new THREE.Color(palette?.goldPrimary ?? "#e6c37a") },
      uOpacity: { value: 0.55 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      tubeGeometries.coreShell.dispose();
      tubeGeometries.ribbonA.dispose();
      tubeGeometries.ribbonB.dispose();
      tubeGeometries.sheenShell.dispose();
    };
  }, [geometry, tubeGeometries]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uPointSize: { value: pointSize },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uGoldPrimary: { value: new THREE.Color(palette?.goldPrimary ?? "#e5b34b") },
      uGoldHighlight: { value: new THREE.Color(palette?.goldHighlight ?? "#fff6dc") },
      uNebulaPurple: { value: new THREE.Color(palette?.nebulaPurple ?? "#818cf8") },
      uNebulaPink: { value: new THREE.Color(palette?.nebulaPink ?? "#c084fc") },
      uNebulaCyan: { value: new THREE.Color(palette?.nebulaCyan ?? "#38bdf8") },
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
      matRef.current.uniforms.uPointer.value.lerp(pointer, 0.05);
    }

    if (wireGroupRef.current && showWireframeLoop) {
      const openFade = 1 - THREE.MathUtils.smoothstep(s, 0.05, 0.14);
      const loopFade = THREE.MathUtils.smoothstep(s, 0.94, 0.99);
      const vis = Math.max(openFade, loopFade);

      wireGroupRef.current.visible = vis > 0.005;
      wireGroupRef.current.rotation.y =
        Math.sin(performance.now() * 0.0004) * 0.2 + pointer.x * 0.16;
      wireGroupRef.current.rotation.x =
        Math.cos(performance.now() * 0.00032) * 0.11 - pointer.y * 0.1;
      const expand = 1 + (1 - openFade) * 0.42 * (s < 0.5 ? 1 : 0);
      wireGroupRef.current.scale.setScalar(expand);

      if (solidMatRef.current) solidMatRef.current.opacity = vis * 0.94;
      if (ribbonAMatRef.current) ribbonAMatRef.current.opacity = vis * 0.96;
      if (ribbonBMatRef.current) ribbonBMatRef.current.opacity = vis * 0.85;
      if (sheenMatRef.current) sheenMatRef.current.uniforms.uOpacity.value = vis * 0.52;
    }
  });

  return (
    <group>
      {/* Sculptural Liquid-Obsidian & Champagne-Gold Infinity Ribbon (Zero Wireframe Soup) */}
      {showWireframeLoop && (
        <group ref={wireGroupRef}>
          <mesh geometry={tubeGeometries.coreShell}>
            <meshPhysicalMaterial
              ref={solidMatRef}
              color="#141824"
              emissive="#3b290e"
              emissiveIntensity={0.24}
              metalness={0.96}
              roughness={0.11}
              clearcoat={1}
              clearcoatRoughness={0.05}
              envMapIntensity={2.5}
              transparent
              opacity={0.94}
            />
          </mesh>

          <mesh geometry={tubeGeometries.ribbonA}>
            <meshPhysicalMaterial
              ref={ribbonAMatRef}
              color={palette?.goldPrimary ?? "#e6c37a"}
              emissive="#946c26"
              emissiveIntensity={0.42}
              metalness={0.98}
              roughness={0.15}
              clearcoat={1}
              envMapIntensity={2.4}
              transparent
              opacity={0.96}
            />
          </mesh>

          <mesh geometry={tubeGeometries.ribbonB}>
            <meshPhysicalMaterial
              ref={ribbonBMatRef}
              color="#c8b080"
              emissive="#5c461f"
              emissiveIntensity={0.28}
              metalness={0.96}
              roughness={0.18}
              envMapIntensity={2.1}
              transparent
              opacity={0.85}
            />
          </mesh>

          <mesh geometry={tubeGeometries.sheenShell}>
            <shaderMaterial
              ref={sheenMatRef}
              vertexShader={LOOP_SHEEN_VERT}
              fragmentShader={LOOP_SHEEN_FRAG}
              uniforms={sheenUniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      )}

      {/* GPU-driven 56k Morphing Particle Cloud */}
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
