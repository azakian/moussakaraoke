import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBag } from './bag.ts';

test('a full evening goes through every item before any repeat', () => {
  const items = Array.from({ length: 50 }, (_, i) => i);
  const draw = createBag(items);

  for (let round = 0; round < 3; round++) {
    const drawn = items.map(() => draw());
    assert.deepEqual(new Set(drawn), new Set(items));
  }
});

test('the same item never comes out twice in a row when the bag refills', () => {
  const draw = createBag(['a', 'b']);
  let previous = draw();

  for (let i = 0; i < 500; i++) {
    const current = draw();
    assert.notEqual(current, previous);
    previous = current;
  }
});
