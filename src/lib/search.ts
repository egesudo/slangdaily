import type { Category, Expression } from "@/content/schema";

const TR_FOLD: Record<string, string> = {
  İ: "i", I: "i", ı: "i",
  ş: "s", Ş: "s", ğ: "g", Ğ: "g", ç: "c", Ç: "c",
  ö: "o", Ö: "o", ü: "u", Ü: "u",
};

/**
 * Case- and diacritic-insensitive form used for matching. Folds Turkish
 * letters explicitly (so "İ"/"I"/"ı" all become "i"), then strips remaining
 * combining marks, lowercases with the root locale, drops apostrophes and
 * collapses whitespace.
 */
export function normalizeForSearch(s: string): string {
  return s
    .replace(/[İIıŞşĞğÇçÖöÜü]/g, (c) => TR_FOLD[c])
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’ʼ`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export type StatusFilter = "all" | "learned" | "not_learned" | "favorites";

export interface SearchContext {
  learned: Set<string>;
  notLearned: Set<string>;
  favorites: Set<string>;
}

function rank(e: Expression, q: string): number {
  const term = normalizeForSearch(e.term);
  if (term.startsWith(q)) return 0;
  if (term.includes(q)) return 1;
  if (e.keywords.some((k) => normalizeForSearch(k).includes(q))) return 2;
  if (
    normalizeForSearch(e.meaningTr).includes(q) ||
    normalizeForSearch(e.explanationEn).includes(q)
  ) {
    return 3;
  }
  return -1;
}

export function searchExpressions(
  items: Expression[],
  query: string,
  filter: { category?: Category; status: StatusFilter },
  ctx: SearchContext,
): Expression[] {
  const inStatus = (id: string) => {
    switch (filter.status) {
      case "learned": return ctx.learned.has(id);
      case "not_learned": return ctx.notLearned.has(id);
      case "favorites": return ctx.favorites.has(id);
      default: return true;
    }
  };
  const filtered = items.filter(
    (e) => (!filter.category || e.category === filter.category) && inStatus(e.id),
  );
  const q = normalizeForSearch(query);
  if (!q) return filtered;
  return filtered
    .map((e, i) => ({ e, i, r: rank(e, q) }))
    .filter((x) => x.r >= 0)
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.e);
}
