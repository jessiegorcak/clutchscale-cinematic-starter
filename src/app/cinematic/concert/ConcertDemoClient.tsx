"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { CheckCircle2, Eye, RotateCcw, Ticket } from "lucide-react";
import {
  ChapterEyebrow,
  CinematicNav,
  DisplayHeadline,
  MetricStrip,
  SidePanel,
} from "@/components/cinematic";

interface SeatBlock {
  id: string;
  name: string;
  section: string;
  price: number;
  available: number;
  color: string;
  pos: [number, number, number];
  size: [number, number, number];
  seatEye: [number, number, number];
  perks: string;
}

const SEAT_BLOCKS: SeatBlock[] = [
  {
    id: "floor-vip",
    name: "Floor VIP Pit",
    section: "SEC A1 · Row 2",
    price: 420,
    available: 8,
    color: "#f43f5e",
    pos: [0, 0.35, 3.2],
    size: [4.2, 0.45, 2.2],
    seatEye: [0, 1.35, 3.2],
    perks: "Front-row bass rail + early soundcheck entry",
  },
  {
    id: "lower-left",
    name: "Lower Bowl West",
    section: "SEC 104 · Row G",
    price: 215,
    available: 24,
    color: "#38bdf8",
    pos: [-5.4, 1.4, 2.2],
    size: [2.4, 1.5, 4.6],
    seatEye: [-4.6, 2.3, 2.2],
    perks: "Direct diagonal sightline to main stage & LED monolith",
  },
  {
    id: "lower-right",
    name: "Lower Bowl East",
    section: "SEC 112 · Row F",
    price: 215,
    available: 19,
    color: "#38bdf8",
    pos: [5.4, 1.4, 2.2],
    size: [2.4, 1.5, 4.6],
    seatEye: [4.6, 2.3, 2.2],
    perks: "Acoustic sweet-spot near FOH mixing console",
  },
  {
    id: "club-suite",
    name: "Skyline Club Suite",
    section: "SUITE 208 · Center",
    price: 590,
    available: 4,
    color: "#f59e0b",
    pos: [0, 3.1, 7.6],
    size: [5.8, 1.2, 2.2],
    seatEye: [0, 3.9, 7.1],
    perks: "Private cocktail bar, dedicated host & panoramic center view",
  },
  {
    id: "upper-deck",
    name: "Upper Arena Deck",
    section: "SEC 301 · Row A",
    price: 98,
    available: 64,
    color: "#a78bfa",
    pos: [0, 5.2, 10.6],
    size: [8.4, 1.6, 2.4],
    seatEye: [0, 6.2, 9.8],
    perks: "Full laser-dome & pyro canopy panorama",
  },
];

const OVERVIEW_CAM = new THREE.Vector3(0, 11.5, 16.5);
const OVERVIEW_LOOK = new THREE.Vector3(0, 1.4, -1.5);
const STAGE_LOOK = new THREE.Vector3(0, 2.1, -5.8);

