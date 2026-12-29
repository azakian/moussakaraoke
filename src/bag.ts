export function createBag<T>(items: readonly T[]): () => T {
  let remaining: T[] = [];
  let last: T | undefined;

  return () => {
    if (remaining.length === 0) {
      remaining = shuffle(items);
      if (remaining.length > 1 && remaining.at(-1) === last) {
        remaining.unshift(remaining.pop()!);
      }
    }
    last = remaining.pop();
    if (last === undefined) throw new Error('Cannot draw from an empty list');
    return last;
  };
}

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}
