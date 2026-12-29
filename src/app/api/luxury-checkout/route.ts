import { NextResponse } from "next/server";

interface CheckoutLineItem {
  sku: string;
  name: string;
  variant: string;
  unitAmountCad: number;
  quantity: number;
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      currency?: string;
      items?: CheckoutLineItem[];
    };
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    const origin = req.headers.get("origin") || "https://signature-3d-web-production.up.railway.app";

    if (stripeKey && stripeKey.startsWith("sk_")) {
      const params = new URLSearchParams();
      params.set("mode", "payment");
      params.set("success_url", `${origin}/cinematic/luxury-commerce?checkout=success`);
      params.set("cancel_url", `${origin}/cinematic/luxury-commerce?checkout=cancelled`);
      items.forEach((item, idx) => {
        params.set(`line_items[${idx}][price_data][currency]`, (body.currency || "cad").toLowerCase());
        params.set(`line_items[${idx}][price_data][product_data][name]`, `${item.name} (${item.variant})`);
        params.set(`line_items[${idx}][price_data][unit_amount]`, String(Math.round(Number(item.unitAmountCad) * 100)));
        params.set(`line_items[${idx}][quantity]`, String(Math.max(1, Math.round(Number(item.quantity) || 1))));
      });

      const stripeRes = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          authorization: `Bearer ${stripeKey}`,
          "content-type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      });
      const session = (await stripeRes.json().catch(() => ({}))) as { id?: string; url?: string; error?: { message?: string } };
      if (!stripeRes.ok || !session.url) {
        return NextResponse.json(
          { error: session.error?.message || "Stripe Checkout session creation failed." },
          { status: 502 }
        );
      }
      return NextResponse.json({ mode: "stripe", sessionId: session.id, url: session.url });
    }

    // Transparent demo mode when STRIPE_SECRET_KEY is not configured
    const orderRef = "MV-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    return NextResponse.json({
      mode: "demo",
      orderRef,
      message:
        "Stripe-ready checkout verified in Demo Mode. Configure STRIPE_SECRET_KEY on the deployment to redirect buyers directly to live Stripe Checkout.",
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Unexpected checkout error" },
      { status: 500 }
    );
  }
}
