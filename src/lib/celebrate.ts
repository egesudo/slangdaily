/** True only on the visit's transition to "all of today's cards learned", once per day. */
export function shouldCelebrate(
  prevLearned: number,
  learned: number,
  total: number,
  celebratedDate: string | undefined,
  today: string,
): boolean {
  return learned === total && total > 0 && prevLearned < total && celebratedDate !== today;
}
