
"use client";

import {
  Trophy,
  Timer,
  RotateCw,
  Zap,
  Volume2,
  VolumeX,
  House,
} from "lucide-react";

interface GameHUDProps {
  score: number;
  ammo: number;
  maxAmmo: number;
  timeLeft: number;
  combo: number;
  isReloading: boolean;
  muted: boolean;
  onReload: () => void;
  onToggleSound: () => void;
  onExit: () => void;
}

export default function GameHUD({
  score,
  ammo,
  maxAmmo,
  timeLeft,
  combo,
  isReloading,
  muted,
  onReload,
  onToggleSound,
  onExit,
}: GameHUDProps) {
  return (
    <header className="relative z-20 w-full border-b border-white/10 bg-[#10131c] p-3 sm:p-5">

      {/* Top Bar */}
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">

        <button
          onClick={onExit}
          aria-label="Back to menu"
          className="rounded-xl border border-white/10 bg-white/5 p-3 text-gray-300"
        >
          <House size={19} />
        </button>

        <h1 className="text-lg font-black italic tracking-tight text-orange-500 sm:text-3xl">
          BODY MAMUN
        </h1>

        <button
          onClick={onToggleSound}
          aria-label={muted ? "Unmute" : "Mute"}
          className="rounded-xl border border-white/10 bg-white/5 p-3 text-gray-300"
        >
          {muted ? (
            <VolumeX size={19} />
          ) : (
            <Volume2 size={19} />
          )}
        </button>
      </div>

      {/* Statistics */}
      <div className="mx-auto mt-4 grid max-w-6xl grid-cols-3 gap-2 sm:gap-4">

        {/* Score */}
        <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-3">
          <div className="flex items-center gap-1 text-[10px] font-bold text-yellow-400 sm:text-xs">
            <Trophy size={14} />
            SCORE
          </div>

          <div className="mt-1 text-2xl font-black text-white sm:text-3xl">
            {score}
          </div>
        </div>

        {/* Timer */}
        <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3">
          <div className="flex items-center gap-1 text-[10px] font-bold text-blue-400 sm:text-xs">
            <Timer size={14} />
            TIME
          </div>

          <div
            className={`mt-1 text-2xl font-black sm:text-3xl ${
              timeLeft <= 10
                ? "animate-pulse text-red-500"
                : "text-white"
            }`}
          >
            {timeLeft}s
          </div>
        </div>

        {/* Combo */}
        <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-3">
          <div className="flex items-center gap-1 text-[10px] font-bold text-orange-400 sm:text-xs">
            <Zap size={14} />
            COMBO
          </div>

          <div className="mt-1 text-2xl font-black text-white sm:text-3xl">
            x{combo}
          </div>
        </div>
      </div>

      {/* Ammo Section */}
      <div className="mx-auto mt-3 flex max-w-6xl items-center gap-3 rounded-xl border border-white/10 bg-black/30 p-3">

        <div className="min-w-0 flex-1">

          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold tracking-widest text-gray-400">
              AMMO
            </span>

            <span className="text-sm font-black text-orange-400">
              {ammo} / {maxAmmo}
            </span>
          </div>

          <div className="flex h-3 gap-[2px] overflow-hidden rounded-sm">
            {Array.from(
              { length: maxAmmo },
              (_, index) => (
                <div
                  key={index}
                  className={`flex-1 rounded-sm transition-colors duration-150 ${
                    index < ammo
                      ? "bg-orange-500"
                      : "bg-white/10"
                  }`}
                />
              )
            )}
          </div>
        </div>

        <button
          onClick={onReload}
          disabled={isReloading || ammo === maxAmmo}
          className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 text-xs font-black text-white transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
        >
          <RotateCw
            size={18}
            className={
              isReloading ? "animate-spin" : ""
            }
          />

          {isReloading ? "LOADING" : "RELOAD"}
        </button>
      </div>
    </header>
  );
}
