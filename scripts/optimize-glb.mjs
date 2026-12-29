#!/usr/bin/env node
/**
 * ClutchScale SpatialShowroom — Product-to-3D GLB Optimizer & LOD Generator
 *
 * Usage:
 *   node scripts/optimize-glb.mjs --input raw-product.glb --out public/models/aero-01 --slug aero-01 --lods
 *   node scripts/optimize-glb.mjs --input raw-product.glb --validate-only
 *
 * Pipeline:
 *   1. Inspects & validates mesh count, triangle count, bounding box, textures, and file size.
 *   2. Deduplicates, prunes unused nodes/materials, welds vertices, quantizes attributes,
 *      and applies Meshopt compression (EXT_meshopt_compression).
 *   3. Optionally generates high / medium (50%) / low (20%) LOD GLBs using MeshoptSimplifier.
 *   4. Emits <slug>.showroom.json manifest ready for SpatialShowroom's products[] config.
 */

import fs from "node:fs";
import path from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { dedup, prune, weld, quantize, simplify, meshopt, textureCompress } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";

function parseArgs(argv) {
  const args = { input: "", out: "", slug: "", lods: false, validateOnly: false, maxTrisWarn: 100000, webp: false, textureSize: 2048, quality: 86, dropNodes: [] };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--input" || a === "-i") args.input = argv[++i] || "";
    else if (a === "--out" || a === "-o") args.out = argv[++i] || "";
    else if (a === "--slug" || a === "-s") args.slug = argv[++i] || "";
    else if (a === "--lods") args.lods = true;
    else if (a === "--validate-only") args.validateOnly = true;
    else if (a === "--webp") args.webp = true;
    else if (a === "--texture-size") args.textureSize = Number(argv[++i]) || 2048;
    else if (a === "--quality") args.quality = Number(argv[++i]) || 86;
    else if (a === "--drop-node") args.dropNodes.push(argv[++i] || "");
    else if (a === "--help" || a === "-h") {
      console.log(
        "Usage: node scripts/optimize-glb.mjs --input <file.glb> [--out <dir>] [--slug <name>] [--lods] [--validate-only] [--webp] [--texture-size <px>] [--quality <1-100>] [--drop-node <name>]"
      );
      process.exit(0);
    }
  }
  return args;
}

function inspectDocument(doc) {
  const root = doc.getRoot();
  const meshes = root.listMeshes();
  const materials = root.listMaterials();
  const textures = root.listTextures();
  let triangles = 0;
  let primitives = 0;
  for (const mesh of meshes) {
    for (const prim of mesh.listPrimitives()) {
      primitives++;
      const indices = prim.getIndices();
      if (indices) {
        triangles += Math.floor(indices.getCount() / 3);
      } else {
        const pos = prim.getAttribute("POSITION");
        if (pos) triangles += Math.floor(pos.getCount() / 3);
      }
    }
  }
  return {
    meshes: meshes.length,
    primitives,
    materials: materials.length,
    textures: textures.length,
    triangles,
  };
}

async function preprocess(doc, args, textureSize) {
  // Optional: remove named nodes (e.g. dangling cables, brand plates) before optimization.
  if (args.dropNodes.length) {
    for (const node of doc.getRoot().listNodes()) {
      if (args.dropNodes.includes(node.getName())) node.dispose();
    }
    await doc.transform(prune());
  }
  if (args.webp) {
    const sharp = (await import("sharp")).default;
    await doc.transform(
      textureCompress({ encoder: sharp, targetFormat: "webp", resize: [textureSize, textureSize], quality: args.quality })
    );
  }
}

