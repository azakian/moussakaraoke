import './style.css';
import { createBag } from './bag.ts';
import { prefersReducedMotion, rainEmojis, songCard, spinReel, wordCard } from './slot.ts';
import { SONGS } from './songs.ts';
import { playBoing, playFanfare, playSpin } from './sound.ts';
import { WORDS } from './words.ts';

const find = (selector: string) => document.querySelector<HTMLElement>(selector)!;

const machine = find('#machine');
const songStrip = find('#song');
const wordStrip = find('#word');
const status = find('#status');

const drawSong = createBag(SONGS);
const drawWord = createBag(WORDS);

const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]!;
const decoys = <T>(count: number, items: readonly T[], toCard: (item: T) => HTMLElement) =>
  Array.from({ length: count }, () => toCard(pick(items)));

const SONG_SPIN_MS = 1700;
const WORD_SPIN_MS = 2800;

let spinning = false;

async function play(): Promise<void> {
  if (spinning) return;
  spinning = true;
  machine.classList.remove('won');
  machine.classList.add('spinning');

  const song = drawSong();
  const word = drawWord();
  const animated = !prefersReducedMotion();
  if (animated) playSpin(WORD_SPIN_MS);
  try {
    await Promise.all([
      spinReel(songStrip, decoys(18, SONGS, songCard), songCard(song), SONG_SPIN_MS).then(() => {
        if (animated) playBoing();
      }),
      spinReel(wordStrip, decoys(30, WORDS, wordCard), wordCard(word), WORD_SPIN_MS),
    ]);
    status.textContent = `${song.title}, ${song.artist}. Mot : ${word}`;
    machine.classList.add('won');
    rainEmojis();
    playFanfare();
  } finally {
    machine.classList.remove('spinning');
    spinning = false;
  }
}

find('#play').addEventListener('click', play);

window.addEventListener('keydown', (event) => {
  if (event.code !== 'Space') return;
  event.preventDefault();
  if (!event.repeat) play();
});

// Firefox clicks the focused button on keyup, which would draw a second time
window.addEventListener('keyup', (event) => {
  if (event.code === 'Space') event.preventDefault();
});
