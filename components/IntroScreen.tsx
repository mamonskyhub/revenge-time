
"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { Play, Dumbbell, Zap } from "lucide-react";

interface IntroScreenProps {
  onStart: () => void;
}

export default function IntroScreen({
  onStart,
}: IntroScreenProps) {
  return (
    <main className="relative flex min-h-dvh w-full items-center justify-center overflow-hidden bg-[#080b12] px-4 py-10 text-white">

      {/* Background Effects */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-0 top-0 h-72 w-72 rounded-full bg-red-600/20 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-orange-500/20 blur-[120px]" />
      </div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 flex w-full max-w-xl flex-col items-center text-center"
      >

        {/* Badge */}
        <div className="mb-5 flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-2 text-xs font-bold tracking-widest text-orange-400">
          <Zap size={14} />
          THE GYM LEGEND
        </div>

        {/* Game Title */}
        <motion.h1
          initial={{ scale: 0.7 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 120 }}
          className="text-5xl font-black italic leading-none tracking-tighter sm:text-7xl md:text-8xl"
        >
          BODY
          <span className="block bg-gradient-to-r from-orange-400 to-red-600 bg-clip-text text-transparent">
            MAMUN
          </span>
        </motion.h1>

        <p className="mt-3 text-xs font-bold tracking-[0.35em] text-gray-400 sm:text-sm">
          RESPECT RECOVERY
        </p>

        {/* Rival Character */}
        <motion.div
          animate={{ y: [0, -7, 0] }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative mb-6 mt-12"
        >
          <div className="absolute -inset-2 rounded-3xl bg-orange-500/20 blur-xl" />

          <div className="relative h-44 w-40 overflow-hidden rounded-2xl border-2 border-orange-500/50 sm:h-56 sm:w-48">
            <Image
              src="/images/rival.jpeg"
              alt="Game rival"
              fill
              priority
              sizes="(max-width: 640px) 160px, 192px"
              className="object-cover object-top"
            />
          </div>

          {/* Dialogue Bubble */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8 }}
            className="absolute -right-6 -top-6 rotate-6 whitespace-nowrap rounded-xl bg-white px-4 py-3 text-sm font-black text-black shadow-xl"
          >
            Oii Body Mamun! 😂
          </motion.div>
        </motion.div>

        {/* Story */}
        <h2 className="text-xl font-bold sm:text-2xl">
          সে তোমাকে Body Mamun বলে ডেকেছে!
        </h2>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-gray-400 sm:text-base">
          এবার তাকে দেখিয়ে দেওয়ার সময় এসেছে,
          জিমের আসল Legend কে!
        </p>

        {/* Start Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onStart}
          className="mt-8 flex w-full max-w-xs items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-8 py-5 text-lg font-black tracking-wider shadow-[0_0_35px_rgba(249,115,22,0.3)]"
        >
          <Play size={23} fill="currentColor" />
          START GAME
        </motion.button>

        <div className="mt-6 flex items-center gap-2 text-xs tracking-wider text-gray-500">
          <Dumbbell size={16} />
          BUILT DIFFERENT. TRAINED DIFFERENT.
        </div>
      </motion.div>
    </main>
  );
}
