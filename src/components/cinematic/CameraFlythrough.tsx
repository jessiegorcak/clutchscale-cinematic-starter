"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export interface CameraFlythroughProps {
  scrollProgressRef: React.MutableRefObject<number>;
  /** Architectural gallery structural accent color */
  wireframeColor?: string;
  /** Emissive pulsing singularity core color */
  coreColor?: string;
  /** Metallic tunnel base tint */
  tunnelMetalColor?: string;
  /** Golden volumetric light strips & loop-back portal color */
  tunnelLightColor?: string;
}

/** High-DPI procedural brushed titanium & architectural bulkhead panel texture */
function createMetallicTunnelTextures(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const diffCanvas = document.createElement("canvas");
  diffCanvas.width = size;
  diffCanvas.height = size;
  const ctx = diffCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  if (ctx && bCtx) {
    // Satin obsidian-gunmetal base
    ctx.fillStyle = "#12141c";
    ctx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);

    // Fine anisotropic brushed metal streaks
    for (let y = 0; y < size; y += 2) {
      const n = ((Math.sin(y * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const shade = Math.round(16 + n * 16);
      ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 7})`;
      ctx.fillRect(0, y, size, 1);

      const bShade = Math.round(118 + n * 20);
      bCtx.fillStyle = `rgb(${bShade}, ${bShade}, ${bShade})`;
      bCtx.fillRect(0, y, size, 1);
    }

    // Recessed precision architectural panel seams
    ctx.strokeStyle = "#06070b";
    ctx.lineWidth = 5;
    bCtx.strokeStyle = "#202020";
    bCtx.lineWidth = 6;
    for (let i = 0; i < size; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(i, 0);
      bCtx.lineTo(i, size);
      bCtx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(0, i);
      bCtx.lineTo(size, i);
      bCtx.stroke();
    }

    // Subtle champagne-gold chamfer inlay hairlines along primary bulkheads
    ctx.fillStyle = "rgba(232, 190, 102, 0.24)";
    for (let i = 0; i < size; i += 256) {
      ctx.fillRect(i + 8, 0, 2, size);
      ctx.fillRect(0, i + 8, size, 2);
    }
  }

  const map = new THREE.CanvasTexture(diffCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(5, 8);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(5, 8);

  return { map, bumpMap };
}

/** Smooth iridescent obsidian-amethyst Singularity Core with flowing gold filaments */
const CORE_SINGULARITY_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;
  uniform float uTime;

  void main() {
    vLocalPos = position;
    // Ultra-subtle liquid harmonic ripple (never lumpy low-poly distortion)
    float ripple = sin(position.x * 5.0 + uTime * 1.8) * cos(position.y * 5.0 - uTime * 1.5) * 0.024;
    vec3 displaced = position + normal * ripple;
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_SINGULARITY_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying vec3 vLocalPos;

  uniform float uTime;
  uniform vec3 uCoreColor;
  uniform vec3 uGoldColor;

  float hash3(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i + vec3(0,0,0)), hash3(i + vec3(1,0,0)), f.x),
          mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x),
          mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
      f.z
    );
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 2.03 + vec3(1.7, 3.1, 2.3);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float ndotv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndotv, 2.6);

    // Organic 3D domain-warped liquid plasma currents inside polished obsidian
    vec3 p = vLocalPos * 1.9 + vec3(uTime * 0.18, -uTime * 0.14, uTime * 0.12);
    float n1 = fbm3(p);
    float n2 = fbm3(p + vec3(n1 * 1.8, -n1 * 1.4, n1 * 1.2));
    float caustic = pow(1.0 - abs(n2 * 2.0 - 1.0), 4.0);

    vec3 obsidian = vec3(0.03, 0.015, 0.07);
    vec3 sapphire = vec3(0.14, 0.36, 0.72);
    vec3 plasma = mix(obsidian, uCoreColor * 0.85, smoothstep(0.32, 0.78, n2));
    plasma = mix(plasma, sapphire, smoothstep(0.55, 0.88, n1) * 0.45);

    // Luminous amethyst-ivory Fresnel rim & delicate champagne-gold caustic threads
    vec3 rimCol = mix(uCoreColor, vec3(0.92, 0.82, 1.0), fresnel * 0.6);
    vec3 col = mix(plasma, rimCol * 1.35, fresnel);
    col += uGoldColor * caustic * (0.28 + fresnel * 0.65);

    // Crisp studio softbox specular reflection on the glass-obsidian shell
    vec3 L = normalize(vec3(0.55, 0.8, 0.75));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 64.0);
    col += vec3(1.0, 0.97, 0.92) * spec * 0.68;

    gl_FragColor = vec4(col, 0.98);
  }
`;

/** Volumetric soft-feathered Fresnel energy halo around the Singularity */
const AURA_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const AURA_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;
    float angle = atan(p.y, p.x);
    float corona = exp(-pow((r - 0.36) * 4.5, 2.0)) * 0.65 + exp(-r * r * 3.8) * 0.38;
    float shimmer = 0.88 + 0.12 * sin(angle * 6.0 - uTime * 2.0);
    float edgeFade = smoothstep(1.0, 0.55, r);
    vec3 col = mix(uColorA, uColorB, smoothstep(0.25, 0.75, r));
    gl_FragColor = vec4(col * corona * shimmer, corona * edgeFade * 0.62);
  }
`;

/** Volumetric swirling Golden Portal Vortex at the end of the Metallic Tunnel */
const PORTAL_VORTEX_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTAL_VORTEX_FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uGoldColor;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float a = atan(p.y, p.x);
    // Soft multi-harmonic atmospheric light corona (no harsh geometric star)
    float rays = 0.5 + 0.28 * sin(a * 3.0 - r * 5.0 + uTime * 1.1) + 0.22 * cos(a * 7.0 + r * 6.0 - uTime * 0.9);
    float ring = exp(-pow((r - 0.30) * 4.2, 2.0));
    float coreGlow = exp(-r * r * 4.8);
    float outerFalloff = smoothstep(1.0, 0.18, r);

    vec3 deepAmber = uGoldColor * vec3(0.82, 0.52, 0.16);
    vec3 hotIvory = vec3(1.0, 0.97, 0.88);
    vec3 col = mix(deepAmber, uGoldColor, outerFalloff * rays);
    col = mix(col, hotIvory, clamp(ring * 0.55 + coreGlow * 0.65, 0.0, 1.0));

    float lum = (coreGlow * 1.15 + ring * 0.75 + rays * outerFalloff * 0.32) * uIntensity;
    float alpha = clamp((coreGlow * 0.88 + ring * 0.68 + rays * outerFalloff * 0.35) * outerFalloff, 0.0, 1.0);

    gl_FragColor = vec4(col * lum, alpha);
  }
`;

export function CameraFlythrough({
  scrollProgressRef,
  wireframeColor = "#6366f1",
  coreColor = "#a855f7",
  tunnelMetalColor = "#202430",
  tunnelLightColor = "#e8be66",
}: CameraFlythroughProps) {
  const { camera, pointer, scene, size } = useThree();

  const flyGroupRef = useRef<THREE.Group>(null);
  const coreGroupRef = useRef<THREE.Group>(null);
  const gimbalARef = useRef<THREE.Mesh>(null);
  const gimbalBRef = useRef<THREE.Mesh>(null);
  const gimbalCRef = useRef<THREE.Mesh>(null);
  const coreMatRef = useRef<THREE.ShaderMaterial>(null);
  const auraMatRef = useRef<THREE.ShaderMaterial>(null);
  const portalMatRef = useRef<THREE.ShaderMaterial>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);

  const tunnelTextures = useMemo(() => {
    if (typeof document === "undefined") return null;
    return createMetallicTunnelTextures();
  }, []);

  // Architectural gallery structural guide rails (clean octagonal longitudinal ribs)
  const galleryRails = useMemo(() => {
    const count = 8;
    const rad = 4.65;
    return Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 + Math.PI / 8;
      return { x: Math.cos(a) * rad, y: Math.sin(a) * rad, angle: a };
    });
  }, []);

  useEffect(() => {
    return () => {
      tunnelTextures?.map.dispose();
      tunnelTextures?.bumpMap.dispose();
    };
  }, [tunnelTextures]);

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uCoreColor: { value: new THREE.Color(coreColor) },
      uGoldColor: { value: new THREE.Color(tunnelLightColor) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const auraUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(coreColor) },
      uColorB: { value: new THREE.Color("#38bdf8") },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const portalUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
      uGoldColor: { value: new THREE.Color(tunnelLightColor) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);
  const fogColorA = useMemo(() => new THREE.Color("#04050a"), []);
  const fogColorCore = useMemo(() => new THREE.Color("#070614"), []);
  const fogColorTunnel = useMemo(() => new THREE.Color("#0b0907"), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const s = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

    // Adapt framing distance gracefully for narrow portrait mobile screens
    const aspect = (size.width || 1280) / Math.max(size.height || 720, 1);
    const mobileZBoost = aspect < 1 ? (1 / Math.max(aspect, 0.52) - 1) * 4.4 : 0;

    // Cinematic camera choreography with silky easing across all 4 acts
    if (s < 0.70) {
      // Acts 1-3: Hero framing with gentle parallax & calm carousel orbit height
      const inCarousel = THREE.MathUtils.smoothstep(s, 0.42, 0.52);
      const baseZ = THREE.MathUtils.lerp(6.4, 8.15, inCarousel) + mobileZBoost;
      const swayX = Math.sin(s * Math.PI * 2.2) * 0.16 + pointer.x * 0.32;
      const swayY = THREE.MathUtils.lerp(0.0, 0.18, inCarousel) + pointer.y * 0.18;
      tmpPos.set(swayX, swayY, baseZ);
      tmpLook.set(0, 0, THREE.MathUtils.lerp(0, -0.55, inCarousel));
    } else if (s < 0.96) {
      // Act 4: Smooth dive through Architectural Singularity Gallery (-16 -> -25) into Brushed Tunnel (-31 -> -51)
      const ft = (s - 0.70) / 0.26;
      const eased = ft * ft * (3 - 2 * ft);
      const z = THREE.MathUtils.lerp(6.2, -50.8, eased);
      const swayX = Math.sin(ft * Math.PI * 2.0) * 0.16 + pointer.x * 0.22;
      const swayY = Math.cos(ft * Math.PI * 1.6) * 0.12 + pointer.y * 0.16;
      tmpPos.set(swayX, swayY, z);
      tmpLook.set(0, 0, z - 12.0);
    } else {
      // 0.96 -> 1.00: Seamless Golden Portal emerge back into Scene 1
      const lt = (s - 0.96) / 0.04;
      const easeOut = 1 - Math.pow(1 - lt, 3);
      tmpPos.set(
        pointer.x * 0.25 * easeOut,
        pointer.y * 0.18 * easeOut,
        THREE.MathUtils.lerp(8.8, 6.4, easeOut)
      );
      tmpLook.set(0, 0, 0);
    }

    const camLerp = 1 - Math.exp(-(s > 0.955 ? 14 : 9) * dt);
    camera.position.lerp(tmpPos, camLerp);
    camera.lookAt(tmpLook);

    // Dynamically tune atmospheric exponential fog per scene
    if (scene.fog instanceof THREE.FogExp2) {
      const inCore = THREE.MathUtils.smoothstep(s, 0.70, 0.78) * (1 - THREE.MathUtils.smoothstep(s, 0.85, 0.91));
      const inTunnel = THREE.MathUtils.smoothstep(s, 0.85, 0.91) * (1 - THREE.MathUtils.smoothstep(s, 0.955, 0.99));
      scene.fog.density = 0.008 + inCore * 0.022 + inTunnel * 0.032;
      scene.fog.color.copy(fogColorA).lerp(fogColorCore, inCore).lerp(fogColorTunnel, inTunnel);
    }

    if (flyGroupRef.current) {
      flyGroupRef.current.visible = s > 0.66 && s < 0.968;
    }

    if (coreMatRef.current) coreMatRef.current.uniforms.uTime.value += dt;
    if (auraMatRef.current) auraMatRef.current.uniforms.uTime.value += dt;
    if (portalMatRef.current) {
      portalMatRef.current.uniforms.uTime.value += dt;
      const surge = THREE.MathUtils.smoothstep(s, 0.90, 0.96);
      portalMatRef.current.uniforms.uIntensity.value = 0.95 + surge * 0.75;
    }

    if (coreGroupRef.current) {
      coreGroupRef.current.rotation.y = t * 0.28;
    }
    if (gimbalARef.current) {
      gimbalARef.current.rotation.x = t * 0.42;
      gimbalARef.current.rotation.y = t * 0.26;
    }
    if (gimbalBRef.current) {
      gimbalBRef.current.rotation.y = -t * 0.36;
      gimbalBRef.current.rotation.z = t * 0.22;
    }
    if (gimbalCRef.current) {
      gimbalCRef.current.rotation.x = -t * 0.18;
      gimbalCRef.current.rotation.z = -t * 0.31;
    }
    if (coreLightRef.current) {
      coreLightRef.current.intensity = 10 + Math.sin(t * 2.4) * 2.5;
    }
  });

  const galleryArchZ = useMemo(() => [-7.5, -5.0, -2.5, 0, 2.5, 5.0, 7.5], []);
  const tunnelRings = useMemo(() => Array.from({ length: 16 }, (_, i) => -30.5 - i * 1.65), []);
  const lightRails = useMemo(() => [0, 1, 2, 3, 4, 5, 6, 7], []);

  return (
    <group ref={flyGroupRef} visible={false}>
      {/* === SCENE 4A: ARCHITECTURAL SINGULARITY GALLERY (z = -22) === */}
      <group position={[0, 0, -22]}>
        {/* Sculpted Brushed-Titanium Octagonal Vault Ribs */}
        {galleryArchZ.map((rz, idx) => (
          <group key={rz} position={[0, 0, rz]} rotation={[0, 0, Math.PI / 8]}>
            <mesh>
              <torusGeometry args={[4.65, 0.055, 16, 8]} />
              <meshStandardMaterial
                color="#181c28"
                metalness={0.9}
                roughness={0.24}
                emissive={idx % 2 === 0 ? wireframeColor : "#0f172a"}
                emissiveIntensity={idx % 2 === 0 ? 0.32 : 0.12}
              />
            </mesh>
            {/* Inner hair-thin luminous accent ring */}
            <mesh>
              <torusGeometry args={[4.48, 0.012, 8, 8]} />
              <meshBasicMaterial
                color={idx % 2 === 0 ? "#818cf8" : "#38bdf8"}
                transparent
                opacity={0.42}
              />
            </mesh>
          </group>
        ))}

        {/* Precision Longitudinal Architectural Guide Rails running along Z depth */}
        {galleryRails.map((rail, i) => (
          <mesh key={i} position={[rail.x, rail.y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 16.5, 8]} />
            <meshStandardMaterial
              color="#334155"
              metalness={0.9}
              roughness={0.22}
              emissive={i % 2 === 0 ? "#6366f1" : "#38bdf8"}
              emissiveIntensity={0.35}
            />
          </mesh>
        ))}

        {/* Sculptural Obsidian-Amethyst Singularity & Gyroscopic Brushed Gimbals */}
        <group ref={coreGroupRef} position={[0, 0, -1.2]}>
          {/* Volumetric Soft Fresnel Corona Halo */}
          <mesh position={[0, 0, -0.1]}>
            <planeGeometry args={[6.4, 6.4]} />
            <shaderMaterial
              ref={auraMatRef}
              vertexShader={AURA_VERT}
              fragmentShader={AURA_FRAG}
              uniforms={auraUniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          {/* High-Res Smooth Iridescent Obsidian-Amethyst Singularity Core */}
          <mesh>
            <sphereGeometry args={[1.18, 64, 64]} />
            <shaderMaterial
              ref={coreMatRef}
              vertexShader={CORE_SINGULARITY_VERT}
              fragmentShader={CORE_SINGULARITY_FRAG}
              uniforms={coreUniforms}
            />
          </mesh>

          {/* Precision Machined Champagne-Gold Inner Gimbal */}
          <mesh ref={gimbalARef}>
            <torusGeometry args={[1.78, 0.036, 24, 96]} />
            <meshStandardMaterial
              color="#e8be66"
              metalness={0.95}
              roughness={0.14}
              emissive="#c48a24"
              emissiveIntensity={0.35}
            />
          </mesh>

          {/* Brushed Titanium Mid Gimbal */}
          <mesh ref={gimbalBRef}>
            <torusGeometry args={[2.18, 0.028, 24, 96]} />
            <meshStandardMaterial
              color="#94a3b8"
              metalness={0.96}
              roughness={0.16}
              emissive="#38bdf8"
              emissiveIntensity={0.28}
            />
          </mesh>

          {/* Outer Fine Architectural Horizon Ring */}
          <mesh ref={gimbalCRef}>
            <torusGeometry args={[2.62, 0.018, 20, 96]} />
            <meshStandardMaterial
              color="#cbd5e1"
              metalness={0.94}
              roughness={0.18}
              emissive="#a855f7"
              emissiveIntensity={0.35}
            />
          </mesh>

          <pointLight ref={coreLightRef} color={coreColor} intensity={11} distance={22} />
          <pointLight position={[2.2, 2.0, 2.5]} color="#f5d08a" intensity={6} distance={16} />
        </group>
      </group>

      {/* === SCENE 4B: BRUSHED-TITANIUM & WARM-GOLD ARCHITECTURAL TUNNEL (z = -30 to -57) === */}
      <group position={[0, 0, -43.5]}>
        {/* Brushed Gunmetal Architectural Bulkhead Shell */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[3.95, 3.95, 29, 48, 1, true]} />
          <meshStandardMaterial
            color="#151822"
            map={tunnelTextures?.map}
            bumpMap={tunnelTextures?.bumpMap}
            bumpScale={0.04}
            metalness={0.78}
            roughness={0.34}
            side={THREE.BackSide}
          />
        </mesh>

        {/* 16 Sculpted Bevelled Titanium & Champagne-Gold Tunnel Ribs */}
        {tunnelRings.map((zWorld, idx) => (
          <group key={idx} position={[0, 0, zWorld + 43.5]}>
            <mesh>
              <torusGeometry args={[3.78, 0.085, 20, 64]} />
              <meshStandardMaterial
                color={idx % 3 === 0 ? "#4a3b22" : "#252936"}
                metalness={0.94}
                roughness={0.18}
                emissive={idx % 3 === 0 ? tunnelLightColor : "#000000"}
                emissiveIntensity={idx % 3 === 0 ? 0.35 : 0}
              />
            </mesh>
            {/* Precision inner accent filament on alternating ribs */}
            {idx % 2 === 0 && (
              <mesh>
                <torusGeometry args={[3.68, 0.012, 12, 64]} />
                <meshBasicMaterial
                  color={idx % 4 === 0 ? tunnelLightColor : "#94a3b8"}
                  transparent
                  opacity={idx % 4 === 0 ? 0.65 : 0.25}
                />
              </mesh>
            )}
          </group>
        ))}

        {/* Recessed Slim Cove-Lighting Rails (refined, never chunky yellow bars) */}
        {lightRails.map((i) => {
          const a = (i / lightRails.length) * Math.PI * 2 + Math.PI / 8;
          const isWarm = i % 2 === 0;
          return (
            <mesh key={i} position={[Math.cos(a) * 3.82, Math.sin(a) * 3.82, 0]}>
              <boxGeometry args={[0.018, 0.018, 28]} />
              <meshBasicMaterial
                color={isWarm ? tunnelLightColor : "#64748b"}
                transparent
                opacity={isWarm ? 0.52 : 0.24}
              />
            </mesh>
          );
        })}

        {/* Atmospheric Studio Tunnel Key Lights */}
        <pointLight position={[0, 0, 7]} color="#e8be66" intensity={6.5} distance={20} />
        <pointLight position={[0, 0, -4]} color={tunnelLightColor} intensity={8.5} distance={22} />
        <pointLight position={[0, 0, -12]} color="#ffe9b3" intensity={13} distance={24} />

        {/* Volumetric Swirling Golden Portal Vortex at Tunnel Exit */}
        <mesh position={[0, 0, -14.2]}>
          <planeGeometry args={[7.8, 7.8]} />
          <shaderMaterial
            ref={portalMatRef}
            vertexShader={PORTAL_VORTEX_VERT}
            fragmentShader={PORTAL_VORTEX_FRAG}
            uniforms={portalUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
    </group>
  );
}
