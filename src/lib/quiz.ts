import type { Expression } from "@/content";

export type QuizKind = "meaning" | "blank";

export interface QuizLine {
  speaker: "A" | "B";
  text: string;
  /** Character range of the hidden expression in `text`. */
  blank?: { start: number; end: number };
}

export interface QuizQuestion {
  kind: QuizKind;
  expressionId: string;
  options: { id: string; label: string }[];
  /** Id of the correct option (always the asked expression). */
  answer: string;
  lines?: QuizLine[];
}

export const QUIZ_LENGTH = 5;
const FROM_TODAY = 3;

/** mulberry32: tiny seeded PRNG, enough for shuffling. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Straight and curly apostrophes are the same letter here (both are one char, so indexes hold). */
const flatten = (s: string) => s.replace(/[’‘]/g, "'").toLowerCase();

/**
 * Where the expression appears in `text`: the term itself, or a keyword form that shares the
 * term's first 3 letters (e.g. "slayed" for "slay"). Longest form wins; whole words only.
 */
export function findTerm(e: Expression, text: string): { start: number; end: number } | null {
  const stem = flatten(e.term).slice(0, 3);
  const forms = [e.term, ...(e.keywords ?? []).filter((k) => flatten(k).startsWith(stem))]
    .map(flatten)
    .sort((a, b) => b.length - a.length);
  const hay = flatten(text);
  for (const f of forms) {
    const m = new RegExp(`(?<![a-z'])${escape(f)}(?![a-z])`).exec(hay);
    if (m) return { start: m.index, end: m.index + f.length };
  }
  return null;
}

function blankLines(e: Expression): QuizLine[] | null {
  for (const ex of e.examples) {
    for (let i = 0; i < ex.lines.length; i++) {
      const hit = findTerm(e, ex.lines[i].text);
      if (hit) return ex.lines.map((l, j) => (j === i ? { ...l, blank: hit } : { ...l }));
    }
  }
  return null;
}

function distractors(
  target: Expression,
  all: Expression[],
  label: (e: Expression) => string,
  taken: string,
  rand: () => number,
) {
  const seen = new Set([taken.toLowerCase()]);
  const out: { id: string; label: string }[] = [];
  for (const e of shuffle(all, rand)) {
    if (out.length === 3) break;
    const l = label(e);
    if (e.id === target.id || seen.has(l.toLowerCase())) continue;
    seen.add(l.toLowerCase());
    out.push({ id: e.id, label: l });
  }
  return out;
}

/**
 * Five questions: 3 from today and 2 from earlier learned expressions (topped up from today),
 * in mixed order and kinds. A blank needs the term in an example line; otherwise it is a
 * meaning question. Deterministic for a seed.
 */
export function buildQuiz({
  today,
  review,
  all,
  seed,
}: {
  today: Expression[];
  review: Expression[];
  all: Expression[];
  seed: number;
}): QuizQuestion[] {
  const rand = rng(seed);
  const todayIds = new Set(today.map((e) => e.id));
  const fromToday = shuffle(today, rand);
  const fromReview = shuffle(
    review.filter((e) => !todayIds.has(e.id)),
    rand,
  ).slice(0, QUIZ_LENGTH - FROM_TODAY);
  const picked = [...fromToday.slice(0, QUIZ_LENGTH - fromReview.length), ...fromReview];
  let blankTurn = rand() < 0.5;

  return shuffle(picked, rand).map((e) => {
    const lines = blankTurn ? blankLines(e) : null;
    blankTurn = !blankTurn;
    if (lines) {
      const hit = lines.find((l) => l.blank)!;
      const label = hit.text.slice(hit.blank!.start, hit.blank!.end);
      const options = shuffle([{ id: e.id, label }, ...distractors(e, all, (x) => x.term, label, rand)], rand);
      return { kind: "blank", expressionId: e.id, options, answer: e.id, lines };
    }
    const options = shuffle(
      [{ id: e.id, label: e.meaningTr }, ...distractors(e, all, (x) => x.meaningTr, e.meaningTr, rand)],
      rand,
    );
    return { kind: "meaning", expressionId: e.id, options, answer: e.id };
  });
}
