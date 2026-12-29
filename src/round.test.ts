import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRound } from './round.ts';

test('the clock only runs while singing, not while the reels spin', () => {
  const round = createRound(30_000);
  assert.equal(round.remaining(5_000), 30_000);

  round.resume(5_000);
  round.markFound(15_000);
  assert.equal(round.remaining(18_000), 20_000);

  round.resume(18_000);
  round.markPassed(23_000);
  assert.equal(round.remaining(60_000), 15_000);

  round.resume(60_000);
  assert.equal(round.remaining(61_000), 14_000);
});

test('found and passed songs are counted separately', () => {
  const round = createRound(30_000);
  round.resume(0);
  round.markFound(1_000);
  round.resume(1_000);
  round.markPassed(2_000);
  round.resume(2_000);
  round.markFound(3_000);

  assert.equal(round.found, 2);
  assert.equal(round.passed, 1);
});

test('an answer given once the time is up does not count', () => {
  const round = createRound(30_000);
  round.resume(0);

  assert.equal(round.markFound(30_000), false);
  assert.equal(round.markPassed(31_000), false);
  assert.equal(round.found, 0);
  assert.equal(round.passed, 0);
  assert.equal(round.remaining(45_000), 0);
});

test('a double press does not count the same song twice', () => {
  const round = createRound(30_000);
  round.resume(0);

  assert.equal(round.markFound(1_000), true);
  assert.equal(round.markFound(1_050), false);
  assert.equal(round.found, 1);
});
