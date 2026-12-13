export function orderPickerCandidates(
  todayIds: string[],
  notLearnedIds: string[],
  allIds: string[],
): string[] {
  return [...new Set([...todayIds, ...notLearnedIds, ...allIds])];
}

export function pickChallengeTarget(
  todayIds: string[],
  notLearnedIds: string[],
  allIds: string[],
  rand: () => number,
): string {
  const preferred = [...new Set([...todayIds, ...notLearnedIds])];
  const pool = preferred.length > 0 ? preferred : allIds;
  return pool[Math.min(pool.length - 1, Math.floor(rand() * pool.length))];
}
