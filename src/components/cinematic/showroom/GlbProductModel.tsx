"use client";

import React, { Suspense, useEffect, useMemo } from "react";
import * as THREE from "three";
import { useGLTF } from "@react-three/drei";
import type { GLTFLoader } from "three-stdlib";
import type { ShowroomProduct, ShowroomVariant } from "./types";

/**
 * Minimal GLTFLoader plugin that surfaces KHR_materials_variants.
 * three r170 does not ship this extension, so we load every mapped material and
 * attach { variantName -> material } tables to each mesh's userData.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
class MaterialsVariantsPlugin {
  name = "KHR_materials_variants";
  parser: any;
  constructor(parser: any) {
    this.parser = parser;
  }
  async afterRoot(gltf: any) {
    const parser = this.parser;
    const def = parser.json.extensions?.KHR_materials_variants;
    if (!def) return;
    const variantNames: string[] = (def.variants || []).map((v: { name: string }) => v.name);
    const jobs: Promise<void>[] = [];
    gltf.scene.traverse((obj: THREE.Object3D) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      const assoc = parser.associations.get(mesh);
      if (!assoc || assoc.meshes === undefined) return;
      const primDef = parser.json.meshes[assoc.meshes]?.primitives?.[assoc.primitives ?? 0];
      const mappings = primDef?.extensions?.KHR_materials_variants?.mappings;
      if (!mappings) return;
      const table: Record<string, THREE.Material> = {};
      for (const mapping of mappings) {
        jobs.push(
          parser.getDependency("material", mapping.material).then((mat: THREE.Material) => {
            for (const vi of mapping.variants) {
              const name = variantNames[vi];
              if (name) table[name] = mat;
            }
          })
        );
      }
      mesh.userData.showroomVariantTable = table;
    });
    await Promise.all(jobs);
    gltf.userData.showroomVariants = variantNames;
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export function extendWithMaterialsVariants(loader: GLTFLoader) {
  loader.register((parser) => new MaterialsVariantsPlugin(parser) as never);
}

interface PreparedModel {
  root: THREE.Group;
  size: THREE.Vector3;
}

function prepareModel(scene: THREE.Group, product: ShowroomProduct): PreparedModel {
  const root = scene.clone(true);
  // Clone materials so per-instance variant recolours never leak between products.
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const cloneMat = (m: THREE.Material) => (m && typeof m.clone === "function" ? m.clone() : m);
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(cloneMat) : cloneMat(mesh.material);
  });
  // Object3D.clone() JSON-copies userData, which turns the variant Materials into plain
  // objects. Re-link the tables from the source scene and clone the real Materials.
  const srcNodes: THREE.Object3D[] = [];
  const dstNodes: THREE.Object3D[] = [];
  scene.traverse((o) => srcNodes.push(o));
  root.traverse((o) => dstNodes.push(o));
  srcNodes.forEach((src, i) => {
    const table = src.userData.showroomVariantTable as Record<string, THREE.Material> | undefined;
    const dst = dstNodes[i];
    if (!table || !dst) {
      if (dst) delete dst.userData.showroomVariantTable;
      return;
    }
    const clonedTable: Record<string, THREE.Material> = {};
    for (const [k, m] of Object.entries(table)) clonedTable[k] = m.clone();
    dst.userData.showroomVariantTable = clonedTable;
  });

  const orient = new THREE.Group();
  const rot = product.modelRotation ?? [0, 0, 0];
  root.rotation.set(rot[0], rot[1], rot[2]);
  orient.add(root);
  orient.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(orient);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const target = product.modelSize ?? 1.0;
  const s = target / maxDim;
  orient.scale.setScalar(s);
  orient.position.set(-center.x * s, -box.min.y * s, -center.z * s);

  const wrapper = new THREE.Group();
  wrapper.add(orient);
  wrapper.updateMatrixWorld(true);
  return { root: wrapper, size: size.multiplyScalar(s) };
}

function applyVariant(root: THREE.Object3D, product: ShowroomProduct, variant: ShowroomVariant) {
  const khrName = product.materialVariants?.[variant.id];
  const recolor = product.variantMaterials?.[variant.id];
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const table = mesh.userData.showroomVariantTable as Record<string, THREE.Material> | undefined;
    if (table && khrName && table[khrName]) {
      mesh.material = table[khrName];
    }
    if (recolor) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        const std = m as THREE.MeshStandardMaterial;
        const rule = recolor[std.name];
        if (!rule) continue;
        if (rule.color && std.color) std.color.set(rule.color);
        if (rule.roughness !== undefined) std.roughness = rule.roughness;
        if (rule.metalness !== undefined) std.metalness = rule.metalness;
        if (rule.tintTexture && std.map) {
          // Multiply the authored base-colour texture by a tint (used for recoloured colourways).
          std.color.set(rule.tintTexture);
        }
        std.needsUpdate = true;
      }
    }
  });
}

function GlbInner({ url, product, variant }: { url: string; product: ShowroomProduct; variant: ShowroomVariant }) {
  const gltf = useGLTF(url, true, true, extendWithMaterialsVariants);
  const prepared = useMemo(() => prepareModel(gltf.scene, product), [gltf.scene, product]);

  useEffect(() => {
    applyVariant(prepared.root, product, variant);
  }, [prepared, product, variant]);

  return <primitive object={prepared.root} />;
}

function LoadingPlaceholder() {
  // Intentionally empty: never show stand-in geometry while the real model streams in.
  return null;
}

export function GlbProductModel({
  product,
  variant,
  isLowTier,
}: {
  product: ShowroomProduct;
  variant: ShowroomVariant;
  isLowTier?: boolean;
}) {
  const lod = isLowTier
    ? product.lodUrls?.medium || product.lodUrls?.low || product.glbUrl
    : product.lodUrls?.high || product.glbUrl;
  if (!lod) return null;
  const scale = product.scale ?? 1;
  return (
    <group scale={scale}>
      <Suspense fallback={<LoadingPlaceholder />}>
        <GlbInner url={lod} product={product} variant={variant} />
      </Suspense>
    </group>
  );
}

export function preloadShowroomModels(products: ShowroomProduct[]) {
  for (const p of products) {
    const urls = new Set([p.glbUrl, p.lodUrls?.high, p.lodUrls?.medium].filter(Boolean) as string[]);
    urls.forEach((u) => useGLTF.preload(u, true, true, extendWithMaterialsVariants));
  }
}
