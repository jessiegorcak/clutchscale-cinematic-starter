"use client";

import React, { useState } from "react";
import { Check, Lock, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";

export interface LuxuryCartItem {
  sku: string;
  name: string;
  variant: string;
  priceCad: number;
  imageSrc: string;
  quantity: number;
}

export interface LuxuryCartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: LuxuryCartItem[];
  onUpdateQty: (sku: string, variant: string, delta: number) => void;
  onRemove: (sku: string, variant: string) => void;
  onClearCart: () => void;
  checkoutEndpoint?: string;
}

/**
 * Stripe-ready Luxury Commerce slide-over bag & checkout drawer.
 * Posts line items to checkoutEndpoint (e.g. /api/luxury-checkout); redirects to Stripe
 * Checkout when configured, or displays a transparent demo receipt when Stripe keys are not set.
 */
export function LuxuryCartDrawer({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClearCart,
  checkoutEndpoint = "/api/luxury-checkout",
}: LuxuryCartDrawerProps) {
  const [checkingOut, setCheckingOut] = useState(false);
  const [receipt, setReceipt] = useState<{ mode: "stripe" | "demo"; orderRef: string; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const subtotal = items.reduce((sum, i) => sum + i.priceCad * i.quantity, 0);
  const shipping = subtotal >= 1000 || subtotal === 0 ? 0 : 45;
  const estTax = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + estTax;

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setCheckingOut(true);
    setError(null);
    try {
      const res = await fetch(checkoutEndpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          currency: "cad",
          items: items.map((i) => ({
            sku: i.sku,
            name: i.name,
            variant: i.variant,
            unitAmountCad: i.priceCad,
            quantity: i.quantity,
          })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        url?: string;
        mode?: "stripe" | "demo";
        orderRef?: string;
        message?: string;
        error?: string;
      };
      if (!res.ok) throw new Error(data.error || "Checkout failed");
      if (data.url && data.mode === "stripe") {
        window.location.href = data.url;
        return;
      }
      setReceipt({
        mode: data.mode || "demo",
        orderRef: data.orderRef || "DEMO-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
        message:
          data.message ||
          "Stripe-ready checkout verified in Demo Mode (set STRIPE_SECRET_KEY to redirect to live Stripe Checkout).",
      });
      onClearCart();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout error");
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping Bag"
        className="flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#090b10] text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-amber-300" />
            <h2 className="font-serif text-xl font-light">Atelier Bag ({items.reduce((s, i) => s + i.quantity, 0)})</h2>
          </div>
          <button
            type="button"
            aria-label="Close bag"
            onClick={onClose}
            className="rounded-full border border-white/15 p-1.5 text-white/70 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {receipt ? (
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5">
              <div className="flex items-center gap-2 text-emerald-300">
                <Check className="h-5 w-5" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                  {receipt.mode === "stripe" ? "Stripe Session Created" : "Demo Checkout Confirmed"}
                </span>
              </div>
              <p className="mt-3 font-mono text-sm text-white">Order Ref: {receipt.orderRef}</p>
              <p className="mt-2 text-xs leading-relaxed text-white/75">{receipt.message}</p>
              <button
                type="button"
                onClick={() => {
                  setReceipt(null);
                  onClose();
                }}
                className="mt-5 w-full rounded-full border border-white/20 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white hover:bg-white/10"
              >
                Continue Exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <p className="py-16 text-center text-sm text-white/50">
              Your Atelier Bag is empty. Select a piece from the turntable or lookbook to begin.
            </p>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={`${item.sku}-${item.variant}`}
                  className="flex gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-3"
                >
                  <img
                    src={item.imageSrc}
                    alt={item.name}
                    className="h-24 w-20 rounded-lg object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-medium text-white">{item.name}</h3>
                        <button
                          type="button"
                          aria-label="Remove item"
                          onClick={() => onRemove(item.sku, item.variant)}
                          className="text-white/40 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-white/55">Size / Edition: {item.variant}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center gap-2 rounded-full border border-white/15 px-2 py-0.5">
                        <button type="button" onClick={() => onUpdateQty(item.sku, item.variant, -1)}>
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-[18px] text-center text-xs">{item.quantity}</span>
                        <button type="button" onClick={() => onUpdateQty(item.sku, item.variant, 1)}>
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-medium">CA${(item.priceCad * item.quantity).toLocaleString()}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {error && <p className="mt-4 text-xs text-rose-400">{error}</p>}
        </div>

        {items.length > 0 && !receipt && (
          <div className="border-t border-white/10 px-6 py-5 space-y-2.5 text-sm">
            <div className="flex justify-between text-white/65">
              <span>Subtotal</span>
              <span>CA${subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-white/65">
              <span>Courier Shipping</span>
              <span>{shipping === 0 ? "Complimentary" : `CA$${shipping}`}</span>
            </div>
            <div className="flex justify-between text-white/65">
              <span>Estimated GST (5%)</span>
              <span>CA${estTax.toLocaleString()}</span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-3 text-base font-medium text-white">
              <span>Total (CAD)</span>
              <span>CA${total.toLocaleString()}</span>
            </div>
            <button
              type="button"
              disabled={checkingOut}
              onClick={handleCheckout}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-black transition hover:bg-amber-200 disabled:opacity-50"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{checkingOut ? "Preparing Stripe Checkout…" : "Proceed to Stripe Checkout"}</span>
            </button>
            <p className="text-center text-[11px] text-white/45">
              Stripe-ready checkout · Encrypted payment processing
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
