import './style.css';
import { createBag } from './bag.ts';
import { createGame, type Team } from './game.ts';
import { createRound, type Round } from './round.ts';
import { prefersReducedMotion, rainEmojis, songCard, spinReel, wordCard } from './slot.ts';
import { SONGS } from './songs.ts';
import { playBoing, playBuzzer, playFanfare, playSpin, playTick } from './sound.ts';
import { WORDS } from './words.ts';

const find = (selector: string) => document.querySelector<HTMLElement>(selector)!;

const machine = find('#machine');
const songStrip = find('#song');
const wordStrip = find('#word');
const status = find('#status');
const playButton = find('#play');
const passButton = find('#pass');
const passHint = find('#pass-hint');
const roundLine = find('#round');
const clock = find('#clock');
const score = find('#score');
const teams = find('#teams');
const teamTiles = [...teams.querySelectorAll<HTMLElement>('.team')];
const finishButton = find('#finish');
const durations = document.querySelector<HTMLFieldSetElement>('#durations')!;

const drawSong = createBag(SONGS);
const drawWord = createBag(WORDS);

const pick = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]!;
const decoys = <T>(count: number, items: readonly T[], toCard: (item: T) => HTMLElement) =>
  Array.from({ length: count }, () => toCard(pick(items)));

const SONG_SPIN_MS = 1700;
const WORD_SPIN_MS = 2800;

const URGENT_SECONDS = 5;
const ROUND_OVER_LOCK_MS = 1000;
const DURATION_KEY = 'moussakaraoke.duration';
const GAME_KEY = 'moussakaraoke.game';

let phase: 'ready' | 'drawing' | 'singing' | 'over' = 'ready';
let round: Round | undefined;
let game = createGame(JSON.parse(localStorage.getItem(GAME_KEY) ?? 'null'));
let ticker: number | undefined;
let lastSecond = 0;

async function draw(): Promise<void> {
  phase = 'drawing';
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
    phase = 'ready';
  }
}

const count = (total: number, noun: string) => `${total} ${noun}${total > 1 ? 's' : ''}`;
const scoreText = ({ found, passed }: Round) =>
  `${count(found, 'trouvée')}, ${count(passed, 'passée')}`;

const teamName = (team: Team) => teamTiles[team]!.querySelector('.name')!.textContent;

function renderTeams(): void {
  teamTiles.forEach((tile, team) => {
    tile.querySelector('.total')!.textContent = String(game.scores[team]);
    tile.ariaCurrent = String(team === game.team);
  });
  finishButton.hidden = round !== undefined || game.turns === 0;
}

function showRoundControls(active: boolean): void {
  durations.disabled = active;
  passButton.hidden = !active;
  passHint.hidden = !active;
  clock.hidden = !active;
}

function refreshClock(current: Round): void {
  const seconds = Math.ceil(current.remaining(performance.now()) / 1000);
  clock.textContent = `${seconds} s`;
  const urgent = seconds <= URGENT_SECONDS;
  clock.classList.toggle('urgent', urgent);
  if (urgent && seconds > 0 && seconds !== lastSecond) playTick();
  lastSecond = seconds;
}

function startRound(seconds: number): void {
  round = createRound(seconds * 1000);
  lastSecond = seconds;
  renderTeams();
  showRoundControls(true);
  roundLine.hidden = false;
  playButton.textContent = 'Trouvé !';
  void singNext(round);
}

async function singNext(current: Round): Promise<void> {
  refreshClock(current);
  score.textContent = scoreText(current);
  await draw();
  phase = 'singing';
  current.resume(performance.now());
  ticker = window.setInterval(() => {
    refreshClock(current);
    if (current.remaining(performance.now()) === 0) endRound(current);
  }, 100);
}

function endRound(current: Round): void {
  clearInterval(ticker);
  round = undefined;
  phase = 'over';
  machine.classList.remove('won');
  showRoundControls(false);
  const singers = teamName(game.team);
  game.endTurn(current.found);
  localStorage.setItem(GAME_KEY, JSON.stringify(game));
  renderTeams();
  const summary = `Manche ${game.turns}, ${singers} : ${scoreText(current)}. Au tour des ${teamName(game.team)} !`;
  score.textContent = summary;
  status.textContent = `Temps écoulé. ${summary}`;
  playButton.textContent = 'Manche suivante !';
  playBuzzer();
  // Someone hammering "Trouvé" at the buzzer must not start the next round
  setTimeout(() => (phase = 'ready'), ROUND_OVER_LOCK_MS);
}

function finishGame(): void {
  if (phase !== 'ready' || round) return;
  const { scores, winner } = game;
  const result =
    winner === undefined
      ? `Égalité, ${scores[0]} partout !`
      : `Les ${teamName(winner)} gagnent ${Math.max(...scores)} à ${Math.min(...scores)} !`;
  score.textContent = result;
  status.textContent = result;
  roundLine.hidden = false;
  // The final scores stay on screen until the next game starts
  teamTiles.forEach((tile, team) => (tile.ariaCurrent = String(team === winner)));
  finishButton.hidden = true;
  playButton.textContent = 'Nouvelle partie !';
  localStorage.removeItem(GAME_KEY);
  game = createGame();
  rainEmojis();
  playFanfare();
}

function answer(kind: 'found' | 'passed'): void {
  if (phase !== 'singing' || !round) return;
  const now = performance.now();
  const counted = kind === 'found' ? round.markFound(now) : round.markPassed(now);
  if (!counted) return;
  clearInterval(ticker);
  void singNext(round);
}

const selectedDuration = () =>
  Number(durations.querySelector<HTMLInputElement>('input:checked')!.value);

function play(): void {
  if (round) return answer('found');
  if (phase !== 'ready') return;
  const seconds = selectedDuration();
  if (seconds > 0) startRound(seconds);
  else void draw();
}

const savedDuration = localStorage.getItem(DURATION_KEY);
for (const input of durations.querySelectorAll('input')) {
  if (input.value === savedDuration) input.checked = true;
}
teams.hidden = selectedDuration() === 0;
renderTeams();

durations.addEventListener('change', () => {
  const seconds = selectedDuration();
  localStorage.setItem(DURATION_KEY, String(seconds));
  teams.hidden = seconds === 0;
  if (seconds === 0) {
    roundLine.hidden = true;
    playButton.textContent = 'Lancer !';
  }
});

playButton.addEventListener('click', play);
passButton.addEventListener('click', () => answer('passed'));
finishButton.addEventListener('click', finishGame);

window.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'p' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    if (!event.repeat) answer('passed');
    return;
  }
  if (event.code !== 'Space') return;
  event.preventDefault();
  if (!event.repeat) play();
});

// Firefox clicks the focused button on keyup, which would draw a second time
window.addEventListener('keyup', (event) => {
  if (event.code === 'Space') event.preventDefault();
});
