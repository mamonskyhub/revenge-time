
"use client";

import {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

import IntroScreen from "./IntroScreen";
import GameArena from "./GameArena";
import GameHUD from "./GameHUD";
import VictoryScreen from "./VictoryScreen";

import {
  GAME_CONFIG,
  REACTIONS,
} from "@/lib/gameConfig";

import {
  playLaunchSound,
  playHitSound,
  playReloadSound,
  playEmptySound,
  playVictorySound,
  playComboSound,
} from "@/lib/soundEffects";

type GameStatus = "intro" | "playing" | "won" | "lost";

export default function Game() {
  // =====================================
  // GAME STATES
  // =====================================

  const [status, setStatus] =
    useState<GameStatus>("intro");

  const [score, setScore] = useState(0);

  const [ammo, setAmmo] = useState(
    GAME_CONFIG.MAX_AMMO
  );

  const [timeLeft, setTimeLeft] = useState(
    GAME_CONFIG.GAME_DURATION
  );

  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const [isReloading, setIsReloading] =
    useState(false);

  const [muted, setMuted] = useState(false);
  const [reaction, setReaction] = useState("");

  const reloadTimeout = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  const reactionTimeout = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  const ammoRef = useRef(GAME_CONFIG.MAX_AMMO);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const reloadingRef = useRef(false);
  const statusRef = useRef<GameStatus>("intro");

  // =====================================
  // CLEAR ACTIVE TIMEOUTS
  // =====================================

  const clearTimers = useCallback(() => {
    if (reloadTimeout.current) {
      clearTimeout(reloadTimeout.current);
      reloadTimeout.current = null;
    }

    if (reactionTimeout.current) {
      clearTimeout(reactionTimeout.current);
      reactionTimeout.current = null;
    }
  }, []);

  useEffect(() => {
    return clearTimers;
  }, [clearTimers]);

  // =====================================
  // START GAME
  // =====================================

  const startGame = useCallback(() => {
    clearTimers();

    let savedHighScore = 0;

    try {
      savedHighScore =
        Number(
          localStorage.getItem(
            "body-mamun-high-score"
          )
        ) || 0;
    } catch {
      // Local storage unavailable.
    }

    setHighScore(savedHighScore);

    ammoRef.current = GAME_CONFIG.MAX_AMMO;
    scoreRef.current = 0;
    comboRef.current = 0;
    reloadingRef.current = false;
    statusRef.current = "playing";

    setScore(0);
    setAmmo(GAME_CONFIG.MAX_AMMO);
    setTimeLeft(GAME_CONFIG.GAME_DURATION);
    setCombo(0);
    setBestCombo(0);
    setIsReloading(false);
    setReaction("");
    setStatus("playing");
  }, [clearTimers]);

  // =====================================
  // FINISH GAME
  // =====================================

  const finishGame = useCallback(
    (won: boolean) => {
      if (statusRef.current !== "playing") {
        return;
      }

      clearTimers();

      const nextStatus = won ? "won" : "lost";

      statusRef.current = nextStatus;
      reloadingRef.current = false;

      setIsReloading(false);
      setReaction("");
      setStatus(nextStatus);

      let previousHighScore = 0;

      try {
        previousHighScore =
          Number(
            localStorage.getItem(
              "body-mamun-high-score"
            )
          ) || 0;

        const newHighScore = Math.max(
          previousHighScore,
          scoreRef.current
        );

        localStorage.setItem(
          "body-mamun-high-score",
          String(newHighScore)
        );

        setHighScore(newHighScore);
      } catch {
        setHighScore((previous) =>
          Math.max(previous, scoreRef.current)
        );
      }

      if (won && !muted) {
        playVictorySound();
      }
    },
    [clearTimers, muted]
  );

  // =====================================
  // GAME COUNTDOWN
  // =====================================

  useEffect(() => {
    if (status !== "playing") return;

    const interval = window.setInterval(() => {
      setTimeLeft((previous) =>
        Math.max(0, previous - 1)
      );
    }, 1000);

    return () => {
      window.clearInterval(interval);
    };
  }, [status]);

  useEffect(() => {
    if (status === "playing" && timeLeft === 0) {
      finishGame(false);
    }
  }, [status, timeLeft, finishGame]);

  // =====================================
  // RELOAD SYSTEM
  // =====================================

  const reload = useCallback(() => {
    if (
      statusRef.current !== "playing" ||
      reloadingRef.current ||
      ammoRef.current === GAME_CONFIG.MAX_AMMO
    ) {
      return;
    }

    reloadingRef.current = true;
    setIsReloading(true);

    if (!muted) {
      playReloadSound();
    }

    reloadTimeout.current = setTimeout(() => {
      reloadTimeout.current = null;

      if (statusRef.current !== "playing") {
        return;
      }

      ammoRef.current = GAME_CONFIG.MAX_AMMO;
      reloadingRef.current = false;

      setAmmo(GAME_CONFIG.MAX_AMMO);
      setIsReloading(false);
    }, GAME_CONFIG.RELOAD_TIME);
  }, [muted]);

  // =====================================
  // KEYBOARD CONTROLS
  // =====================================

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.repeat) return;

      if (event.key.toLowerCase() === "r") {
        event.preventDefault();
        reload();
      }
    }

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [reload]);

  // =====================================
  // STICKER LAUNCH & SCORE SYSTEM
  // =====================================

  const handleLaunch = useCallback(
    (hit: boolean, bonus: boolean) => {
      if (
        statusRef.current !== "playing" ||
        reloadingRef.current
      ) {
        return;
      }

      if (ammoRef.current <= 0) {
        if (!muted) {
          playEmptySound();
        }

        return;
      }

      // Reduce ammo.
      ammoRef.current -= 1;
      setAmmo(ammoRef.current);

      if (!muted) {
        playLaunchSound();
      }

      // Missed target.
      if (!hit) {
        comboRef.current = 0;
        setCombo(0);
        setReaction("");
        return;
      }

      // Successful target hit.
      comboRef.current += 1;

      const nextCombo = comboRef.current;

      setCombo(nextCombo);

      setBestCombo((previous) =>
        Math.max(previous, nextCombo)
      );

      // Calculate points.
      const points = bonus
        ? GAME_CONFIG.BONUS_SCORE
        : GAME_CONFIG.HIT_SCORE;

      scoreRef.current += points;

      setScore(scoreRef.current);

      // Play hit sound.
      if (!muted) {
        if (nextCombo % 5 === 0) {
          playComboSound();
        } else {
          playHitSound();
        }
      }

      // Funny reaction.
      const randomReaction =
        REACTIONS[
          Math.floor(
            Math.random() * REACTIONS.length
          )
        ];

      setReaction(randomReaction);

      if (reactionTimeout.current) {
        clearTimeout(reactionTimeout.current);
      }

      reactionTimeout.current = setTimeout(() => {
        setReaction("");
        reactionTimeout.current = null;
      }, 1300);

      // Victory condition.
      if (
        scoreRef.current >= GAME_CONFIG.WIN_SCORE
      ) {
        finishGame(true);
      }
    },
    [muted, finishGame]
  );

  // =====================================
  // RETURN TO MENU
  // =====================================

  const exitGame = useCallback(() => {
    clearTimers();

    statusRef.current = "intro";
    reloadingRef.current = false;

    setStatus("intro");
    setIsReloading(false);
    setReaction("");
  }, [clearTimers]);

  // =====================================
  // INTRO SCREEN
  // =====================================

  if (status === "intro") {
    return <IntroScreen onStart={startGame} />;
  }

  // =====================================
  // RESULT SCREEN
  // =====================================

  if (status === "won" || status === "lost") {
    return (
      <VictoryScreen
        won={status === "won"}
        score={score}
        bestCombo={bestCombo}
        highScore={highScore}
        onRestart={startGame}
        onExit={exitGame}
      />
    );
  }

  // =====================================
  // MAIN GAME SCREEN
  // =====================================

  return (
    <main className="flex min-h-dvh w-full flex-col overflow-hidden bg-[#080b12] text-white">
      <GameHUD
        score={score}
        ammo={ammo}
        maxAmmo={GAME_CONFIG.MAX_AMMO}
        timeLeft={timeLeft}
        combo={combo}
        isReloading={isReloading}
        muted={muted}
        onReload={reload}
        onToggleSound={() =>
          setMuted((previous) => !previous)
        }
        onExit={exitGame}
      />

      {/* Mission Progress */}
      <div className="mx-auto w-full max-w-6xl px-4 pt-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[10px] font-black tracking-widest text-gray-400">
            MISSION PROGRESS
          </span>

          <span className="text-xs font-black text-orange-400">
            {Math.min(
              100,
              Math.round(
                (score / GAME_CONFIG.WIN_SCORE) * 100
              )
            )}
            %
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-orange-600 to-yellow-400 transition-all duration-300"
            style={{
              width: `${Math.min(
                100,
                (score / GAME_CONFIG.WIN_SCORE) * 100
              )}%`,
            }}
          />
        </div>
      </div>

      {/* Game Arena */}
      <GameArena
        ammo={ammo}
        isReloading={isReloading}
        reaction={reaction}
        combo={combo}
        onLaunch={handleLaunch}
        onReload={reload}
      />

      {/* Footer */}
      <footer className="border-t border-white/5 px-4 py-3 text-center">
        <p className="text-[10px] font-bold tracking-widest text-gray-600">
          BODY MAMUN — THE GYM LEGEND
        </p>
      </footer>
    </main>
  );
}
