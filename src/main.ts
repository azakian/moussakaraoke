import './style.css';
import { createBag } from './bag.ts';
import { rainEmojis, songCard, spinReel, wordCard } from './slot.ts';
import { SONGS } from './songs.ts';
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

let spinning = false;

async function play(): Promise<void> {
  if (spinning) return;
  spinning = true;
  machine.classList.remove('won');
  machine.classList.add('spinning');

  const song = drawSong();
  const word = drawWord();
  try {
    await Promise.all([
      spinReel(songStrip, decoys(18, SONGS, songCard), songCard(song), 1700),
      spinReel(wordStrip, decoys(30, WORDS, wordCard), wordCard(word), 2800),
    ]);
    status.textContent = `${song.title}, ${song.artist}. Mot : ${word}`;
    machine.classList.add('won');
    rainEmojis();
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
