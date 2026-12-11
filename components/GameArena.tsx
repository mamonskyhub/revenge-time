"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, Zap, Crosshair, RotateCw } from "lucide-react";

interface GameArenaProps {
  ammo: number;
  isReloading: boolean;
  reaction: string;
  combo: number;
  onReload: () => void;
  onLaunch: (hit: boolean, bonus: boolean) => void;
}

const WORLD = 150000;
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
type Control = "left" | "right" | "jump" | "sprint" | "fire";
type State = { x: number; y: number; vy: number; enemy: number; enemyY: number; camera: number; moving: boolean; facing: number; enemyFacing: number; phase: number };
type Shot = { id: number; x: number; y: number; end: number; endY: number; born: number; hit: boolean };
const initial: State = { x: 120, y: 0, vy: 0, enemy: 520, enemyY: 0, camera: 0, moving: false, facing: 1, enemyFacing: 1, phase: 0 };
const keys: Record<string, Control> = { KeyA: "left", ArrowLeft: "left", KeyD: "right", ArrowRight: "right", KeyW: "jump", ArrowUp: "jump", ShiftLeft: "sprint", ShiftRight: "sprint", Space: "fire" };

export default function GameArena({ ammo, isReloading, reaction, combo, onLaunch, onReload }: GameArenaProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const width = useRef(800);
  const sim = useRef<State>({ ...initial });
  const held = useRef(new Set<string>());
  const latest = useRef({ ammo, isReloading, onLaunch });
  const shots = useRef<Shot[]>([]);
  const counter = useRef(0);
  const lastShot = useRef(-1000);
  const [view, setView] = useState<State>({ ...initial });
  const [particles, setParticles] = useState<Shot[]>([]);
  const [now, setNow] = useState(0);
  const [firing, setFiring] = useState(false);
  const [vw, setVw] = useState(800);
  useEffect(() => { latest.current = { ammo, isReloading, onLaunch }; }, [ammo, isReloading, onLaunch]);
  const active = useCallback((c: Control) => [...held.current].some(k => k.endsWith(`:${c}`)), []);
  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    const observer = new ResizeObserver(() => { width.current = el.clientWidth; setVw(el.clientWidth); });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const down = (e: KeyboardEvent) => { const c = keys[e.code]; if (!c) return; e.preventDefault(); held.current.add(`${e.code}:${c}`); };
    const up = (e: KeyboardEvent) => { const c = keys[e.code]; if (c) held.current.delete(`${e.code}:${c}`); };
    const clear = () => held.current.clear();
    window.addEventListener("keydown", down); window.addEventListener("keyup", up); window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", clear);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); window.removeEventListener("blur", clear); document.removeEventListener("visibilitychange", clear); };
  }, []);
  useEffect(() => {
    let raf = 0, previous = 0, jumpHeld = false;
    const tick = (t: number) => {
      const dt = previous ? Math.min((t - previous) / 1000, 0.035) : 0;
      previous = t;
      const s = sim.current;
      const left = active("left");
      const right = active("right");
      const sprint = active("sprint");
      // RUN alone moves in the last facing direction.
      const move = left || right ? Number(right) - Number(left) : sprint ? s.facing : 0;
      const speed = sprint ? 410 : 260;
      s.moving = move !== 0;
      if (move) s.facing = move;
      s.x = clamp(s.x + move * speed * dt, 60, WORLD - 90);
      const jump = active("jump");
      if (jump && !jumpHeld && s.y === 0) s.vy = 550;
      jumpHeld = jump;
      s.vy -= 1500 * dt; s.y = Math.max(0, s.y + s.vy * dt); if (!s.y) s.vy = 0;
      s.phase += dt;
      const gap = s.enemy - s.x;
      if (Math.abs(gap) < 300) s.enemyFacing = gap >= 0 ? 1 : -1;
      if (s.enemy > WORLD - 100) s.enemyFacing = -1;
      if (s.enemy < 100) s.enemyFacing = 1;
      s.enemy = clamp(s.enemy + s.enemyFacing * (Math.abs(gap) < 300 ? 225 : 105) * dt, 80, WORLD - 80);
      s.enemyY = Math.pow(Math.max(0, Math.sin(s.phase * 2.4)), 3) * 65;
      const desired = clamp(s.x - width.current * 0.34, 0, Math.max(0, WORLD - width.current));
      s.camera += (desired - s.camera) * Math.min(1, dt * 10);
      const game = latest.current;
      const canFire = active("fire") && game.ammo > 0 && !game.isReloading;
      if (canFire && t - lastShot.current >= 180) {
        lastShot.current = t; game.ammo -= 1;
        // Arcade range and facing check; no automatic points for off-screen targets.
        const distance = s.enemy - s.x;
        const hit = Math.abs(distance) < 540 && Math.sign(distance) === s.facing && s.enemy - s.camera > 0 && s.enemy - s.camera < width.current;
        const from = s.x + s.facing * 48;
        shots.current.push({ id: ++counter.current, x: from, y: s.y + 108, end: hit ? s.enemy : from + s.facing * 540, endY: hit ? s.enemyY + 60 : s.y + 108, born: t, hit });
        game.onLaunch(hit, false);
      }
      shots.current = shots.current.filter(p => t - p.born < 280);
      setView({ ...s }); setParticles([...shots.current]); setNow(t); setFiring(canFire);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);
  const ground = 56;
  const zone = Math.min(5, Math.floor(view.x / (WORLD / 5)) + 1);
  const zones = ["GYM STREET", "DOWNTOWN", "CENTRAL PARK", "HIGHWAY", "FINAL DISTRICT"];
  const button = (c: Control, label: string, icon: React.ReactNode) => (
    <button type="button" aria-label={label} onPointerDown={e => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); held.current.add(`${e.pointerId}:${c}`); }} onPointerUp={e => held.current.delete(`${e.pointerId}:${c}`)} onPointerCancel={e => held.current.delete(`${e.pointerId}:${c}`)} onLostPointerCapture={e => held.current.delete(`${e.pointerId}:${c}`)} className={`flex min-h-12 min-w-12 touch-none select-none flex-col items-center justify-center rounded-xl border border-white/15 px-2 text-[10px] font-black active:scale-95 ${c === "fire" ? "bg-orange-600 px-4" : "bg-slate-800"}`}>
      {icon}{label}
    </button>
  );
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-2 px-2 py-3 sm:px-5">
      <div className="flex items-center justify-between text-xs font-black tracking-wider"><span className="text-orange-400">ZONE {zone} / 05</span><span>{zones[zone-1]}</span></div>
      <div ref={viewport} className="relative isolate h-[clamp(300px,53dvh,550px)] overflow-hidden rounded-2xl border border-white/15 bg-[#262b48] select-none">
        <div className="pointer-events-none absolute inset-0" style={{backgroundImage:"url('/images/city-arena.svg')",backgroundSize:"auto 100%",backgroundRepeat:"repeat-x",backgroundPosition:`${-view.camera * .55}px bottom`}} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-slate-800/70 to-slate-950" />
        <div className="absolute inset-x-0 bottom-8 border-t-2 border-dashed border-amber-200/35" style={{transform:`translateX(${-view.camera % 32}px)`,width:"calc(100% + 32px)"}} />
        {zones.map((z,i) => <div key={z} className="pointer-events-none absolute bottom-24 rounded bg-slate-950/90 px-3 py-1 text-xs font-bold text-cyan-200" style={{left:i*(WORLD / 5)+280-view.camera}}>{z}</div>)}
        <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-black/70 px-3 py-2 text-xs"><b className="text-orange-300">CHASE VUTKU ARAFAT</b><p className="text-[10px] text-white/70">Keep up with the moving opponent</p></div>
        <div className="absolute right-3 top-3 h-9 w-28 rounded-lg border border-white/20 bg-black/70 p-2 sm:w-44"><div className="relative mt-2 h-1 rounded bg-slate-500"><span className="absolute -top-1 h-3 w-3 rounded-full bg-orange-400" style={{left:`${view.x/WORLD*100}%`}}/><span className="absolute -top-1 h-3 w-3 rounded-full bg-cyan-400" style={{left:`${view.enemy/WORLD*100}%`}}/></div></div>
        <div className="pointer-events-none absolute z-20 w-[270px] sm:w-[405px]" style={{left:view.x-view.camera,bottom:ground+view.y,transform:"translateX(-50%)"}}>
          <div className="relative aspect-[1170/1280]" style={{transform:`scaleX(${view.facing}) translateY(${view.moving ? Math.sin(view.phase*25)*4:0}px) translateX(${firing ? Math.sin(view.phase*90)*2:0}px)`}}><Image src="/images/body-mamun.png" alt="Body Mamun" fill sizes="(min-width: 640px) 405px, 270px" draggable={false} className="object-contain object-bottom drop-shadow-lg" /></div>
          <div className="mx-auto w-fit whitespace-nowrap rounded bg-black/80 px-2 py-1 text-[9px] font-black text-orange-300">BODY MAMUN</div>
        </div>
        <div className="pointer-events-none absolute z-20 w-[90px] sm:w-[135px]" style={{left:view.enemy-view.camera,bottom:ground+view.enemyY,transform:"translateX(-50%)"}}>
          <div className="absolute bottom-full left-1/2 mb-1 w-max max-w-[150px] -translate-x-1/2 rounded-lg bg-white px-2 py-1 text-center text-[10px] font-bold text-black">{reaction || "Body Mamun!"}</div>
          <div className="relative aspect-square" style={{transform:`scaleX(${view.enemyFacing}) rotate(${Math.sin(view.phase*20)*4}deg)`}}><Image src="/images/opponent-new.png" alt="Cartoon opponent" fill sizes="135px" draggable={false} className="object-contain drop-shadow-lg" /></div>
        </div>
        {particles.map(p => { const f=clamp((now-p.born)/150,0,1); return <div key={p.id} className="pointer-events-none absolute z-30" style={{left:p.x+(p.end-p.x)*f-view.camera,bottom:ground+p.y+(p.endY-p.y)*f}}>{f<1?<span className="block h-1.5 w-5 rounded-full bg-yellow-300 shadow-[0_0_10px_#facc15]"/>:p.hit?<span className="whitespace-nowrap text-lg font-black text-yellow-300">+10</span>:null}</div>; })}
        {combo>=3 && <div className="absolute left-3 top-16 rounded bg-orange-950/90 px-2 py-1 text-xs font-black text-yellow-300">COMBO x{combo}</div>}
        {(isReloading || ammo===0) && <div role="status" className={`pointer-events-none absolute inset-x-0 top-1/3 z-40 text-center text-xl font-black drop-shadow-lg ${isReloading ? "text-amber-300" : "animate-pulse text-red-400"}`}>{isReloading ? "RELOADING..." : "PLEASE RELOAD!"}</div>}
        <div className="absolute bottom-1 right-2 text-[9px] font-bold text-white/50">{Math.round(view.x)} / {WORLD} · {Math.round(vw)} viewport</div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-900 p-2 text-white">
        <div className="flex gap-1.5">{button("left","LEFT",<ArrowLeft size={20}/>)}{button("right","RIGHT",<ArrowRight size={20}/>)}{button("sprint","RUN",<Zap size={20}/>)}</div>
        <div className="flex gap-1.5">{button("jump","JUMP",<ArrowUp size={20}/>)}{button("fire","FIRE",<Crosshair size={20}/>)}<button type="button" onClick={onReload} disabled={isReloading || ammo >= 30} aria-label="Reload" className={`flex min-h-12 min-w-14 touch-manipulation flex-col items-center justify-center rounded-xl border border-white/20 px-2 text-[10px] font-black text-white active:scale-95 disabled:opacity-50 ${ammo === 0 && !isReloading ? "animate-pulse bg-red-600" : "bg-blue-600"}`}><RotateCw size={20} className={isReloading ? "animate-spin" : ""}/>{isReloading ? "WAIT" : "RELOAD"}</button></div>
      </div>
      <p className="text-center text-[10px] font-bold text-slate-400">A / D MOVE · W JUMP · SHIFT RUN · SPACE FIRE · R RELOAD</p>
    </section>
  );
}
