"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface WebGLParticleAccentProps {
  initialMorph?: number;
  accent?: string;
}

export function WebGLParticleAccent({
  initialMorph = 0.25,
  accent = "#38bdf8",
}: WebGLParticleAccentProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const morphRef = useRef(initialMorph);
  const [morph, setMorph] = useState(initialMorph);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    morphRef.current = morph;
  }, [morph]);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setWebglOk(false);
      return;
    }

    const width = el.clientWidth || 640;
    const height = el.clientHeight || 380;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 5.2);

    const keyLight = new THREE.DirectionalLight(0x7dd3fc, 3);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf59e0b, 2.2);
    rimLight.position.set(-5, -2, -4);
    scene.add(rimLight);
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));

    const count = 1800;
    const brainPos = new Float32Array(count * 3);
    const spherePos = new Float32Array(count * 3);
    const livePos = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const rSphere = 1.62;
      const sx = rSphere * Math.sin(phi) * Math.cos(theta);
      const sy = rSphere * Math.sin(phi) * Math.sin(theta);
      const sz = rSphere * Math.cos(phi);
      spherePos[i * 3] = sx;
      spherePos[i * 3 + 1] = sy;
      spherePos[i * 3 + 2] = sz;

      const hemi = sx >= 0 ? 0.28 : -0.28;
      const fold = 1 + 0.18 * Math.sin(sy * 5.2) * Math.cos(sz * 4.6);
      brainPos[i * 3] = sx * 0.92 * fold + hemi;
      brainPos[i * 3 + 1] = sy * 0.78 * fold;
      brainPos[i * 3 + 2] = sz * 1.15 * fold;

      livePos[i * 3] = brainPos[i * 3];
      livePos[i * 3 + 1] = brainPos[i * 3 + 1];
      livePos[i * 3 + 2] = brainPos[i * 3 + 2];
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(livePos, 3));
    const pMat = new THREE.PointsMaterial({
      color: new THREE.Color(accent),
      size: 0.042,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
    });
    const points = new THREE.Points(pGeo, pMat);
    scene.add(points);

    const chromeGeo = new THREE.IcosahedronGeometry(1.38, 5);
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      metalness: 0.96,
      roughness: 0.08,
      transparent: true,
      opacity: 0.1,
    });
    const chromeSphere = new THREE.Mesh(chromeGeo, chromeMat);
    scene.add(chromeSphere);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();
      const m = morphRef.current;
      const attr = pGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < count; i++) {
        const idx = i * 3;
        const pulse = Math.sin(t * 2 + i * 0.07) * 0.03 * (1 - m);
        attr.array[idx] = brainPos[idx] + (spherePos[idx] - brainPos[idx]) * m + pulse;
        attr.array[idx + 1] = brainPos[idx + 1] + (spherePos[idx + 1] - brainPos[idx + 1]) * m;
        attr.array[idx + 2] = brainPos[idx + 2] + (spherePos[idx + 2] - brainPos[idx + 2]) * m;
      }
      attr.needsUpdate = true;

      points.rotation.y = t * 0.35;
      points.rotation.x = Math.sin(t * 0.4) * 0.15;
      chromeSphere.rotation.y = -t * 0.25;
      chromeMat.opacity = Math.max(0.06, m * 0.92);
      const scale = 0.55 + m * 0.48;
      chromeSphere.scale.setScalar(scale);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    const onResize = () => {
      if (!el) return;
      const w = el.clientWidth || 640;
      const h = el.clientHeight || 380;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      pGeo.dispose();
      pMat.dispose();
      chromeGeo.dispose();
      chromeMat.dispose();
      renderer.dispose();
    };
  }, [accent]);

  return (
    <div className="rounded-3xl border border-white/15 bg-[#060a12] p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-mono text-[11px] uppercase tracking-[0.24em]" style={{ color: accent }}>
            Real-Time Three.js WebGL Accent
          </div>
          <h3 className="mt-1 font-display text-2xl font-semibold text-white">
            Neural Particle Brain → Chrome Sphere
          </h3>
        </div>
        <div className="w-full max-w-xs">
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-wider text-white/60">
            <span>Particle Brain</span>
            <span style={{ color: accent }}>{Math.round(morph * 100) + "% Chrome"}</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(morph * 100)}
            aria-label="Morph particle brain into chrome sphere"
            onChange={(e) => setMorph(Number(e.target.value) / 100)}
            className="mt-1.5 w-full accent-sky-400"
          />
        </div>
      </div>

      <div
        ref={mountRef}
        className="mt-4 h-[340px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.12),#04070d_72%)]"
      >
        {!webglOk && (
          <div className="flex h-full items-center justify-center font-mono text-xs text-white/60">
            WebGL unavailable — hardware-accelerated particle morph active on supported GPUs.
          </div>
        )}
      </div>
    </div>
  );
}
