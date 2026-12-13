import type { DailyAssignment, StatusState } from "@/store/db";

export interface VocabInput {
  contentIds: Set<string>;
  statusMap: Map<string, StatusState>;
  assignments: DailyAssignment[];
  today: string;
}

/**
 * learned: status "learned". notLearned: status "not_learned", or assigned on
 * a day before today and never marked learned. Both follow content order and
 * ignore ids no longer in the content.
 */
export function deriveVocabLists({ contentIds, statusMap, assignments, today }: VocabInput): {
  learned: string[];
  notLearned: string[];
} {
  const pastAssigned = new Set(
    assignments.filter((a) => a.date < today).flatMap((a) => a.expressionIds),
  );
  const learned: string[] = [];
  const notLearned: string[] = [];
  for (const id of contentIds) {
    const state = statusMap.get(id);
    if (state === "learned") learned.push(id);
    else if (state === "not_learned" || pastAssigned.has(id)) notLearned.push(id);
  }
  return { learned, notLearned };
}
