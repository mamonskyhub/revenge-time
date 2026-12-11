
let audioContext: AudioContext | null = null;

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = "sine",
  volume = 0.15
) {
  try {
    audioContext ??= new AudioContext();

    const context = audioContext;

    if (context.state === "suspended") {
      void context.resume();
    }

    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(
      frequency,
      context.currentTime
    );

    gain.gain.setValueAtTime(
      volume,
      context.currentTime
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      context.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  } catch {
    // Audio is unavailable.
  }
}

export function playLaunchSound() {
  playTone(180, 0.09, "triangle", 0.12);
}

export function playHitSound() {
  playTone(700, 0.12, "sine");
  setTimeout(() => playTone(950, 0.12), 70);
}

export function playReloadSound() {
  playTone(250, 0.1, "triangle");

  setTimeout(() => {
    playTone(400, 0.12, "triangle");
  }, 250);
}

export function playEmptySound() {
  playTone(100, 0.15, "square", 0.05);
}

export function playVictorySound() {
  [523, 659, 784, 1047].forEach(
    (frequency, index) => {
      setTimeout(() => {
        playTone(frequency, 0.3, "triangle");
      }, index * 150);
    }
  );
}

export function playComboSound() {
  playTone(1000, 0.2, "sine");
}
