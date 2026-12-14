/** Today's swipe deck: pure ordering and gesture decisions. */

export type SwipeResult = "learned" | "later";

/** Not-learned ids in their original order, with deferred ids moved to the back (in deferral order). */
export function deckOrder(ids: string[], isLearned: (id: string) => boolean, deferred: string[]): string[] {
  const open = ids.filter((id) => !isLearned(id));
  const later = deferred.filter((id, i) => open.includes(id) && deferred.lastIndexOf(id) === i);
  return [...open.filter((id) => !later.includes(id)), ...later];
}

/** Move `id` to the back of the deferral list (each id at most once). */
export function defer(deferred: string[], id: string): string[] {
  return [...deferred.filter((d) => d !== id), id];
}

export const SWIPE_RATIO = 0.3;
export const FLING_VELOCITY = 0.5; // px per ms
export const FLING_MIN = 24; // px

/** Decide what a released drag means: past 30% of the width, or a quick fling of at least 24px. */
export function swipeDecision(dx: number, velocity: number, width: number): SwipeResult | null {
  const far = Math.abs(dx) >= width * SWIPE_RATIO;
  const fling = Math.abs(velocity) >= FLING_VELOCITY && Math.abs(dx) >= FLING_MIN && Math.sign(velocity) === Math.sign(dx);
  if (!far && !fling) return null;
  return dx > 0 ? "learned" : "later";
}
