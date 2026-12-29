import type { Song } from './songs.ts';

const EMOJIS = ['🎤', '🎵', '🎶', '🍆', '🥁', '🪩', '🐔', '🎷', '💃', '🕺', '🤪', '🧀'];

export const prefersReducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function songCard(song: Song): HTMLElement {
  const title = document.createElement('strong');
  title.textContent = song.title;
  const artist = document.createElement('small');
  artist.textContent = `${song.artist} · ${song.year}`;
  return card(title, artist);
}

export function wordCard(word: string): HTMLElement {
  const text = document.createElement('strong');
  text.textContent = word;
  return card(text);
}

function card(...children: HTMLElement[]): HTMLElement {
  const element = document.createElement('div');
  element.className = 'card';
  element.append(...children);
  return element;
}

export async function spinReel(
  strip: HTMLElement,
  decoys: HTMLElement[],
  result: HTMLElement,
  duration: number,
): Promise<void> {
  if (prefersReducedMotion()) {
    strip.replaceChildren(result);
    return;
  }

  const start = strip.lastElementChild ?? card();
  // The easing overshoots the result, so one more card has to sit behind it
  const cards = [start, ...decoys, result, result.cloneNode(true)];
  strip.replaceChildren(...cards);

  const offset = ((cards.length - 2) / cards.length) * 100;
  await strip.animate(
    [
      { transform: 'translateY(0)', filter: 'blur(0)' },
      { filter: 'blur(3px)', offset: 0.15 },
      { filter: 'blur(0)', offset: 0.6 },
      { transform: `translateY(-${offset}%)`, filter: 'blur(0)' },
    ],
    { duration, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1.02)' },
  ).finished;

  strip.replaceChildren(result);
  result.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.25, 0.7)' },
      { transform: 'scale(0.85, 1.2)' },
      { transform: 'scale(1.08, 0.94)' },
      { transform: 'scale(1)' },
    ],
    { duration: 500, easing: 'ease-out' },
  );
}

export function rainEmojis(count = 45): void {
  if (prefersReducedMotion()) return;

  for (let i = 0; i < count; i++) {
    const drop = document.createElement('span');
    drop.className = 'drop';
    drop.ariaHidden = 'true';
    drop.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)]!;
    drop.style.left = `${Math.random() * 100}%`;
    drop.style.fontSize = `${1.5 + Math.random() * 2.5}rem`;
    document.body.append(drop);

    const drift = Math.random() * 200 - 100;
    const turn = Math.random() * 1440 - 720;
    drop
      .animate(
        [
          { transform: 'translate(0, -15vh) rotate(0)' },
          { transform: `translate(${drift}px, 115vh) rotate(${turn}deg)` },
        ],
        {
          duration: 1600 + Math.random() * 1600,
          delay: Math.random() * 500,
          easing: 'ease-in',
          fill: 'both',
        },
      )
      .finished.then(() => drop.remove());
  }
}
