import type { ReactNode } from "react";

export function ChapterEyebrow({
  index,
  label,
  accent = "#38bdf8",
}: {
  index: string;
  label: string;
  accent?: string;
}) {
  return (
    <div className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.26em] text-white/75">
      <span
        className="inline-block h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: accent, boxShadow: "0 0 12px " + accent }}
      />
      <span className="text-white/45">{index}</span>
      <span>{label}</span>
    </div>
  );
}

export function DisplayHeadline({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h1
      className={
        "font-display font-semibold tracking-[-0.035em] leading-[0.94] text-white " +
        "text-[clamp(2.4rem,6.8vw,6rem)] " +
        className
      }
    >
      {children}
    </h1>
  );
}

export function EditorialSectionTitle({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2
      className={
        "font-display font-semibold tracking-[-0.03em] leading-[1.02] text-white " +
        "text-[clamp(1.85rem,4vw,3.5rem)] " +
        className
      }
    >
      {children}
    </h2>
  );
}

export function MetricStrip({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-white/10 bg-black/55 px-4 py-3 backdrop-blur-md"
        >
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
            {item.label}
          </div>
          <div className="mt-1 font-display text-lg font-semibold text-white sm:text-xl">
            {item.value}
          </div>
        </div>
      ))}
    </div>
  );
}
