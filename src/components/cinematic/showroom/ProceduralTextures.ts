"use client";

import * as THREE from "three";

export interface ConcreteTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates a photoreal architectural board-formed concrete texture set
 * procedurally on an offscreen HTML5 canvas (zero network dependency, instant load).
 */
export function createArchitecturalConcreteTextures(
  variant: "gallery-wall" | "garage-floor" | "oak-floor" = "gallery-wall"
): ConcreteTextureSet {
  const size = 1024;
  const colorCanvas = document.createElement("canvas");
  const bumpCanvas = document.createElement("canvas");
  const roughCanvas = document.createElement("canvas");
  colorCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const cCtx = colorCanvas.getContext("2d")!;
  const bCtx = bumpCanvas.getContext("2d")!;
  const rCtx = roughCanvas.getContext("2d")!;

  // Deterministic PRNG so textures look crisp and identical across renders
  let seed = variant === "gallery-wall" ? 1337 : variant === "garage-floor" ? 4201 : 7891;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  if (variant === "gallery-wall") {
    // Base architectural concrete gray
    cCtx.fillStyle = "#5c6066";
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#c8c8c8";
    rCtx.fillRect(0, 0, size, size);

    // Subtle tonal clouding (poured concrete mottling)
    for (let i = 0; i < 420; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = 30 + rand() * 140;
      const v = Math.floor(76 + rand() * 42);
      const grad = cCtx.createRadialGradient(x, y, 2, x, y, r);
      grad.addColorStop(0, `rgba(${v},${v + 2},${v + 4},0.11)`);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      cCtx.fillStyle = grad;
      cCtx.fillRect(x - r, y - r, r * 2, r * 2);

      const rv = Math.floor(165 + rand() * 70);
      const rGrad = rCtx.createRadialGradient(x, y, 2, x, y, r);
      rGrad.addColorStop(0, `rgba(${rv},${rv},${rv},0.16)`);
      rGrad.addColorStop(1, "rgba(0,0,0,0)");
      rCtx.fillStyle = rGrad;
      rCtx.fillRect(x - r, y - r, r * 2, r * 2);
    }

    // Horizontal architectural formwork panel seams
    const panelRows = 4;
    const rowH = size / panelRows;
    for (let row = 0; row < panelRows; row++) {
      const y = Math.round(row * rowH);
      cCtx.fillStyle = "rgba(25,28,32,0.45)";
      cCtx.fillRect(0, y, size, 2);
      cCtx.fillStyle = "rgba(180,185,192,0.14)";
      cCtx.fillRect(0, y + 2, size, 1);

      bCtx.fillStyle = "#353535";
      bCtx.fillRect(0, y, size, 3);
    }

    // Vertical panel joints & recessed architectural tie-rod cones
    const cols = 4;
    const colW = size / cols;
    for (let col = 0; col < cols; col++) {
      const x = Math.round(col * colW);
      cCtx.fillStyle = "rgba(25,28,32,0.32)";
      cCtx.fillRect(x, 0, 2, size);
      bCtx.fillStyle = "#484848";
      bCtx.fillRect(x, 0, 2, size);

      for (let row = 0; row < panelRows; row++) {
        const cx = x + colW * 0.5;
        const cy = row * rowH + rowH * 0.5;
        // Tie-rod dimple
        cCtx.beginPath();
        cCtx.arc(cx, cy, 5.5, 0, Math.PI * 2);
        cCtx.fillStyle = "rgba(22,24,28,0.52)";
        cCtx.fill();
        cCtx.beginPath();
        cCtx.arc(cx - 1, cy - 1, 4.2, 0, Math.PI * 2);
        cCtx.fillStyle = "rgba(74,78,84,0.65)";
        cCtx.fill();

        bCtx.beginPath();
        bCtx.arc(cx, cy, 6, 0, Math.PI * 2);
        bCtx.fillStyle = "#222222";
        bCtx.fill();
      }
    }

    // Fine mineral aggregate micro-grain
    for (let i = 0; i < 14000; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const shade = rand() > 0.5 ? 210 : 30;
      const alpha = 0.04 + rand() * 0.08;
      cCtx.fillStyle = `rgba(${shade},${shade},${shade},${alpha})`;
      cCtx.fillRect(x, y, 1.5, 1.5);
      const bv = Math.floor(95 + rand() * 65);
      bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
      bCtx.fillRect(x, y, 1.5, 1.5);
    }
  } else if (variant === "garage-floor") {
    cCtx.fillStyle = "#1b1e24";
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#484848";
    rCtx.fillRect(0, 0, size, size);

    // Subtle epoxy floor grid joints
    cCtx.strokeStyle = "rgba(255,255,255,0.06)";
    cCtx.lineWidth = 2;
    const step = size / 4;
    for (let i = 0; i <= 4; i++) {
      cCtx.beginPath();
      cCtx.moveTo(i * step, 0);
      cCtx.lineTo(i * step, size);
      cCtx.stroke();
      cCtx.beginPath();
      cCtx.moveTo(0, i * step);
      cCtx.lineTo(size, i * step);
      cCtx.stroke();
    }
    for (let i = 0; i < 5000; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const v = Math.floor(20 + rand() * 45);
      cCtx.fillStyle = `rgba(${v},${v + 4},${v + 8},0.18)`;
      cCtx.fillRect(x, y, 2, 2);
    }
  } else {
    // Warm architectural oak floorboards
    cCtx.fillStyle = "#8c6d4f";
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = "#a8a8a8";
    rCtx.fillRect(0, 0, size, size);

    const planks = 8;
    const plankH = size / planks;
    for (let p = 0; p < planks; p++) {
      const y = p * plankH;
      const tone = Math.floor(118 + rand() * 34);
      cCtx.fillStyle = `rgb(${tone + 18},${tone - 4},${tone - 32})`;
      cCtx.fillRect(0, y, size, plankH - 2);

      // Wood grain streaks
      for (let g = 0; g < 36; g++) {
        const gy = y + rand() * (plankH - 3);
        cCtx.fillStyle = `rgba(55,36,20,${0.06 + rand() * 0.1})`;
        cCtx.fillRect(0, gy, size, 1 + rand() * 2);
      }

      // Plank seam
      cCtx.fillStyle = "rgba(38,24,12,0.55)";
      cCtx.fillRect(0, y + plankH - 2, size, 2);
      bCtx.fillStyle = "#333333";
      bCtx.fillRect(0, y + plankH - 2, size, 2);
    }
  }

  const configure = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    if (isColor) {
      tex.colorSpace = THREE.SRGBColorSpace;
    }
    tex.needsUpdate = true;
    return tex;
  };

  const map = configure(colorCanvas, true);
  const bumpMap = configure(bumpCanvas, false);
  const roughnessMap = configure(roughCanvas, false);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}
