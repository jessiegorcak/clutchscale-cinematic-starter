"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import type { CompareVehicle } from "./types";
import { calculateMonthlyFinance } from "./sequenceMath";

export function CompareAndCalculator({
  vehicles,
  accent = "#f59e0b",
  onPreApprove,
}: {
  vehicles: CompareVehicle[];
  accent?: string;
  onPreApprove: (vehicle: CompareVehicle, monthlyPayment: number) => void;
}) {
  const [leftId, setLeftId] = useState(vehicles[0]?.id || "");
  const [rightId, setRightId] = useState(vehicles[1]?.id || vehicles[0]?.id || "");

  const left = vehicles.find((v) => v.id === leftId) || vehicles[0];
  const right = vehicles.find((v) => v.id === rightId) || vehicles[1] || vehicles[0];

  const [selectedCalcId, setSelectedCalcId] = useState(vehicles[0]?.id || "");
  const calcVehicle = vehicles.find((v) => v.id === selectedCalcId) || vehicles[0];

  const [downPayment, setDownPayment] = useState(Math.round(calcVehicle.price * 0.15));
  const [apr, setApr] = useState(5.9);
  const [term, setTerm] = useState(60);

  const finance = calculateMonthlyFinance({
    price: calcVehicle.price,
    downPayment: Math.min(downPayment, calcVehicle.price),
    aprPercent: apr,
    termMonths: term,
  });

  const rows: { label: string; a: string; b: string }[] = [
    { label: "MSRP", a: "$" + left.price.toLocaleString(), b: "$" + right.price.toLocaleString() },
    { label: "Horsepower", a: left.horsepower + " HP", b: right.horsepower + " HP" },
    { label: "0–60 mph", a: left.zeroToSixty, b: right.zeroToSixty },
    { label: "Top Speed", a: left.topSpeed, b: right.topSpeed },
    { label: "Drivetrain", a: left.drivetrain, b: right.drivetrain },
    { label: "Powertrain", a: left.rangeOrFuel, b: right.rangeOrFuel },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="rounded-3xl border border-white/15 bg-[#080c15] p-6 lg:col-span-7">
        <div className="font-mono text-[11px] uppercase tracking-[0.24em]" style={{ color: accent }}>
          Head-to-Head Spec Matrix
        </div>
        <h3 className="mt-1 font-display text-2xl font-semibold text-white">Pick Two to Compare</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <select
            aria-label="Select first vehicle"
            value={left.id}
            onChange={(e) => setLeftId(e.target.value)}
            className="rounded-xl border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white"
          >
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name + " ($" + v.price.toLocaleString() + ")"}
              </option>
            ))}
          </select>
          <select
            aria-label="Select second vehicle"
            value={right.id}
            onChange={(e) => setRightId(e.target.value)}
            className="rounded-xl border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white"
          >
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name + " ($" + v.price.toLocaleString() + ")"}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 divide-y divide-white/10 rounded-2xl border border-white/10 bg-black/40">
          {rows.map((row) => (
            <div key={row.label} className="grid grid-cols-3 items-center px-4 py-3 text-xs sm:text-sm">
              <div className="font-mono text-[11px] uppercase tracking-wider text-white/50">{row.label}</div>
              <div className="font-semibold text-white">{row.a}</div>
              <div className="font-semibold text-white/85">{row.b}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-3xl border border-white/15 bg-[#080c15] p-6 lg:col-span-5">
        <div className="font-mono text-[11px] uppercase tracking-[0.24em]" style={{ color: accent }}>
          Instant Payment Estimator
        </div>
        <h3 className="mt-1 font-display text-2xl font-semibold text-white">Finance Calculator</h3>

        <div className="mt-4">
          <label className="font-mono text-[10px] uppercase tracking-wider text-white/55">Vehicle</label>
          <select
            aria-label="Finance vehicle"
            value={calcVehicle.id}
            onChange={(e) => {
              const next = vehicles.find((v) => v.id === e.target.value) || vehicles[0];
              setSelectedCalcId(next.id);
              setDownPayment(Math.round(next.price * 0.15));
            }}
            className="mt-1 w-full rounded-xl border border-white/15 bg-black/70 px-3.5 py-2.5 text-sm text-white"
          >
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name + " — $" + v.price.toLocaleString()}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <div className="flex justify-between text-xs text-white/75">
              <span>Down Payment</span>
              <span className="font-mono font-semibold text-white">{"$" + downPayment.toLocaleString()}</span>
            </div>
            <input
              type="range"
              min={0}
              max={Math.round(calcVehicle.price * 0.6)}
              step={2500}
              value={Math.min(downPayment, Math.round(calcVehicle.price * 0.6))}
              onChange={(e) => setDownPayment(Number(e.target.value))}
              className="mt-1.5 w-full accent-amber-400"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-white/75">
              <span>APR</span>
              <span className="font-mono font-semibold text-white">{apr.toFixed(1) + "%"}</span>
            </div>
            <input
              type="range"
              min={1.9}
              max={11.9}
              step={0.2}
              value={apr}
              onChange={(e) => setApr(Number(e.target.value))}
              className="mt-1.5 w-full accent-amber-400"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs text-white/75">
              <span>Term</span>
              <span className="font-mono font-semibold text-white">{term + " months"}</span>
            </div>
            <div className="mt-1.5 grid grid-cols-4 gap-2">
              {[36, 48, 60, 72].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setTerm(m)}
                  className={
                    "rounded-lg border py-1.5 font-mono text-xs transition " +
                    (term === m
                      ? "border-amber-400 bg-amber-400/20 text-amber-200"
                      : "border-white/15 bg-white/5 text-white/65 hover:border-white/30")
                  }
                >
                  {m + "m"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-white/15 bg-black/60 p-4">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
            Estimated Monthly Payment
          </div>
          <div className="mt-1 font-display text-3xl font-semibold text-white">
            {"$" + finance.monthlyPayment.toLocaleString()}
            <span className="text-sm font-normal text-white/50"> / mo</span>
          </div>
          <div className="mt-2 flex justify-between text-xs text-white/55">
            <span>{"Financed: $" + finance.principal.toLocaleString()}</span>
            <span>{"Est. Interest: $" + finance.totalInterest.toLocaleString()}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onPreApprove(calcVehicle, finance.monthlyPayment)}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-black transition hover:opacity-90"
          style={{ backgroundColor: accent }}
        >
          <Check className="h-4 w-4" />
          <span>Get Pre-Approved in 60 Seconds</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
