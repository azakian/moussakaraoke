export type Team = 0 | 1;

interface GameState {
  scores: readonly [number, number];
  turns: number;
}

export function createGame(saved?: GameState | null) {
  const scores: [number, number] = saved ? [...saved.scores] : [0, 0];
  let turns = saved?.turns ?? 0;

  const team = (): Team => (turns % 2 === 0 ? 0 : 1);

  return {
    endTurn(points: number): void {
      scores[team()] += points;
      turns++;
    },
    get scores(): readonly [number, number] {
      return scores;
    },
    get turns() {
      return turns;
    },
    get team() {
      return team();
    },
    get winner(): Team | undefined {
      if (scores[0] === scores[1]) return undefined;
      return scores[0] > scores[1] ? 0 : 1;
    },
  };
}
