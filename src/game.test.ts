import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createGame } from './game.ts';

test('each round adds up for the team that sang, and the teams take turns', () => {
  const game = createGame();
  assert.equal(game.team, 0);
  game.endTurn(3);
  assert.equal(game.team, 1);
  game.endTurn(5);
  assert.equal(game.team, 0);
  game.endTurn(4);

  assert.deepEqual(game.scores, [7, 5]);
});

test('a round without any song found still hands over to the other team', () => {
  const game = createGame();
  game.endTurn(0);

  assert.equal(game.team, 1);
  assert.deepEqual(game.scores, [0, 0]);
});

test('the team with the most points wins, and a tie has no winner', () => {
  const game = createGame();
  game.endTurn(2);
  assert.equal(game.winner, 0);
  game.endTurn(2);
  assert.equal(game.winner, undefined);
  game.endTurn(0);
  game.endTurn(1);
  assert.equal(game.winner, 1);
});

test('a game reloaded between two rounds goes on with the same totals and team', () => {
  const game = createGame();
  game.endTurn(3);

  const reloaded = createGame(JSON.parse(JSON.stringify(game)));
  assert.equal(reloaded.team, 1);
  reloaded.endTurn(4);
  assert.deepEqual(reloaded.scores, [3, 4]);
  assert.equal(reloaded.turns, 2);
});
