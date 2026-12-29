export type Round = ReturnType<typeof createRound>;

export function createRound(durationMs: number) {
  let left = durationMs;
  let runningSince: number | undefined;
  let found = 0;
  let passed = 0;

  const remaining = (now: number) =>
    runningSince === undefined ? left : Math.max(0, left - (now - runningSince));

  const pause = (now: number) => {
    left = remaining(now);
    runningSince = undefined;
  };

  const canAnswer = (now: number) => runningSince !== undefined && remaining(now) > 0;

  return {
    remaining,
    pause,
    resume(now: number) {
      pause(now);
      runningSince = now;
    },
    markFound(now: number): boolean {
      if (!canAnswer(now)) return false;
      pause(now);
      found++;
      return true;
    },
    markPassed(now: number): boolean {
      if (!canAnswer(now)) return false;
      pause(now);
      passed++;
      return true;
    },
    get found() {
      return found;
    },
    get passed() {
      return passed;
    },
  };
}
