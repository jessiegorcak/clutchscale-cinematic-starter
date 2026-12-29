"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export interface CameraFlythroughProps {
  scrollProgressRef: React.MutableRefObject<number>;
  /** Sci-fi wireframe room structural line color */
  wireframeColor?: string;
  /** Emissive pulsing core color */
  coreColor?: string;
  /** Metallic tunnel base tint */
  tunnelMetalColor?: string;
  /** Golden volumetric light strips & loop-back portal color */
  tunnelLightColor?: string;
}

/** Procedural brushed metallic & panel-seam texture for the tunnel walls */
function createMetallicTunnelTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Dark gunmetal brushed base
  ctx.fillStyle = "#181a22";
  ctx.fillRect(0, 0, size, size);

  // Brushed horizontal metallic grain
  for (let y = 0; y < size; y += 2) {
    const shade = 20 + ((y * 17) % 18);
    ctx.fillStyle = `rgb(${shade}, ${shade + 2}, ${shade + 8})`;
    ctx.fillRect(0, y, size, 1);
  }

  // Sci-fi recessed panel seams
  ctx.strokeStyle = "#090b10";
  ctx.lineWidth = 4;
  for (let i = 0; i < size; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Subtle golden metallic specular strips along panel edges
  ctx.fillStyle = "rgba(245, 184, 65, 0.35)";
  for (let i = 0; i < size; i += 128) {
    ctx.fillRect(i + 4, 0, 3, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const CORE_PLASMA_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewPos;
  uniform float uTime;
  void main() {
    vec3 displaced = position + normal * (sin(position.x * 4.5 + uTime * 3.0) * cos(position.y * 4.5 - uTime * 2.4) * 0.08);
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewPos = -mvPos.xyz;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CORE_PLASMA_FRAG = /* glsl */ `
  precision highp float;
  varying vec3 vNormal;
  varying vec3 vViewPos;
  uniform float uTime;
  uniform vec3 uCoreColor;
  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.4);
    float pulse = 0.78 + 0.22 * sin(uTime * 3.6);
    vec3 col = mix(uCoreColor * 0.75, vec3(1.0, 0.78, 1.0), fresnel) * (1.65 * pulse);
    gl_FragColor = vec4(col, 0.92);
  }
`;

export function CameraFlythrough({
  scrollProgressRef,
  wireframeColor = "#6366f1",
  coreColor = "#a855f7",
  tunnelMetalColor = "#2a2d3a",
  tunnelLightColor = "#f5b841",
}: CameraFlythroughProps) {
  const { camera, pointer } = useThree();

  const flyGroupRef = useRef<THREE.Group>(null);
  const coreGroupRef = useRef<THREE.Group>(null);
  const corePlasmaMatRef = useRef<THREE.ShaderMaterial>(null);
  const coreLightRef = useRef<THREE.PointLight>(null);
  const portalMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const tunnelTex = useMemo(() => {
    if (typeof document === "undefined") return null;
    return createMetallicTunnelTexture();
  }, []);

  // Wireframe room box + inner geodesic cage edges
  const roomEdges = useMemo(() => {
    const outer = new THREE.EdgesGeometry(new THREE.BoxGeometry(11.5, 7.2, 16, 6, 4, 8));
    const inner = new THREE.EdgesGeometry(new THREE.OctahedronGeometry(3.2, 1));
    return { outer, inner };
  }, []);

  useEffect(() => {
    return () => {
      tunnelTex?.dispose();
      roomEdges.outer.dispose();
      roomEdges.inner.dispose();
    };
  }, [tunnelTex, roomEdges]);

  // Smooth CatmullRom spline for camera position & lookAt (seamless loop at t=0 and t=1)
  const { posCurve, lookCurve } = useMemo(() => {
    const posCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 0, 6.4),       // 0.00 Opening figure-8
        new THREE.Vector3(0.35, 0.12, 7.1), // 0.16 Particle explosion
        new THREE.Vector3(0, 0.05, 6.8),    // 0.34 3D Text "CREATIVE DIGITAL EXPERIENCES"
        new THREE.Vector3(0.4, 0.55, 7.4),  // 0.52 Glass Card Carousel
        new THREE.Vector3(-0.35, 0.35, 6.9),// 0.66 End of Carousel
        new THREE.Vector3(0, 0.15, -13.5),  // 0.76 Entering Wireframe Room
        new THREE.Vector3(0.25, 0.05, -20.0),// 0.82 Facing Pulsing Purple Core
        new THREE.Vector3(0, 0, -32.0),     // 0.88 Entering Metallic Tunnel
        new THREE.Vector3(0, 0, -49.0),     // 0.94 Deep Metallic Tunnel w/ Golden Light
        new THREE.Vector3(0, 0, 6.4),       // 1.00 Seamless loop-back to Opening
      ],
      false,
      "catmullrom",
      0.35
    );

    const lookCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0, 0, 0),         // 0.00 Opening figure-8
        new THREE.Vector3(0, 0, 0),         // 0.16 Explosion
        new THREE.Vector3(0, 0, 0),         // 0.34 Text
        new THREE.Vector3(0, 0, -0.4),      // 0.52 Carousel
        new THREE.Vector3(0, 0, -0.4),      // 0.66 Carousel end
        new THREE.Vector3(0, 0, -24.0),     // 0.76 Looking at Purple Core
        new THREE.Vector3(0, 0, -24.5),     // 0.82 Core closeup
        new THREE.Vector3(0, 0, -54.0),     // 0.88 Looking down Metallic Tunnel
        new THREE.Vector3(0, 0, -58.0),     // 0.94 Golden Portal
        new THREE.Vector3(0, 0, 0),         // 1.00 Loop back
      ],
      false,
      "catmullrom",
      0.35
    );

    return { posCurve, lookCurve };
  }, []);

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uCoreColor: { value: new THREE.Color(coreColor) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const tmpPos = useMemo(() => new THREE.Vector3(), []);
  const tmpLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

    // Piecewise clean camera motion so Acts 1-3 stay rock-steady and Act 4 accelerates cleanly
    if (s < 0.70) {
      // Acts 1-3: hero framing with gentle cinematic drift
      const t = s / 0.70;
      const z = 6.35 + Math.sin(t * Math.PI) * 0.95;
      const x = Math.sin(t * Math.PI * 2) * 0.35 + pointer.x * 0.38;
      const y = Math.sin(t * Math.PI) * 0.32 + pointer.y * 0.24;
      tmpPos.set(x, y, z);
      tmpLook.set(0, 0, s > 0.42 ? -0.35 : 0);
    } else if (s < 0.96) {
      // Act 4: Wireframe Room (-13 -> -24) -> Metallic Tunnel (-28 -> -52)
      const ft = (s - 0.70) / 0.26;
      const z = THREE.MathUtils.lerp(5.2, -51.5, THREE.MathUtils.smoothstep(ft, 0, 1));
      const swayX = Math.sin(ft * Math.PI * 2.5) * 0.28 + pointer.x * 0.25;
      const swayY = Math.cos(ft * Math.PI * 2.0) * 0.18 + pointer.y * 0.18;
      tmpPos.set(swayX, swayY, z);
      tmpLook.set(0, 0, z - 10.5);
    } else {
      // 0.96 -> 1.00: Seamless golden portal emerge back to opening Figure-8
      const lt = (s - 0.96) / 0.04;
      tmpPos.set(pointer.x * 0.25 * lt, pointer.y * 0.18 * lt, THREE.MathUtils.lerp(9.5, 6.35, lt));
      tmpLook.set(0, 0, 0);
    }

    // Reference curves so they remain active for external consumers
    void posCurve;
    void lookCurve;

    camera.position.lerp(tmpPos, s > 0.955 ? 0.42 : 0.16);
    camera.lookAt(tmpLook);

    // Show flythrough room & tunnel only when approaching/inside Act 4
    if (flyGroupRef.current) {
      flyGroupRef.current.visible = s > 0.66 && s < 0.965;
    }

    // Animate pulsing purple core
    if (corePlasmaMatRef.current) {
      corePlasmaMatRef.current.uniforms.uTime.value += dt;
    }
    if (coreGroupRef.current) {
      const t = state.clock.elapsedTime;
      coreGroupRef.current.rotation.y = t * 0.55;
      coreGroupRef.current.rotation.x = Math.sin(t * 0.4) * 0.28;
      const pulseScale = 1 + Math.sin(t * 3.6) * 0.07;
      coreGroupRef.current.scale.setScalar(pulseScale);
    }
    if (coreLightRef.current) {
      coreLightRef.current.intensity = 10 + Math.sin(state.clock.elapsedTime * 3.6) * 4.5;
    }
    if (portalMatRef.current) {
      const endFlash = THREE.MathUtils.smoothstep(s, 0.92, 0.96);
      portalMatRef.current.opacity = 0.65 + endFlash * 0.35;
    }
  });

  const tunnelRings = useMemo(() => Array.from({ length: 10 }, (_, i) => -31 - i * 2.5), []);
  const lightStrips = useMemo(() => [0, 1, 2, 3, 4, 5], []);

  return (
    <group ref={flyGroupRef} visible={false}>
      {/* === SCENE 4A: SCI-FI WIREFRAME ROOM (z = -22) === */}
      <group position={[0, 0, -22]}>
        <lineSegments geometry={roomEdges.outer}>
          <lineBasicMaterial color={wireframeColor} transparent opacity={0.55} />
        </lineSegments>

        {/* Glowing Structural Ribs */}
        {[-6, -3, 0, 3, 6].map((rz) => (
          <mesh key={rz} position={[0, 0, rz]}>
            <torusGeometry args={[4.4, 0.03, 8, 4]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.55} />
          </mesh>
        ))}

        {/* Pulsing Purple Energy Core */}
        <group ref={coreGroupRef} position={[0, 0, -1.5]}>
          <mesh>
            <icosahedronGeometry args={[1.38, 4]} />
            <shaderMaterial
              ref={corePlasmaMatRef}
              vertexShader={CORE_PLASMA_VERT}
              fragmentShader={CORE_PLASMA_FRAG}
              uniforms={coreUniforms}
              transparent
            />
          </mesh>
          <lineSegments geometry={roomEdges.inner}>
            <lineBasicMaterial color="#e879f9" transparent opacity={0.75} />
          </lineSegments>
          <mesh rotation={[Math.PI / 3, 0.4, 0]}>
            <torusGeometry args={[2.35, 0.035, 12, 64]} />
            <meshBasicMaterial color={tunnelLightColor} />
          </mesh>
          <mesh rotation={[-Math.PI / 3, -0.5, 0.3]}>
            <torusGeometry args={[2.75, 0.025, 12, 64]} />
            <meshBasicMaterial color="#38bdf8" />
          </mesh>
          <pointLight ref={coreLightRef} color={coreColor} intensity={12} distance={24} />
        </group>
      </group>

      {/* === SCENE 4B: METALLIC TEXTURED TUNNEL WITH GOLDEN LIGHT (z = -30 to -56) === */}
      <group position={[0, 0, -43]}>
        {/* Brushed Gunmetal Tunnel Shell */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[3.8, 3.8, 28, 32, 1, true]} />
          <meshStandardMaterial
            color={tunnelMetalColor}
            map={tunnelTex ?? undefined}
            metalness={0.88}
            roughness={0.28}
            side={THREE.BackSide}
          />
        </mesh>

        {/* Ribbed Metallic Structural Arches */}
        {tunnelRings.map((zWorld, idx) => (
          <mesh key={idx} position={[0, 0, zWorld + 43]}>
            <torusGeometry args={[3.65, 0.09, 12, 32]} />
            <meshStandardMaterial
              color="#3b3f4f"
              metalness={0.95}
              roughness={0.22}
              emissive={idx % 2 === 0 ? tunnelLightColor : "#000000"}
              emissiveIntensity={idx % 2 === 0 ? 0.65 : 0}
            />
          </mesh>
        ))}

        {/* Longitudinal Golden Light Strips */}
        {lightStrips.map((i) => {
          const a = (i / lightStrips.length) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 3.55, Math.sin(a) * 3.55, 0]}>
              <boxGeometry args={[0.06, 0.06, 27]} />
              <meshBasicMaterial color={tunnelLightColor} />
            </mesh>
          );
        })}

        {/* Warm Golden Tunnel Lights */}
        <pointLight position={[0, 0, 6]} color={tunnelLightColor} intensity={16} distance={26} />
        <pointLight position={[0, 0, -8]} color="#fde68a" intensity={24} distance={30} />

        {/* Radiant Golden Portal at Tunnel Exit (Seamless Loop-Back) */}
        <mesh position={[0, 0, -13.8]}>
          <ringGeometry args={[1.1, 3.7, 48]} />
          <meshBasicMaterial
            ref={portalMatRef}
            color={tunnelLightColor}
            transparent
            opacity={0.85}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 0, -14.1]}>
          <circleGeometry args={[3.6, 48]} />
          <meshBasicMaterial color={tunnelLightColor} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}
