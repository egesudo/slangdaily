import { z } from "zod";
import { CATEGORIES, ExpressionSchema, type Expression } from "./schema";
import everyday from "./expressions/everyday.json";
import genz from "./expressions/genz.json";
import internet from "./expressions/internet.json";
import dating from "./expressions/dating.json";
import friends from "./expressions/friends.json";
import reactions from "./expressions/reactions.json";
import gaming from "./expressions/gaming.json";
import sentences from "./expressions/sentences.json";

export {
  CATEGORIES,
  CATEGORY_LABELS_TR,
  TONE_LABELS_TR,
  WARNING_LABELS_TR,
  ExpressionSchema,
} from "./schema";
export type { Category, Expression, Tone, Warning } from "./schema";

const FILES = {
  everyday,
  genz,
  internet,
  dating,
  friends,
  reactions,
  gaming,
  sentences,
} satisfies Record<(typeof CATEGORIES)[number], unknown>;

// Category order, then file order. Parsed once at module load so bad content fails loudly.
const ALL: Expression[] = CATEGORIES.flatMap((c) =>
  z.array(ExpressionSchema).parse(FILES[c]),
);
const BY_ID = new Map(ALL.map((e) => [e.id, e]));

export function getAllExpressions(): Expression[] {
  return ALL;
}

export function getExpression(id: string): Expression | undefined {
  return BY_ID.get(id);
}

export function getExpressions(ids: string[]): Expression[] {
  return ids.flatMap((id) => {
    const e = BY_ID.get(id);
    return e ? [e] : [];
  });
}
