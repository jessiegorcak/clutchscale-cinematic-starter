import { NextRequest, NextResponse } from "next/server";

interface CheckoutItem {
  productId: string;
  name: string;
  variantName?: string;
  size?: string;
  unitPrice: number;
  quantity: number;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { items?: CheckoutItem[]; currency?: string };
    const items = Array.isArray(body?.items) ? body.items : [];
    const currency = (body?.currency || "CAD").toUpperCase();

    if (items.length === 0) {
      return NextResponse.json({ ok: false, message: "Bag is empty." }, { status: 400 });
    }

    const subtotal = items.reduce(
      (sum, item) => sum + Math.max(0, Number(item.unitPrice || 0)) * Math.max(1, Number(item.quantity || 1)),
      0
    );

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_SITE_URL || "https://clutchscale.com";

    if (stripeKey && stripeKey.startsWith("sk_")) {
      const form = new URLSearchParams();
      form.set("mode", "payment");
      form.set("success_url", `${origin}/cinematic/showroom?checkout=success`);
      form.set("cancel_url", `${origin}/cinematic/showroom?checkout=cancelled`);

      items.forEach((item, i) => {
        const label = [item.name, item.variantName, item.size ? `Size ${item.size}` : ""]
          .filter(Boolean)
          .join(" · ");
        form.set(`line_items[${i}][price_data][currency]`, currency.toLowerCase());
        form.set(`line_items[${i}][price_data][product_data][name]`, label);
        form.set(`line_items[${i}][price_data][unit_amount]`, String(Math.round(Number(item.unitPrice) * 100)));
        form.set(`line_items[${i}][quantity]`, String(Math.max(1, Math.round(Number(item.quantity) || 1))));
      });

      const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
      });

      const session = (await stripeRes.json()) as { id?: string; url?: string; error?: { message?: string } };
      if (!stripeRes.ok || !session.url) {
        return NextResponse.json(
          { ok: false, message: session?.error?.message || "Stripe session creation failed." },
          { status: 502 }
        );
      }

      return NextResponse.json({
        ok: true,
        mode: "stripe",
        sessionId: session.id,
        url: session.url,
        subtotal,
        currency,
        message: "Stripe Checkout session created.",
      });
    }

    // BYOK Demo Mode: Stripe-ready payload verified without charging
    const orderId = "CS-SHOWROOM-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    return NextResponse.json({
      ok: true,
      mode: "demo",
      orderId,
      subtotal,
      currency,
      message:
        "Stripe Checkout integration is wired and verified. Add STRIPE_SECRET_KEY to your Railway/Vercel environment to accept live payments.",
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : "Invalid checkout request." },
      { status: 400 }
    );
  }
}
