"use client";

import { useSyncExternalStore } from "react";
import type { ShowroomCartItem } from "./types";

const STORAGE_KEY = "clutchscale_showroom_cart_v1";

let cartItems: ShowroomCartItem[] = [];
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  for (const fn of listeners) fn();
}

function hydrateOnce() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        cartItems = parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
}

function persist() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cartItems));
  } catch {
    // ignore storage errors
  }
}

export function getShowroomCart(): ShowroomCartItem[] {
  hydrateOnce();
  return cartItems;
}

export function addToShowroomCart(item: Omit<ShowroomCartItem, "key" | "quantity">, quantity = 1): ShowroomCartItem {
  hydrateOnce();
  const key = [item.productId, item.variantId, item.size || "default"].join("::");
  const existing = cartItems.find((i) => i.key === key);
  let nextItem: ShowroomCartItem;
  if (existing) {
    nextItem = { ...existing, quantity: existing.quantity + quantity };
    cartItems = cartItems.map((i) => (i.key === key ? nextItem : i));
  } else {
    nextItem = { ...item, key, quantity };
    cartItems = [...cartItems, nextItem];
  }
  persist();
  emit();
  return nextItem;
}

export function updateShowroomCartQty(key: string, quantity: number): void {
  hydrateOnce();
  if (quantity <= 0) {
    cartItems = cartItems.filter((i) => i.key !== key);
  } else {
    cartItems = cartItems.map((i) => (i.key === key ? { ...i, quantity } : i));
  }
  persist();
  emit();
}

export function removeFromShowroomCart(key: string): void {
  hydrateOnce();
  cartItems = cartItems.filter((i) => i.key !== key);
  persist();
  emit();
}

export function clearShowroomCart(): void {
  hydrateOnce();
  cartItems = [];
  persist();
  emit();
}

export function getCartTotals(items: ShowroomCartItem[]) {
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  return { count, subtotal };
}

const EMPTY_SERVER_CART: ShowroomCartItem[] = [];

export function useShowroomCart(): ShowroomCartItem[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => getShowroomCart(),
    () => EMPTY_SERVER_CART
  );
}

export interface ShowroomCheckoutResponse {
  ok: boolean;
  mode: "stripe" | "demo";
  url?: string;
  sessionId?: string;
  orderId?: string;
  subtotal: number;
  currency: string;
  message: string;
}

export async function startShowroomCheckout(
  items: ShowroomCartItem[],
  endpoint = "/api/showroom-checkout",
  currency = "CAD"
): Promise<ShowroomCheckoutResponse> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ items, currency }),
  });
  const data = (await res.json()) as ShowroomCheckoutResponse;
  if (!res.ok) {
    throw new Error(data?.message || "Checkout request failed");
  }
  if (data.mode === "stripe" && data.url && typeof window !== "undefined") {
    window.location.assign(data.url);
  }
  return data;
}
