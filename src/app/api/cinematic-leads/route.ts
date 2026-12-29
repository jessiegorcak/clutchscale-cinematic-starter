import { NextRequest, NextResponse } from "next/server";
import { createCinematicLead, listCinematicLeads } from "@/lib/cinematicLeads";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug") || undefined;
  return NextResponse.json({ leads: listCinematicLeads(slug) });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.name || !body?.email || !body?.demoSlug) {
      return NextResponse.json(
        { error: "name, email, and demoSlug are required" },
        { status: 400 }
      );
    }
    const lead = await createCinematicLead({
      demoSlug: String(body.demoSlug),
      name: String(body.name).trim(),
      email: String(body.email).trim(),
      phone: body.phone ? String(body.phone).trim() : undefined,
      service: String(body.service || "Cinematic Inquiry").trim(),
      preferredDate: body.preferredDate ? String(body.preferredDate) : undefined,
      preferredTime: body.preferredTime ? String(body.preferredTime) : undefined,
      vehicleOrUnit: body.vehicleOrUnit ? String(body.vehicleOrUnit) : undefined,
      notes: body.notes ? String(body.notes) : undefined,
      metadata: body.metadata && typeof body.metadata === "object" ? body.metadata : undefined,
    });
    return NextResponse.json({ ok: true, lead }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid request" },
      { status: 400 }
    );
  }
}
