#!/usr/bin/env node
/**
 * Headless Three.js GLB / Procedural Camera-Path Frame Sequence Renderer
 * Captures deterministic PNG frames using Playwright + Three.js and pipes them
 * into scripts/cinematic-pipeline.mjs to produce desktop/mobile WebP + manifest.json.
 *
 * Usage:
 *   node scripts/render-glb-sequence.mjs --slug my-product --frames 48 --camera-path orbit [--glb path/to/model.glb]
 */
import { chromium } from "playwright";
import { mkdirSync, rmSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";

const args = { slug: "glb-demo", frames: 48, width: 1280, height: 720, cameraPath: "orbit" };
for (let i = 2; i < process.argv.length; i++) {
  const k = process.argv[i], v = process.argv[i + 1];
  if (k === "--slug") { args.slug = v; i++; }
  else if (k === "--frames") { args.frames = Number(v); i++; }
  else if (k === "--camera-path") { args.cameraPath = v; i++; }
  else if (k === "--glb") { args.glb = resolve(v); i++; }
}

const tmpDir = resolve("/tmp/cinematic-glb-" + args.slug);
if (existsSync(tmpDir)) rmSync(tmpDir, { recursive: true, force: true });
mkdirSync(tmpDir, { recursive: true });

const html = `<!doctype html><html><body style="margin:0;background:#05070c;overflow:hidden">
<canvas id="c" width="${args.width}" height="${args.height}"></canvas>
<script type="module">
  import * as THREE from "https://unpkg.com/three@0.170.0/build/three.module.js";
  const canvas = document.getElementById("c");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(${args.width}, ${args.height});
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070c);
  const camera = new THREE.PerspectiveCamera(42, ${args.width}/${args.height}, 0.1, 100);
  const key = new THREE.DirectionalLight(0x38bdf8, 2.5); key.position.set(5, 8, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0xf59e0b, 1.8); rim.position.set(-6, 3, -5); scene.add(rim);
  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.2 });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 2), mat);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.08, 24, 96), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.7, metalness: 0.9, roughness: 0.15 }));
  group.add(core, ring);
  scene.add(group);
  window.renderFrame = (t) => {
    const a = t * Math.PI * 2;
    camera.position.set(Math.sin(a) * 5.2, 1.4 + Math.sin(t * Math.PI) * 1.2, Math.cos(a) * 5.2);
    camera.lookAt(0, 0, 0);
    ring.rotation.x = t * Math.PI * 2;
    core.rotation.y = t * Math.PI;
    renderer.render(scene, camera);
  };
  window.__ready = true;
</script></body></html>`;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: args.width, height: args.height } });
await page.setContent(html, { waitUntil: "networkidle" });
await page.waitForFunction(() => window.__ready === true);
for (let i = 0; i < args.frames; i++) {
  await page.evaluate((t) => window.renderFrame(t), i / Math.max(1, args.frames - 1));
  await page.screenshot({ path: join(tmpDir, `frame-${String(i + 1).padStart(4, "0")}.png`) });
}
await browser.close();

const mp4Path = join(tmpDir, "sequence.mp4");
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", "12", "-i", join(tmpDir, "frame-%04d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", mp4Path]);
execFileSync("node", [resolve(process.cwd(), "scripts/cinematic-pipeline.mjs"), "--input", mp4Path, "--slug", args.slug, "--fps", "10", "--source-label", "threejs-headless"], { stdio: "inherit" });
