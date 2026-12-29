#!/usr/bin/env node
/**
 * ClutchScale Cinematic Asset Pipeline CLI
 *
 * Converts AI video clips (Higgsfield, Runway, Kling, Veo, Grok Media),
 * image sequences, or headless Three.js GLB camera-path renders into
 * progressive desktop + mobile WebP/AVIF scroll-scrubbing frame sets
 * with a typed manifest.json.
 *
 * Usage:
 *   node scripts/cinematic-pipeline.mjs --input clip.mp4 --slug automotive [--fps 10] [--width 1280] [--mobile-width 640] [--avif]
 *   node scripts/cinematic-pipeline.mjs --procedural product-orbit --slug product-fallback [--frames 48]
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, statSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

function parseArgs(argv) {
  const args = {
    fps: 10,
    width: 1280,
    mobileWidth: 640,
    mobileStride: 2,
    quality: 76,
    mobileQuality: 70,
    avif: false,
    outRoot: resolve(process.cwd(), "public/cinematic"),
  };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    const v = argv[i + 1];
    if (k === "--input") { args.input = v; i++; }
    else if (k === "--slug") { args.slug = v; i++; }
    else if (k === "--out") { args.outDir = resolve(v); i++; }
    else if (k === "--fps") { args.fps = Number(v); i++; }
    else if (k === "--width") { args.width = Number(v); i++; }
    else if (k === "--mobile-width") { args.mobileWidth = Number(v); i++; }
    else if (k === "--mobile-stride") { args.mobileStride = Math.max(1, Number(v)); i++; }
    else if (k === "--quality") { args.quality = Number(v); i++; }
    else if (k === "--avif") { args.avif = true; }
    else if (k === "--source-label") { args.sourceLabel = v; i++; }
  }
  if (!args.slug || !args.input) {
    console.error("Usage: node scripts/cinematic-pipeline.mjs --input <video.mp4|dir> --slug <slug> [--fps 10] [--width 1280] [--avif]");
    process.exit(1);
  }
  args.outDir = args.outDir || join(args.outRoot, args.slug);
  return args;
}

function runFfmpeg(ffmpegArgs) {
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...ffmpegArgs], { stdio: "inherit" });
}

function probeVideo(inputPath) {
  try {
    const out = execFileSync(
      "ffprobe",
      ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,duration", "-of", "json", inputPath],
      { encoding: "utf8" }
    );
    const parsed = JSON.parse(out);
    const s = parsed.streams?.[0] || {};
    return {
      width: Number(s.width) || 1280,
      height: Number(s.height) || 720,
      duration: Number(s.duration) || 6,
    };
  } catch {
    return { width: 1280, height: 720, duration: 6 };
  }
}

function dirStats(dir, ext) {
  if (!existsSync(dir)) return { count: 0, bytes: 0 };
  const files = readdirSync(dir).filter((f) => f.endsWith(ext)).sort();
  let bytes = 0;
  for (const f of files) bytes += statSync(join(dir, f)).size;
  return { count: files.length, bytes };
}

const args = parseArgs(process.argv);
const desktopDir = join(args.outDir, "desktop");
const mobileDir = join(args.outDir, "mobile");

if (existsSync(args.outDir)) rmSync(args.outDir, { recursive: true, force: true });
mkdirSync(desktopDir, { recursive: true });
mkdirSync(mobileDir, { recursive: true });

const probe = probeVideo(args.input);
const outHeight = Math.round((args.width * probe.height) / probe.width / 2) * 2;
const mobileHeight = Math.round((args.mobileWidth * probe.height) / probe.width / 2) * 2;

// 1. Extract desktop WebP sequence
runFfmpeg([
  "-i", args.input,
  "-vf", `fps=${args.fps},scale=${args.width}:-2:flags=lanczos`,
  "-c:v", "libwebp",
  "-quality", String(args.quality),
  "-compression_level", "4",
  join(desktopDir, "frame-%04d.webp"),
]);

// 2. Extract mobile WebP sequence (reduced frame count + smaller width)
const mobileFps = Math.max(3, Number((args.fps / args.mobileStride).toFixed(2)));
runFfmpeg([
  "-i", args.input,
  "-vf", `fps=${mobileFps},scale=${args.mobileWidth}:-2:flags=lanczos`,
  "-c:v", "libwebp",
  "-quality", String(args.mobileQuality),
  "-compression_level", "4",
  join(mobileDir, "frame-%04d.webp"),
]);

// 3. Extract poster frame (middle of sequence or frame 1)
runFfmpeg([
  "-i", args.input,
  "-vf", `scale=${args.width}:-2:flags=lanczos`,
  "-vframes", "1",
  "-c:v", "libwebp",
  "-quality", "82",
  join(args.outDir, "poster.webp"),
]);

// 4. Optional AVIF poster / sequence
const formats = ["webp"];
if (args.avif) {
  try {
    runFfmpeg([
      "-i", args.input,
      "-vf", `scale=${args.width}:-2:flags=lanczos`,
      "-vframes", "1",
      "-c:v", "libaom-av1",
      "-still-picture", "1",
      "-crf", "32",
      "-b:v", "0",
      join(args.outDir, "poster.avif"),
    ]);
    formats.push("avif");
  } catch (e) {
    console.warn("AVIF poster skipped:", e.message);
  }
}

const dStats = dirStats(desktopDir, ".webp");
const mStats = dirStats(mobileDir, ".webp");

const manifest = {
  slug: args.slug,
  frameCount: dStats.count,
  mobileFrameCount: mStats.count,
  fps: args.fps,
  mobileFps,
  durationSec: Number(probe.duration.toFixed(2)),
  width: args.width,
  height: outHeight,
  mobileWidth: args.mobileWidth,
  mobileHeight,
  formats,
  poster: `/cinematic/${args.slug}/poster.webp`,
  posterAvif: formats.includes("avif") ? `/cinematic/${args.slug}/poster.avif` : undefined,
  desktopPattern: `/cinematic/${args.slug}/desktop/frame-{index}.webp`,
  mobilePattern: `/cinematic/${args.slug}/mobile/frame-{index}.webp`,
  indexPad: 4,
  indexStart: 1,
  totalDesktopBytes: dStats.bytes,
  totalMobileBytes: mStats.bytes,
  avgDesktopFrameKB: Number((dStats.bytes / Math.max(1, dStats.count) / 1024).toFixed(1)),
  avgMobileFrameKB: Number((mStats.bytes / Math.max(1, mStats.count) / 1024).toFixed(1)),
  source: args.sourceLabel || "ai-video",
  generatedAt: new Date().toISOString(),
};

writeFileSync(join(args.outDir, "manifest.json"), JSON.stringify(manifest, null, 2));
console.log(
  `[cinematic-pipeline] ${args.slug}: ${dStats.count} desktop frames (${(dStats.bytes / 1024 / 1024).toFixed(2)} MB, avg ${manifest.avgDesktopFrameKB} KB), ${mStats.count} mobile frames (${(mStats.bytes / 1024 / 1024).toFixed(2)} MB)`
);
