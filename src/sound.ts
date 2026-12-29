let context: AudioContext | undefined;

// Browsers only allow sound from a user gesture, so the context waits for the first draw
function audio(): AudioContext {
  context ??= new AudioContext();
  if (context.state !== 'running') void context.resume();
  return context;
}

interface Note {
  from: number;
  to?: number;
  delay?: number;
  duration: number;
  volume: number;
  type: OscillatorType;
}

function playNote({ from, to = from, delay = 0, duration, volume, type }: Note): void {
  const ctx = audio();
  const start = ctx.currentTime + delay;
  const end = start + duration;

  const oscillator = ctx.createOscillator();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, end);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, end);

  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(end);
}

export function playSpin(durationMs: number): void {
  const total = durationMs / 1000;
  let gap = 0.05;
  for (let delay = 0; delay < total - 0.1; delay += gap, gap *= 1.06) {
    playNote({
      from: 500 + Math.random() * 500,
      delay,
      duration: 0.04,
      volume: 0.08,
      type: 'square',
    });
  }
}

export function playBoing(): void {
  playNote({ from: 140, to: 520, duration: 0.18, volume: 0.3, type: 'triangle' });
  playNote({ from: 520, to: 180, delay: 0.18, duration: 0.25, volume: 0.25, type: 'triangle' });
}

export function playFanfare(): void {
  [523, 659, 784].forEach((from, i) =>
    playNote({ from, delay: i * 0.11, duration: 0.14, volume: 0.12, type: 'sawtooth' }),
  );
  [523, 659, 784, 1047].forEach((from) =>
    playNote({ from, delay: 0.33, duration: 0.7, volume: 0.08, type: 'sawtooth' }),
  );
}

export function playTick(): void {
  playNote({ from: 880, duration: 0.08, volume: 0.15, type: 'square' });
}

export function playBuzzer(): void {
  playNote({ from: 220, to: 110, duration: 0.9, volume: 0.25, type: 'sawtooth' });
}