async function main() {
  const args = parseArgs(process.argv);
  if (!args.input) {
    console.error("Error: --input <file.glb> is required.");
    process.exit(1);
  }
  const inputPath = path.resolve(args.input);
  if (!fs.existsSync(inputPath)) {
    console.error("Error: input file not found:", inputPath);
    process.exit(1);
  }

  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);

  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    "meshopt.decoder": MeshoptDecoder,
    "meshopt.encoder": MeshoptEncoder,
  });

  const inputBytes = fs.statSync(inputPath).size;
  const doc = await io.read(inputPath);
  const before = inspectDocument(doc);

  const warnings = [];
  if (before.triangles > args.maxTrisWarn) {
    warnings.push(`High triangle count (${before.triangles.toLocaleString()} tris). Recommend --lods or Blender decimation to <50k hero / <15k mobile.`);
  }
  if (before.meshes === 0) {
    warnings.push("Document contains 0 meshes.");
  }

  if (args.validateOnly) {
    console.log(JSON.stringify({ ok: before.meshes > 0, input: inputPath, bytes: inputBytes, stats: before, warnings }, null, 2));
    process.exit(before.meshes > 0 ? 0 : 1);
  }

  const slug = args.slug || path.basename(inputPath, path.extname(inputPath)).toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  const outDir = path.resolve(args.out || path.dirname(inputPath));
  fs.mkdirSync(outDir, { recursive: true });

  // Base optimization pass
  await doc.transform(
    dedup(),
    prune(),
    weld({ tolerance: 0.0001 }),
    quantize(),
    meshopt({ encoder: MeshoptEncoder, level: "medium" })
  );
  await preprocess(doc, args, args.textureSize);

  const highName = args.lods ? `${slug}.high.glb` : `${slug}.optimized.glb`;
  const highPath = path.join(outDir, highName);
  await io.write(highPath, doc);
  const highBytes = fs.statSync(highPath).size;
  const highStats = inspectDocument(doc);

  const outputs = {
    high: { file: highName, bytes: highBytes, triangles: highStats.triangles },
  };

  if (args.lods) {
    // Medium LOD (50% target)
    const medDoc = await io.read(inputPath);
    await medDoc.transform(
      dedup(),
      prune(),
      weld({ tolerance: 0.0005 }),
      simplify({ simplifier: MeshoptSimplifier, ratio: 0.5, error: 0.005 }),
      quantize(),
      meshopt({ encoder: MeshoptEncoder, level: "medium" })
    );
    await preprocess(medDoc, args, Math.min(args.textureSize, 2048));
    const medName = `${slug}.medium.glb`;
    const medPath = path.join(outDir, medName);
    await io.write(medPath, medDoc);
    outputs.medium = { file: medName, bytes: fs.statSync(medPath).size, triangles: inspectDocument(medDoc).triangles };

    // Low LOD (20% target for mobile)
    const lowDoc = await io.read(inputPath);
    await lowDoc.transform(
      dedup(),
      prune(),
      weld({ tolerance: 0.001 }),
      simplify({ simplifier: MeshoptSimplifier, ratio: 0.2, error: 0.015 }),
      quantize(),
      meshopt({ encoder: MeshoptEncoder, level: "medium" })
    );
    await preprocess(lowDoc, args, Math.min(args.textureSize, 1024));
    const lowName = `${slug}.low.glb`;
    const lowPath = path.join(outDir, lowName);
    await io.write(lowPath, lowDoc);
    outputs.low = { file: lowName, bytes: fs.statSync(lowPath).size, triangles: inspectDocument(lowDoc).triangles };
  }

  // Emit SpatialShowroom manifest
  const publicPrefix = outDir.includes("/public/")
    ? "/" + outDir.split("/public/")[1].replace(/^\//, "")
    : "/models/" + slug;

  const manifest = {
    slug,
    generatedAt: new Date().toISOString(),
    sourceBytes: inputBytes,
    sourceStats: before,
    outputs,
    warnings,
    showroomSnippet: {
      glbUrl: `${publicPrefix}/${highName}`,
      ...(args.lods
        ? {
            lodUrls: {
              high: `${publicPrefix}/${slug}.high.glb`,
              medium: `${publicPrefix}/${slug}.medium.glb`,
              low: `${publicPrefix}/${slug}.low.glb`,
            },
          }
        : {}),
    },
  };

  const manifestPath = path.join(outDir, `${slug}.showroom.json`);
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  console.log(JSON.stringify({ ok: true, manifestPath, ...manifest }, null, 2));
}

main().catch((err) => {
  console.error("optimize-glb failed:", err);
  process.exit(1);
});
