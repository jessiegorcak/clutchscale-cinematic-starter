"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

interface SoundTrackProps {
  baseFreq?: number;
  scrollProgress?: number;
  label?: string;
}

export function SoundTrack({
  baseFreq = 110,
  scrollProgress = 0,
  label = "Sound",
}: SoundTrackProps) {
  const [enabled, setEnabled] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (!enabled) {
      if (gainRef.current && ctxRef.current) {
        gainRef.current.gain.setTargetAtTime(0, ctxRef.current.currentTime, 0.15);
      }
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!ctxRef.current) {
      const ctx = new AudioCtx();
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = "sine";
      osc1.frequency.value = baseFreq;
      osc2.type = "triangle";
      osc2.frequency.value = baseFreq * 1.498;

      filter.type = "lowpass";
      filter.frequency.value = 340;
      filter.Q.value = 1.2;

      gain.gain.value = 0;

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();

      ctxRef.current = ctx;
      filterRef.current = filter;
      gainRef.current = gain;
    }

    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume().catch(() => {});
    }
    if (gainRef.current) {
      gainRef.current.gain.setTargetAtTime(0.035, ctxRef.current.currentTime, 0.25);
    }
  }, [enabled, baseFreq]);

  useEffect(() => {
    if (enabled && filterRef.current && ctxRef.current) {
      const cutoff = 260 + Math.max(0, Math.min(1, scrollProgress)) * 680;
      filterRef.current.frequency.setTargetAtTime(cutoff, ctxRef.current.currentTime, 0.12);
    }
  }, [enabled, scrollProgress]);

  useEffect(() => {
    return () => {
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
      }
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => setEnabled((v) => !v)}
      aria-pressed={enabled}
      aria-label={enabled ? "Mute ambient soundtrack" : "Enable ambient soundtrack"}
      className={
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition " +
        (enabled
          ? "border-emerald-400/50 bg-emerald-400/15 text-emerald-200"
          : "border-white/15 bg-white/5 text-white/75 hover:border-white/30 hover:text-white")
      }
    >
      {enabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
      <span>{enabled ? label + " On" : label + " Off"}</span>
    </button>
  );
}
