
"use client";

import { motion } from "motion/react";
import {
  Trophy,
  RotateCcw,
  House,
  Dumbbell,
  Timer,
} from "lucide-react";

interface VictoryScreenProps {
  won: boolean;
  score: number;
  bestCombo: number;
  highScore: number;
  onRestart: () => void;
  onExit: () => void;
}

export default function VictoryScreen({
  won,
  score,
  bestCombo,
  highScore,
  onRestart,
  onExit,
}: VictoryScreenProps) {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#080b12] px-4 py-10 text-white">

      {/* Background Glow */}
      <div
        className={`pointer-events-none absolute h-96 w-96 rounded-full blur-[150px] ${
          won
            ? "bg-yellow-500/15"
            : "bg-red-500/15"
        }`}
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring" }}
        className="relative z-10 w-full max-w-lg text-center"
      >

        {/* Result Icon */}
        <motion.div
          animate={{
            y: [0, -12, 0],
            rotate: [-5, 5, -5],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
          }}
          className="mx-auto mb-7 flex h-28 w-28 items-center justify-center rounded-full border border-yellow-400/30 bg-yellow-500/10"
        >
          {won ? (
            <Trophy
              size={62}
              className="text-yellow-400"
            />
          ) : (
            <Timer
              size={62}
              className="text-orange-500"
            />
          )}
        </motion.div>

        <p className="mb-3 text-xs font-black tracking-[0.3em] text-orange-400">
          BODY MAMUN
        </p>

        <h1 className="text-4xl font-black italic leading-none tracking-tighter sm:text-6xl">
          {won ? "MISSION" : "TIME"}

          <span
            className={`block ${
              won
                ? "text-yellow-400"
                : "text-red-500"
            }`}
          >
            {won ? "COMPLETE!" : "IS UP!"}
          </span>
        </h1>

        <p className="mt-5 text-sm leading-relaxed text-gray-400 sm:text-base">
          {won
            ? "Respect Restored. Gym Reputation Saved."
            : "Even legends need another rep!"}
        </p>

        {/* Funny Dialogue */}
        <div className="mt-6 rounded-2xl border border-orange-500/20 bg-orange-500/5 p-5">
          <p className="text-lg font-bold text-orange-300">
            {won
              ? "Mamun Bhai, respect! 💪"
              : "আরেকবার চেষ্টা করো, Body Mamun!"}
          </p>
        </div>

        {/* Result Statistics */}
        <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
          {[
            {
              label: "SCORE",
              value: score,
            },
            {
              label: "BEST COMBO",
              value: `x${bestCombo}`,
            },
            {
              label: "HIGH SCORE",
              value: highScore,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-xl border border-white/10 bg-white/5 px-2 py-4"
            >
              <p className="text-[9px] font-bold tracking-wider text-gray-500 sm:text-xs">
                {item.label}
              </p>

              <p className="mt-2 text-2xl font-black text-white sm:text-3xl">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Restart Button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={onRestart}
          className="mt-7 flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-6 py-4 text-lg font-black shadow-lg"
        >
          <RotateCcw size={21} />

          {won ? "PLAY AGAIN" : "TRY AGAIN"}
        </motion.button>

        {/* Menu Button */}
        <button
          onClick={onExit}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-6 py-4 text-sm font-bold text-gray-300"
        >
          <House size={18} />
          BACK TO MENU
        </button>

        <div className="mt-7 flex items-center justify-center gap-2 text-[10px] font-bold tracking-widest text-gray-600">
          <Dumbbell size={15} />
          LEGENDS NEVER SKIP GYM
        </div>
      </motion.div>
    </main>
  );
}
