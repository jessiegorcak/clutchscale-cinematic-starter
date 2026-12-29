"use client";

import React, { Component, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Box,
  Check,
  Grid,
  Minus,
  Plus,
  Rotate3d,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { ShowroomLayoutPreset, ShowroomProduct, SpatialShowroomConfig } from "./types";
import { LAYOUT_PRESETS, getProductSlotTransform, isValidLayoutPreset } from "./layouts";
import {
  addToShowroomCart,
  clearShowroomCart,
  getCartTotals,
  removeFromShowroomCart,
  startShowroomCheckout,
  updateShowroomCartQty,
  useShowroomCart,
  type ShowroomCheckoutResponse,
} from "./showroomCart";
import { ShowroomScene } from "./ShowroomScene";
import { CyclesTurntableStage } from "./CyclesTurntableStage";

class WebGLErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function SpatialShowroom({ config }: { config: SpatialShowroomConfig }) {
  const currency = config.currency || "CAD";
  const allowLayoutSwitch = config.allowLayoutSwitch !== false;

  const [layout, setLayout] = useState<ShowroomLayoutPreset>(config.defaultLayout || "wall-shelves");
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [overlaySide, setOverlaySide] = useState<"left" | "right">("right");
  const [orbitReady, setOrbitReady] = useState(false);
  const [inspectMode, setInspectMode] = useState<"3d" | "cycles">("3d");

  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Per-product selected variant and size
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>(() =>
    Object.fromEntries(config.products.map((p) => [p.id, p.variants[0]?.id || ""]))
  );
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>(() =>
    Object.fromEntries(config.products.map((p) => [p.id, p.variants[0]?.sizes?.[1] || p.variants[0]?.sizes?.[0] || ""]))
  );

  // Cart drawer & checkout status
  const cartItems = useShowroomCart();
  const { count: cartCount, subtotal: cartSubtotal } = useMemo(() => getCartTotals(cartItems), [cartItems]);
  const [bagOpen, setBagOpen] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [checkoutBusy, setCheckoutBusy] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState<ShowroomCheckoutResponse | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Screen-reader live announcement
  const [announcement, setAnnouncement] = useState("");

  // Detect mobile viewport + reduced motion + deep-link query params on mount
  useEffect(() => {
    const updateViewport = () => setIsMobile(window.innerWidth < 768);
    updateViewport();
    window.addEventListener("resize", updateViewport);

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);

    const params = new URLSearchParams(window.location.search);
    const paramLayout = params.get("layout");
    if (isValidLayoutPreset(paramLayout)) {
      setLayout(paramLayout);
    }
    const paramProduct = params.get("product");
    const paramVariant = params.get("variant");
    if (paramProduct && paramVariant) {
      const prod = config.products.find((p) => p.slug === paramProduct || p.id === paramProduct);
      if (prod && prod.variants.some((v) => v.id === paramVariant)) {
        setSelectedVariants((prev) => ({ ...prev, [prod.id]: paramVariant }));
      }
    }
    if (paramProduct) {
      const idx = config.products.findIndex((p) => p.slug === paramProduct || p.id === paramProduct);
      if (idx >= 0) {
        const slot = getProductSlotTransform(
          isValidLayoutPreset(paramLayout) ? paramLayout : config.defaultLayout || "wall-shelves",
          idx,
          config.products.length
        );
        setSelectedId(config.products[idx].id);
        setOverlaySide(slot.fallbackPanelSide);
      }
    }

    return () => window.removeEventListener("resize", updateViewport);
  }, [config.defaultLayout, config.products]);

  // Sync deep-link URL (?product=<slug>&layout=<preset>) without triggering navigation
  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const selectedProduct = config.products.find((p) => p.id === selectedId);
    if (selectedProduct) {
      url.searchParams.set("product", selectedProduct.slug);
    } else {
      url.searchParams.delete("product");
    }
    if (selectedProduct) {
      const vId = selectedVariants[selectedProduct.id] || selectedProduct.variants[0]?.id;
      if (vId && vId !== selectedProduct.variants[0]?.id) {
        url.searchParams.set("variant", vId);
      } else {
        url.searchParams.delete("variant");
      }
    } else {
      url.searchParams.delete("variant");
    }
    if (layout !== (config.defaultLayout || "wall-shelves")) {
      url.searchParams.set("layout", layout);
    } else {
      url.searchParams.delete("layout");
    }
    window.history.replaceState({}, "", url.toString());
  }, [selectedId, layout, config.products, config.defaultLayout, selectedVariants]);

  const selectedProduct = useMemo(
    () => config.products.find((p) => p.id === selectedId) || null,
    [config.products, selectedId]
  );

  const selectProductByIndex = useCallback(
    (index: number) => {
      const p = config.products[index];
      if (!p) return;
      const slot = getProductSlotTransform(layout, index, config.products.length);
      setSelectedId(p.id);
      setHoveredId(null);
      setInspectMode("3d");
      setOverlaySide(slot.fallbackPanelSide);
      setAnnouncement(`Inspecting ${p.name}, ${formatPrice(p.price, currency)}.`);
    },
    [config.products, layout, currency]
  );

  const exitInspect = useCallback(() => {
    setSelectedId(null);
    setHoveredId(null);
    setAnnouncement("Returned to wide showroom view.");
  }, []);

  // Keyboard navigation: Escape exits inspect; ArrowLeft/ArrowRight cycles products; Enter opens hovered/first
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "Escape") {
        if (bagOpen) setBagOpen(false);
        else if (selectedId) exitInspect();
      } else if (e.key === "ArrowRight") {
        const curIdx = config.products.findIndex((p) => p.id === (selectedId || hoveredId));
        const nextIdx = (curIdx + 1) % config.products.length;
        if (selectedId) {
          selectProductByIndex(nextIdx);
        } else {
          setHoveredId(config.products[nextIdx].id);
          setAnnouncement(`Focused ${config.products[nextIdx].name}. Press Enter to inspect.`);
        }
      } else if (e.key === "ArrowLeft") {
        const curIdx = config.products.findIndex((p) => p.id === (selectedId || hoveredId));
        const prevIdx = curIdx <= 0 ? config.products.length - 1 : curIdx - 1;
        if (selectedId) {
          selectProductByIndex(prevIdx);
        } else {
          setHoveredId(config.products[prevIdx].id);
          setAnnouncement(`Focused ${config.products[prevIdx].name}. Press Enter to inspect.`);
        }
      } else if (e.key === "Enter" && !selectedId && hoveredId) {
        const idx = config.products.findIndex((p) => p.id === hoveredId);
        if (idx >= 0) selectProductByIndex(idx);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [bagOpen, selectedId, hoveredId, config.products, selectProductByIndex, exitInspect]);

  const handleAddToBag = (product: ShowroomProduct) => {
    const variantId = selectedVariants[product.id] || product.variants[0]?.id;
    const variant = product.variants.find((v) => v.id === variantId) || product.variants[0];
    const size = selectedSizes[product.id] || variant?.sizes?.[0];
    const unitPrice = product.price + (variant?.priceDelta ?? 0);

    const added = addToShowroomCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      variantId: variant.id,
      variantName: variant.name,
      colorHex: variant.colorHex,
      size,
      unitPrice,
    });
    config.onAddToCart?.(added);
    setJustAdded(true);
    setAnnouncement(`Added ${product.name} (${variant.name}) to bag.`);
    window.setTimeout(() => setJustAdded(false), 1800);
  };

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    setCheckoutBusy(true);
    setCheckoutError(null);
    setCheckoutResult(null);
    try {
      const res = await startShowroomCheckout(
        cartItems,
        config.stripeCheckoutEndpoint || "/api/showroom-checkout",
        currency
      );
      setCheckoutResult(res);
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setCheckoutBusy(false);
    }
  };

  const activeVariant = selectedProduct
    ? selectedProduct.variants.find((v) => v.id === selectedVariants[selectedProduct.id]) ||
      selectedProduct.variants[0]
    : null;

  const fallback2DGrid = (
    <div className="h-full w-full overflow-y-auto bg-zinc-950 px-5 pb-28 pt-24 text-white">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.25em] text-amber-400">2D Editorial Catalog</p>
            <h2 className="mt-1 text-3xl font-semibold tracking-tight">{config.brandName} Collection</h2>
          </div>
          <button
            type="button"
            onClick={() => setViewMode("3d")}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-medium text-white hover:bg-white/20"
          >
            <Box className="h-3.5 w-3.5" /> Return to 3D Showroom
          </button>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {config.products.map((product, idx) => {
            const variantId = selectedVariants[product.id] || product.variants[0]?.id;
            const variant = product.variants.find((v) => v.id === variantId) || product.variants[0];
            const size = selectedSizes[product.id] || variant?.sizes?.[0];
            const price = product.price + (variant?.priceDelta ?? 0);
            return (
              <article
                key={product.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-zinc-900/80 p-6"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                    <span>{product.category}</span>
                    {product.edition && <span className="text-amber-300">{product.edition}</span>}
                  </div>
                  <div
                    className="mt-4 flex h-44 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#07080b]"
                  >
                    {product.turntable ? (
                      <img
                        src={`${product.turntable.dir}/frame-00.webp`}
                        alt={product.name}
                        className="h-full w-full object-contain p-2 transition duration-500 hover:scale-105"
                      />
                    ) : (
                      <div
                        className="h-16 w-16 rounded-full border border-white/25 shadow-2xl"
                        style={{ backgroundColor: variant.colorHex }}
                      />
                    )}
                  </div>
                  <h3 className="mt-4 text-xl font-semibold">{product.name}</h3>
                  <p className="text-xs text-zinc-400">{product.subtitle}</p>
                  <p className="mt-2 text-lg font-mono text-amber-300">{formatPrice(price, currency)}</p>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-300">{product.description}</p>

                  {/* Color swatches */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariants((prev) => ({ ...prev, [product.id]: v.id }))}
                        aria-label={`Select ${v.name}`}
                        className={`h-6 w-6 rounded-full border-2 transition ${
                          v.id === variant.id ? "scale-110 border-white" : "border-white/20"
                        }`}
                        style={{ backgroundColor: v.colorHex }}
                      />
                    ))}
                  </div>

                  {/* Sizes */}
                  {variant.sizes && variant.sizes.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {variant.sizes.map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSelectedSizes((prev) => ({ ...prev, [product.id]: s }))}
                          className={`rounded-md border px-2.5 py-1 text-[11px] ${
                            size === s
                              ? "border-white bg-white text-black font-semibold"
                              : "border-white/15 bg-white/5 text-zinc-300"
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-6 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddToBag(product)}
                    className="flex-1 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-black hover:bg-zinc-200"
                  >
                    Add to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode("3d");
                      selectProductByIndex(idx);
                    }}
                    className="rounded-xl border border-white/15 px-3 py-2.5 text-xs text-zinc-200 hover:bg-white/10"
                  >
                    3D
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div
      className="relative h-screen w-screen overflow-hidden bg-zinc-950 text-white select-none"
      data-testid="spatial-showroom"
      data-layout={layout}
      data-selected-product={selectedProduct?.slug || ""}
    >
      {/* Screen-reader live region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      {/* Top Navigation & Preset Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-3 py-3.5 md:gap-3 md:px-7 md:py-4">
        <div className="pointer-events-auto flex min-w-0 items-center gap-2 md:gap-3">
          <Link
            href="/cinematic"
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/15 bg-[#090a0e]/85 px-2.5 py-1.5 text-[11px] text-zinc-300 backdrop-blur-xl transition hover:border-white/30 hover:text-white md:gap-1.5 md:px-3 md:text-xs"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Hub</span>
          </Link>
          <div className="truncate rounded-full border border-white/12 bg-[#090a0e]/85 px-3 py-1.5 backdrop-blur-xl md:px-4">
            <span className="text-[11px] font-semibold tracking-[0.18em] uppercase text-white md:text-xs md:tracking-[0.22em]">
              {config.brandName}
            </span>
            {config.brandTagline && (
              <span className="ml-2.5 hidden text-[11px] text-zinc-400 sm:inline">
                {config.brandTagline}
              </span>
            )}
          </div>
        </div>

        {/* Layout Preset Switcher */}
        {allowLayoutSwitch && viewMode === "3d" && (
          <nav
            aria-label="Showroom layout presets"
            className="pointer-events-auto hidden items-center gap-1 rounded-full border border-white/12 bg-zinc-950/75 p-1 backdrop-blur-md lg:flex"
          >
            {LAYOUT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setLayout(preset.id);
                  setAnnouncement(`Switched showroom layout to ${preset.label}.`);
                }}
                className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
                  layout === preset.id
                    ? "bg-white text-zinc-950 shadow"
                    : "text-zinc-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {preset.shortLabel}
              </button>
            ))}
          </nav>
        )}

        {/* Right Controls: 3D/2D Switcher + Bag */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode((m) => (m === "3d" ? "2d" : "3d"))}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-zinc-950/75 px-3.5 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-md transition hover:border-white/30 hover:text-white"
            aria-label={viewMode === "3d" ? "Switch to 2D grid view" : "Switch to 3D showroom view"}
          >
            {viewMode === "3d" ? (
              <>
                <Grid className="h-3.5 w-3.5" /> <span className="hidden sm:inline">2D Grid</span>
              </>
            ) : (
              <>
                <Box className="h-3.5 w-3.5" /> <span className="hidden sm:inline">3D Scene</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setBagOpen(true)}
            data-testid="open-bag-btn"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white px-4 py-1.5 text-xs font-semibold text-zinc-950 shadow-lg transition hover:bg-zinc-200"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Bag</span>
            <span className="rounded-full bg-zinc-950 px-1.5 py-0.5 text-[10px] font-mono text-white">
              {cartCount}
            </span>
          </button>
        </div>
      </header>

      {/* Main Stage: 3D Spatial Showroom or 2D Grid Fallback */}
      {viewMode === "3d" ? (
        <WebGLErrorBoundary fallback={fallback2DGrid}>
          <ShowroomScene
            products={config.products}
            layout={layout}
            currency={currency}
            hoveredId={hoveredId}
            selectedId={selectedId}
            selectedVariants={selectedVariants}
            overlaySide={overlaySide}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            onHover={setHoveredId}
            onSelect={(id, side) => {
              setSelectedId(id);
              setHoveredId(null);
              setOverlaySide(side);
              const p = config.products.find((x) => x.id === id);
              if (p) setAnnouncement(`Inspecting ${p.name}.`);
            }}
            onInspectOrbitReady={setOrbitReady}
          />
        </WebGLErrorBoundary>
      ) : (
        fallback2DGrid
      )}

      {/* Apple-Style Pre-Rendered Blender Cycles 360° Studio Turntable Overlay */}
      {viewMode === "3d" && selectedProduct?.turntable && inspectMode === "cycles" && (
        <CyclesTurntableStage
          productName={selectedProduct.name}
          turntable={selectedProduct.turntable}
          overlaySide={overlaySide}
          reducedMotion={reducedMotion}
        />
      )}

      {/* Adaptive Side Product Inspection Panel */}
      {viewMode === "3d" && selectedProduct && activeVariant && (
        <aside
          data-testid="inspect-panel"
          data-side={overlaySide}
          aria-label={`${selectedProduct.name} product details`}
          className={`fixed inset-x-3 bottom-3 top-auto z-30 flex max-h-[52vh] w-auto max-w-none flex-col justify-between overflow-y-auto rounded-2xl border border-white/[0.14] bg-[#090a0e]/[0.94] p-5 backdrop-blur-2xl shadow-[0_28px_90px_rgba(0,0,0,0.85)] transition-all duration-300 md:inset-x-auto md:bottom-7 md:top-20 md:max-h-none md:w-[calc(100%-2rem)] md:max-w-[26rem] md:p-6 ${
            overlaySide === "right" ? "right-4 md:right-8" : "left-4 md:left-8"
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={exitInspect}
                data-testid="back-to-showroom-btn"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/15 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back to Showroom
              </button>
              {selectedProduct.edition && (
                <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-amber-300">
                  {selectedProduct.edition}
                </span>
              )}
            </div>

            {selectedProduct.turntable && (
              <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-white/12 bg-white/[0.04] p-1">
                <button
                  type="button"
                  onClick={() => setInspectMode("3d")}
                  data-testid="inspect-mode-3d"
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-medium transition ${
                    inspectMode === "3d"
                      ? "bg-white text-zinc-950 shadow"
                      : "text-zinc-300 hover:text-white"
                  }`}
                >
                  <Box className="h-3.5 w-3.5" /> Interactive 3D
                </button>
                <button
                  type="button"
                  onClick={() => setInspectMode("cycles")}
                  data-testid="inspect-mode-cycles"
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-medium transition ${
                    inspectMode === "cycles"
                      ? "bg-amber-200 text-zinc-950 shadow"
                      : "text-zinc-300 hover:text-white"
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" /> Cycles Studio 360°
                </button>
              </div>
            )}

            <div className="mt-4">
              <p className="text-[10px] uppercase tracking-[0.24em] text-amber-200/80">
                {selectedProduct.category}
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
                {selectedProduct.name}
              </h1>
              <p className="mt-0.5 text-xs text-zinc-400">{selectedProduct.subtitle}</p>

              <div className="mt-3 flex items-baseline gap-2.5">
                <span className="text-2xl font-mono font-semibold text-white">
                  {formatPrice(selectedProduct.price + (activeVariant.priceDelta ?? 0), currency)}
                </span>
                {selectedProduct.compareAtPrice && (
                  <span className="text-xs font-mono text-zinc-500 line-through">
                    {formatPrice(selectedProduct.compareAtPrice, currency)}
                  </span>
                )}
                <span className="text-[11px] uppercase tracking-wider text-zinc-400">{currency}</span>
              </div>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-zinc-300">{selectedProduct.description}</p>

            {/* Live Variant / Colorway Swatches */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="uppercase tracking-[0.18em] text-zinc-400">Finish / Colorway</span>
                <span className="font-medium text-white" data-testid="active-variant-label">{activeVariant.name}</span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {selectedProduct.variants.map((v) => {
                  const active = v.id === activeVariant.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setSelectedVariants((prev) => ({ ...prev, [selectedProduct.id]: v.id }));
                        setAnnouncement(`Changed finish to ${v.name}.`);
                      }}
                      aria-pressed={active}
                      data-variant-id={v.id}
                      data-selected={active ? "true" : "false"}
                      className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition ${
                        active
                          ? "border-white bg-white font-semibold text-zinc-950 shadow-[0_0_0_2px_rgba(255,255,255,0.35)]"
                          : "border-white/15 bg-white/5 text-zinc-300 hover:border-white/35"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-white/30"
                        style={{ backgroundColor: v.colorHex }}
                      />
                      <span>{v.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector */}
            {activeVariant.sizes && activeVariant.sizes.length > 0 && (
              <div className="mt-5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="uppercase tracking-[0.18em] text-zinc-400">Select Size</span>
                  <span className="text-zinc-400">
                    {selectedSizes[selectedProduct.id] || activeVariant.sizes[0]}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {activeVariant.sizes.map((size) => {
                    const active = (selectedSizes[selectedProduct.id] || activeVariant.sizes?.[0]) === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSizes((prev) => ({ ...prev, [selectedProduct.id]: size }))}
                        className={`rounded-lg border py-2 text-xs font-medium transition ${
                          active
                            ? "border-white bg-white text-zinc-950"
                            : "border-white/15 bg-white/5 text-zinc-300 hover:border-white/35"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Technical Specs */}
            <div className="mt-5 grid grid-cols-2 gap-2">
              {selectedProduct.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2"
                >
                  <div className="text-[10px] uppercase tracking-[0.16em] text-zinc-400">
                    {spec.label}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-white">{spec.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Primary CTA */}
          <div className="mt-6 space-y-3 border-t border-white/10 pt-4">
            <button
              type="button"
              onClick={() => handleAddToBag(selectedProduct)}
              data-testid="add-to-bag-btn"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-zinc-950 shadow-lg transition hover:bg-zinc-200"
            >
              {justAdded ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" /> Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" /> Add to Bag ·{" "}
                  {formatPrice(selectedProduct.price + (activeVariant.priceDelta ?? 0), currency)}
                </>
              )}
            </button>
            <div className="flex items-center justify-between text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Rotate3d className="h-3.5 w-3.5 text-amber-300" />
                {orbitReady ? "Drag to orbit · Scroll to zoom" : "Focusing camera…"}
              </span>
              <span>Esc to exit</span>
            </div>
            {selectedProduct.modelCredit && (
              <p className="text-[10px] leading-snug text-zinc-400" data-testid="model-credit">
                {selectedProduct.modelCredit}. Studio lighting: Poly Haven HDRIs (CC0).
              </p>
            )}
          </div>
        </aside>
      )}

      {/* Bottom Accessible Product Dock (when browsing wide view) */}
      {viewMode === "3d" && !selectedProduct && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex flex-col items-center gap-2 px-4">
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/12 bg-zinc-950/75 px-3 py-2 backdrop-blur-md">
            {config.products.map((product, idx) => {
              const isHover = hoveredId === product.id;
              return (
                <button
                  key={product.id}
                  type="button"
                  onMouseEnter={() => setHoveredId(product.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => selectProductByIndex(idx)}
                  data-testid={`dock-product-${product.slug}`}
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition ${
                    isHover
                      ? "bg-white text-zinc-950 shadow"
                      : "bg-white/5 text-zinc-200 hover:bg-white/15"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-white/30"
                    style={{
                      backgroundColor:
                        product.variants.find((v) => v.id === selectedVariants[product.id])?.colorHex ||
                        product.variants[0]?.colorHex,
                    }}
                  />
                  <span>{product.name}</span>
                  <span className={`font-mono text-[11px] ${isHover ? "text-zinc-700" : "text-zinc-400"}`}>
                    {formatPrice(product.price, currency)}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="hidden text-[11px] tracking-wide text-zinc-300/80 md:block">
            Move cursor for parallax · Hover a shelf for spotlight · Click any piece to inspect · Use ← → Enter
          </p>
        </div>
      )}

      {/* Slide-out Shopping Bag Drawer */}
      {bagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
          <div
            role="dialog"
            aria-label="Shopping Bag"
            className="flex h-full w-full max-w-md flex-col justify-between border-l border-white/15 bg-zinc-950 p-6 text-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-amber-300" />
                <h2 className="text-base font-semibold">Your Bag ({cartCount})</h2>
              </div>
              <button
                type="button"
                onClick={() => setBagOpen(false)}
                aria-label="Close bag"
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="my-4 flex-1 space-y-3 overflow-y-auto">
              {cartItems.length === 0 ? (
                <div className="flex h-48 flex-col items-center justify-center text-center text-zinc-400">
                  <Sparkles className="h-6 w-6 text-zinc-600" />
                  <p className="mt-2 text-sm">Your showroom bag is empty.</p>
                  <p className="text-xs text-zinc-500">Click any piece on the shelves to inspect & add.</p>
                </div>
              ) : (
                cartItems.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="h-9 w-9 shrink-0 rounded-lg border border-white/20"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <div>
                        <div className="text-sm font-medium text-white">{item.name}</div>
                        <div className="text-[11px] text-zinc-400">
                          {item.variantName}
                          {item.size ? ` · Size ${item.size}` : ""}
                        </div>
                        <div className="mt-0.5 font-mono text-xs text-amber-300">
                          {formatPrice(item.unitPrice, currency)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateShowroomCartQty(item.key, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="rounded-md border border-white/15 p-1 text-zinc-300 hover:bg-white/10"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center font-mono text-xs">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateShowroomCartQty(item.key, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="rounded-md border border-white/15 p-1 text-zinc-300 hover:bg-white/10"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromShowroomCart(item.key)}
                        aria-label="Remove item"
                        className="ml-1 rounded-md p-1 text-zinc-500 hover:bg-white/10 hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}

              {checkoutResult && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
                  <div className="font-semibold text-emerald-300">
                    {checkoutResult.mode === "stripe" ? "Redirecting to Stripe…" : `Demo Order Ready (${checkoutResult.orderId})`}
                  </div>
                  <p className="mt-1 leading-relaxed">{checkoutResult.message}</p>
                </div>
              )}

              {checkoutError && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                  {checkoutError}
                </div>
              )}
            </div>

            <div className="space-y-3 border-t border-white/10 pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-400">Subtotal</span>
                <span className="font-mono text-lg font-semibold text-white">
                  {formatPrice(cartSubtotal, currency)} {currency}
                </span>
              </div>
              <button
                type="button"
                disabled={cartItems.length === 0 || checkoutBusy}
                onClick={handleCheckout}
                className="w-full rounded-xl bg-white py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 disabled:opacity-40"
              >
                {checkoutBusy ? "Preparing Stripe Checkout…" : "Checkout with Stripe"}
              </button>
              {cartItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearShowroomCart();
                    setCheckoutResult(null);
                  }}
                  className="w-full text-center text-[11px] text-zinc-500 hover:text-zinc-300"
                >
                  Clear bag
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
