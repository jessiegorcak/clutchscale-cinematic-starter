import { readFileSync, writeFileSync, existsSync } from "node:fs";
import type { LeadRecord, LeadSubmissionPayload } from "@/components/cinematic/types";

const STORE_PATH = "/tmp/clutchscale-cinematic-leads.json";

const SEED_LEADS: LeadRecord[] = [
  {
    id: "lead_seed_1",
    demoSlug: "detailing",
    name: "Marcus Vance",
    email: "marcus@vancecapital.ca",
    phone: "+1 (604) 555-0148",
    service: "5-Year Obsidian Ceramic + Paint Correction",
    preferredDate: "2026-12-30",
    preferredTime: "10:00 AM",
    vehicleOrUnit: "2025 Porsche 911 GT3",
    createdAt: "2026-12-29T09:14:00.000Z",
    smsPreview: "Obsidian Ceramic Studio: Confirmed for Marcus Vance (2025 Porsche 911 GT3) on Dec 30 at 10:00 AM.",
    forwardedToMasterBrain: false,
    status: "confirmed",
  },
  {
    id: "lead_seed_2",
    demoSlug: "detailing",
    name: "Elena Rostova",
    email: "elena@rostovadesign.com",
    phone: "+1 (778) 555-0192",
    service: "Full Front PPF + Interior Ceramic",
    preferredDate: "2026-12-31",
    preferredTime: "1:30 PM",
    vehicleOrUnit: "2026 Aston Martin Vantage",
    createdAt: "2026-12-29T10:02:00.000Z",
    smsPreview: "Obsidian Ceramic Studio: Confirmed for Elena Rostova (2026 Aston Martin Vantage) on Dec 31 at 1:30 PM.",
    forwardedToMasterBrain: false,
    status: "new",
  },
];

function readStore(): LeadRecord[] {
  try {
    if (!existsSync(STORE_PATH)) return [...SEED_LEADS];
    const parsed = JSON.parse(readFileSync(STORE_PATH, "utf8"));
    return Array.isArray(parsed) ? parsed : [...SEED_LEADS];
  } catch {
    return [...SEED_LEADS];
  }
}

function writeStore(leads: LeadRecord[]): void {
  try {
    writeFileSync(STORE_PATH, JSON.stringify(leads.slice(0, 100), null, 2));
  } catch {
    // ignore read-only fs errors
  }
}

export function listCinematicLeads(demoSlug?: string): LeadRecord[] {
  const all = readStore();
  return demoSlug ? all.filter((l) => l.demoSlug === demoSlug) : all;
}

export async function createCinematicLead(payload: LeadSubmissionPayload): Promise<LeadRecord> {
  const id = "lead_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
  let forwarded = false;

  const masterBrainBase = process.env.MASTER_BRAIN_API_URL;
  if (masterBrainBase) {
    try {
      const target = masterBrainBase.replace(/\/$/, "") + "/api/preview/cinematic-" + payload.demoSlug + "/leads";
      const res = await fetch(target, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: payload.name,
          email: payload.email,
          phone: payload.phone || "",
          service: payload.service,
          message: [
            payload.vehicleOrUnit ? "Item: " + payload.vehicleOrUnit : "",
            payload.preferredDate ? "Date: " + payload.preferredDate + " " + (payload.preferredTime || "") : "",
            payload.notes || "",
          ]
            .filter(Boolean)
            .join(" | "),
        }),
        signal: AbortSignal.timeout(4000),
      });
      forwarded = res.ok;
    } catch {
      forwarded = false;
    }
  }

  const smsPreview =
    "ClutchScale " +
    payload.demoSlug.toUpperCase() +
    ": Thanks " +
    payload.name +
    "! Your " +
    payload.service +
    " request" +
    (payload.preferredDate ? " for " + payload.preferredDate + (payload.preferredTime ? " at " + payload.preferredTime : "") : "") +
    " is confirmed. Ref: " +
    id.slice(-6).toUpperCase() +
    ".";

  const record: LeadRecord = {
    ...payload,
    id,
    createdAt: new Date().toISOString(),
    smsPreview,
    forwardedToMasterBrain: forwarded,
    status: "confirmed",
  };

  const current = readStore();
  writeStore([record, ...current]);
  return record;
}