export function ConcertDemoClient() {
  const mountRef = useRef<HTMLDivElement>(null);
  const camTargetPos = useRef(OVERVIEW_CAM.clone());
  const camTargetLook = useRef(OVERVIEW_LOOK.clone());

  const [hovered, setHovered] = useState<SeatBlock | null>(null);
  const [selected, setSelected] = useState<SeatBlock | null>(null);
  const [inSeatView, setInSeatView] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [qty, setQty] = useState(2);
  const [vipAddOn, setVipAddOn] = useState(true);
  const [form, setForm] = useState({ name: "", email: "" });
  const [orderRef, setOrderRef] = useState<string | null>(null);

  const diveToSeat = (block: SeatBlock) => {
    setSelected(block);
    setInSeatView(true);
    camTargetPos.current.set(...block.seatEye);
    camTargetLook.current.copy(STAGE_LOOK);
  };

  const resetOverview = () => {
    setInSeatView(false);
    camTargetPos.current.copy(OVERVIEW_CAM);
    camTargetLook.current.copy(OVERVIEW_LOOK);
  };

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      return;
    }

    const w = el.clientWidth || 1000;
    const h = el.clientHeight || 560;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    el.innerHTML = "";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x05070c);
    scene.fog = new THREE.FogExp2(0x05070c, 0.022);

    const camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 120);
    camera.position.copy(OVERVIEW_CAM);
    const currentLook = OVERVIEW_LOOK.clone();

    scene.add(new THREE.AmbientLight(0xffffff, 0.45));
    const stageSpot = new THREE.PointLight(0xf43f5e, 18, 30);
    stageSpot.position.set(0, 5.5, -5);
    scene.add(stageSpot);
    const cyanSpot = new THREE.PointLight(0x38bdf8, 14, 30);
    cyanSpot.position.set(6, 6, 4);
    scene.add(cyanSpot);

    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(14, 14, 0.2, 48),
      new THREE.MeshStandardMaterial({ color: 0x0b1020, roughness: 0.75, metalness: 0.2 })
    );
    floor.position.y = -0.1;
    scene.add(floor);

    const stage = new THREE.Mesh(
      new THREE.BoxGeometry(8.5, 0.9, 3.6),
      new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.6, roughness: 0.3 })
    );
    stage.position.set(0, 0.45, -5.8);
    scene.add(stage);

    const ledScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(7.6, 3.6),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    ledScreen.position.set(0, 2.9, -7.4);
    scene.add(ledScreen);

    const beams: THREE.Mesh[] = [];
    for (let i = -2; i <= 2; i++) {
      const beam = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 8.5, 12, 1, true),
        new THREE.MeshBasicMaterial({
          color: i % 2 === 0 ? 0xf43f5e : 0x38bdf8,
          transparent: true,
          opacity: 0.22,
          side: THREE.DoubleSide,
        })
      );
      beam.position.set(i * 1.6, 3.8, -5.6);
      scene.add(beam);
      beams.push(beam);
    }

    const meshes: THREE.Mesh[] = [];
    for (const b of SEAT_BLOCKS) {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(...b.size),
        new THREE.MeshStandardMaterial({
          color: new THREE.Color(b.color),
          emissive: new THREE.Color(b.color),
          emissiveIntensity: 0.22,
          roughness: 0.35,
          metalness: 0.45,
        })
      );
      mesh.position.set(...b.pos);
      mesh.userData = { block: b };
      scene.add(mesh);
      meshes.push(mesh);
    }

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const hitBlock = (clientX: number, clientY: number): SeatBlock | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(meshes);
      return hits[0]?.object?.userData?.block || null;
    };

    const onMove = (e: MouseEvent) => {
      const b = hitBlock(e.clientX, e.clientY);
      setHovered(b);
      renderer.domElement.style.cursor = b ? "pointer" : "default";
    };

    const onClick = (e: MouseEvent) => {
      const b = hitBlock(e.clientX, e.clientY);
      if (b) diveToSeat(b);
    };

    renderer.domElement.addEventListener("mousemove", onMove);
    renderer.domElement.addEventListener("click", onClick);

    const onResize = () => {
      const nw = el.clientWidth || 1000;
      const nh = el.clientHeight || 560;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", onResize);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      const t = clock.getElapsedTime();
      camera.position.lerp(camTargetPos.current, 0.08);
      currentLook.lerp(camTargetLook.current, 0.08);
      camera.lookAt(currentLook);

      (ledScreen.material as THREE.MeshBasicMaterial).color.setHSL((t * 0.08) % 1, 0.85, 0.58);
      beams.forEach((b, idx) => {
        b.rotation.z = Math.sin(t * 1.4 + idx) * 0.45;
        b.rotation.x = Math.cos(t * 0.9 + idx) * 0.25;
      });

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("mousemove", onMove);
      renderer.domElement.removeEventListener("click", onClick);
      renderer.dispose();
    };
  }, []);

  const activeBlock = selected || SEAT_BLOCKS[0];
  const total = activeBlock.price * qty + (vipAddOn ? 140 * qty : 0);

  const checkout = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/cinematic-leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        demoSlug: "concert",
        name: form.name,
        email: form.email,
        service: qty + "x " + activeBlock.name + (vipAddOn ? " + VIP Lounge" : "") + " ($" + total + ")",
        vehicleOrUnit: activeBlock.section,
      }),
    });
    const data = await res.json();
    setOrderRef(data?.lead?.id || "NOVA-TIX");
  };

  return (
    <div className="min-h-screen bg-[#05070c] text-white">
      <CinematicNav
        currentSlug="concert"
        brand="NOVA DOME ARENA"
        accent="#f43f5e"
        ctaLabel="Tickets & VIP"
        onCtaClick={() => {
          setOrderRef(null);
          setPanelOpen(true);
        }}
      />

      <main className="mx-auto max-w-7xl px-6 pb-24 pt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <ChapterEyebrow index="01" label="Real-Time Three.js Stadium · Seat-View Dive" accent="#f43f5e" />
            <DisplayHeadline className="mt-3">
              SEE THE STAGE
              <br />
              <span className="text-rose-400">FROM YOUR SEAT.</span>
            </DisplayHeadline>
          </div>
          <div className="flex flex-wrap gap-2">
            {inSeatView && (
              <button
                type="button"
                onClick={resetOverview}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Back to Arena Overview</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setOrderRef(null);
                setPanelOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-500 px-5 py-2 text-xs font-semibold text-white hover:bg-rose-400"
            >
              <Ticket className="h-3.5 w-3.5" />
              <span>Checkout {activeBlock.name}</span>
            </button>
          </div>
        </div>

        <div className="relative mt-8 overflow-hidden rounded-3xl border border-white/15 bg-black shadow-2xl">
          <div ref={mountRef} className="h-[520px] w-full" />

          {hovered && (
            <div className="pointer-events-none absolute left-4 top-4 rounded-2xl border border-white/20 bg-black/85 px-4 py-3 backdrop-blur-md">
              <div className="font-mono text-[10px] uppercase tracking-wider" style={{ color: hovered.color }}>
                {hovered.section} · {hovered.available} left
              </div>
              <div className="font-display text-base font-semibold text-white">
                {hovered.name + " — $" + hovered.price}
              </div>
              <div className="text-xs text-white/65">Click to dive to eye-level seat view</div>
            </div>
          )}

          {inSeatView && selected && (
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/35 bg-black/85 px-4 py-3 backdrop-blur-xl">
              <div className="flex items-center gap-2.5">
                <Eye className="h-4 w-4 text-rose-400" />
                <div>
                  <div className="font-display text-sm font-semibold text-white">
                    Live Sightline: {selected.name} ({selected.section})
                  </div>
                  <div className="text-xs text-white/60">{selected.perks}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setOrderRef(null);
                  setPanelOpen(true);
                }}
                className="rounded-full bg-rose-500 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-400"
              >
                {"Reserve $" + selected.price + "/seat"}
              </button>
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {SEAT_BLOCKS.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => diveToSeat(b)}
              className={
                "rounded-2xl border p-4 text-left transition " +
                (selected?.id === b.id
                  ? "border-rose-400 bg-rose-500/15"
                  : "border-white/15 bg-[#080d16] hover:border-white/30")
              }
            >
              <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                <span style={{ color: b.color }}>{b.section}</span>
                <span className="text-white/50">{b.available} left</span>
              </div>
              <div className="mt-1 font-display text-sm font-semibold text-white">{b.name}</div>
              <div className="mt-1 font-display text-lg font-semibold text-white">{"$" + b.price}</div>
            </button>
          ))}
        </div>

        <div className="mt-8">
          <MetricStrip
            items={[
              { label: "Engine", value: "Three.js WebGL" },
              { label: "Camera Dive", value: "Eye-Level 60fps" },
              { label: "Venue Capacity", value: "18,400 Seats" },
              { label: "VIP Checkout", value: "Instant Pass" },
            ]}
          />
        </div>
      </main>

      <SidePanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        title="Tickets & VIP Checkout"
        subtitle={activeBlock.name + " · " + activeBlock.section}
        accent="#f43f5e"
      >
        {orderRef ? (
          <div className="rounded-2xl border border-emerald-400/35 bg-emerald-400/10 p-5 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
            <h3 className="mt-3 font-display text-lg font-semibold">Passes Reserved!</h3>
            <p className="mt-1 text-xs text-white/75">
              {qty + "x " + activeBlock.name + (vipAddOn ? " + VIP Backstage Lounge" : "") + " ($" + total + ") queued for " + form.email + "."}
            </p>
            <div className="mt-3 font-mono text-xs text-emerald-300">Order Ref: {orderRef}</div>
          </div>
        ) : (
          <form onSubmit={checkout} className="space-y-4">
            <div className="rounded-2xl border border-white/15 bg-black/50 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/70">Ticket Quantity</span>
                <div className="flex items-center gap-2">
                  {[1, 2, 4, 6].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setQty(n)}
                      className={
                        "h-8 w-8 rounded-lg border font-mono text-xs " +
                        (qty === n ? "border-rose-400 bg-rose-500/20 text-white" : "border-white/15 text-white/60")
                      }
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
              <label className="mt-4 flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/5 p-3">
                <div>
                  <div className="text-xs font-semibold text-white">VIP Backstage Lounge &amp; Fast Lane</div>
                  <div className="text-[11px] text-white/55">+$140 per guest · Open bar &amp; private entrance</div>
                </div>
                <input
                  type="checkbox"
                  checked={vipAddOn}
                  onChange={(e) => setVipAddOn(e.target.checked)}
                  className="h-4 w-4 accent-rose-500"
                />
              </label>
              <div className="mt-4 flex items-baseline justify-between border-t border-white/10 pt-3">
                <span className="font-mono text-xs uppercase text-white/55">Total</span>
                <span className="font-display text-2xl font-semibold text-white">{"$" + total.toLocaleString()}</span>
              </div>
            </div>

            <div>
              <label className="text-xs text-white/65">Full Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Your name"
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="text-xs text-white/65">Email for Mobile Tickets</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="fan@domain.com"
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/60 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-rose-500 py-3 text-sm font-semibold text-white hover:bg-rose-400"
            >
              Hold Seats &amp; Complete Checkout
            </button>
          </form>
        )}
      </SidePanel>
    </div>
  );
}
