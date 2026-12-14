import type { LemuMood } from "@/components/mascot/Lemu";

export type MascotContext = "today" | "empty" | "practice" | "progress" | "celebrate" | "quiz";

/** Quick Quiz moment: before answering, after an answer, or the final score band. */
export type QuizMoment = "start" | "correct" | "combo" | "wrong" | "great" | "ok" | "low";

export interface MascotState {
  context: MascotContext;
  done: number;
  total: number;
  streak: number;
  /** Active yesterday but nothing yet today: the streak ends at midnight. */
  streakAtRisk: boolean;
  hour: number;
  justLearned?: boolean;
  thinking?: boolean;
  /** Quiz context only. In the quiz, `streak` is the in-quiz combo and done/total the score. */
  quiz?: QuizMoment;
}

/** What Lemu feels. Order matters: the first matching rule wins. */
export function pickMood(s: MascotState): LemuMood {
  if (s.context === "celebrate") return "cheer";
  if (s.thinking) return "thinking";
  if (s.context === "empty") return "sleepy";
  if (s.context === "quiz") {
    const m = s.quiz ?? "start";
    return m === "combo" || m === "great" ? "cheer" : m === "correct" || m === "ok" ? "happy" : "idle";
  }
  if (s.context === "progress") return s.streakAtRisk ? "worried" : s.streak > 0 ? "happy" : "idle";
  if (s.total > 0 && s.done >= s.total) return "cheer";
  if (s.justLearned) return "happy";
  if (s.streakAtRisk && s.done === 0) return "worried";
  return "idle";
}

export function greeting(hour: number): string {
  if (hour < 12) return "Günaydın";
  if (hour < 18) return "Selam";
  return "İyi akşamlar";
}

/** Speech templates (Turkish with a sprinkle of slang, ≤ 60 chars once filled in). */
export const LINE_POOLS = {
  "today:start": [
    "{greet}! Bugün {total} yeni ifade var, let's go!",
    "{greet}! Ben Lemu. Bugünün argosu hazır, no cap.",
    "Yeni gün, yeni slang. İlk kartı açalım mı?",
    "{greet}! Bugün {total} ifadeyle level atlıyoruz.",
  ],
  "today:mid": [
    "{done}/{total} oldu. Keep going, bestie!",
    "Lowkey harika gidiyorsun: {done}/{total}.",
    "{left} ifade kaldı. Sen bunu yaparsın!",
    "{done}/{total}! Bu tempo tam bir W.",
  ],
  "today:happy": [
    "Yakaladım! Bu ifade artık senin. {done}/{total}",
    "W! {done}/{total} oldu, {left} ifade kaldı.",
    "Slay! Bir ifade daha cepte: {done}/{total}.",
    "Tak! Dilimle kaptım. {left} ifade kaldı.",
  ],
  "today:cheer": [
    "Günlük hedef tamam! Sen tam bir legend'sın.",
    "{total}/{total}! Bugün resmen slay ettin.",
    "Hepsi bitti, GG! Yarın yeni argo geliyor.",
    "Main character enerjisi: hedef tamam!",
  ],
  "today:worried": [
    "{streak} günlük serin tehlikede, hadi bir kart!",
    "Serimiz bozulmasın! Tek bir ifade yeter.",
    "Ghostlama beni! {streak} günlük seri var.",
    "Bugün henüz başlamadık, seri bekliyor...",
  ],
  "quiz:start": [
    "Hadi bakalım! 5 soru, sen hazırsın.",
    "Test zamanı! Lowkey heyecanlıyım.",
    "Bildiklerini göster bestie!",
    "5 soru, sıfır stres. Let's go!",
  ],
  "quiz:correct": [
    "Doğru! Bu iş sende.",
    "W cevap! Devam.",
    "Yakaladın, no cap!",
    "Tam isabet!",
  ],
  "quiz:combo": [
    "{streak}x seri! On fire!",
    "{streak} doğru üst üste, slay!",
    "Durdurulamıyorsun: {streak}x!",
    "Combo {streak}x! Main character enerjisi.",
  ],
  "quiz:wrong": [
    "Olsun, şimdi öğrendin. Devam!",
    "Yakın ama değil. Aşağıya bir bak.",
    "Hata yapmak öğrenmenin parçası.",
    "Sorun yok, bir dahakine kaparsın.",
  ],
  "quiz:great": [
    "{done}/{total}! Resmen slay ettin.",
    "{done}/{total}, efsane skor! GG.",
    "Bu skor tam bir W: {done}/{total}.",
    "{done}/{total}! Lemu gurur duyuyor.",
  ],
  "quiz:ok": [
    "{done}/{total}, fena değil! Bir tur daha?",
    "{done}/{total}. Tekrar listesine göz at.",
    "İyi gidiyor: {done}/{total}. Devam!",
    "{done}/{total}! Biraz tekrar, sonra full.",
  ],
  "quiz:low": [
    "{done}/{total}. Olsun, tekrar edince oturur.",
    "Zor bir turdu. Kartlara bir bak?",
    "Her uzman bir zamanlar acemiydi.",
    "{done}/{total}. Bir tur daha, sen yaparsın!",
  ],
  "progress:idle": [
    "Seriyi başlatmak için bugün bir ifade öğren.",
    "Her gün biraz: slang böyle oturur.",
    "İstatistiklerin burada. Hadi büyütelim!",
    "Az ama her gün, olay bu.",
  ],
  "progress:happy": [
    "{streak} günlük seri! Sen bir efsanesin.",
    "{streak} gün üst üste, bu iş sende.",
    "Serin {streak} gün. Lowkey gurur duydum.",
    "Böyle devam, {streak} gün ve sayıyoruz!",
  ],
  "progress:worried": [
    "{streak} günlük seri bu gece biter, kurtar onu!",
    "Seriyi bozma bestie, tek ifade yeter.",
    "Ghostlama beni! {streak} günlük seri var.",
    "Bugün bir ifade öğren, seri devam etsin.",
  ],
} as const satisfies Record<string, readonly string[]>;

type PoolKey = keyof typeof LINE_POOLS;

function poolKey(s: MascotState, mood: LemuMood): PoolKey {
  if (s.context === "quiz") return `quiz:${s.quiz ?? "start"}`;
  if (s.context === "progress") return mood === "worried" ? "progress:worried" : mood === "happy" ? "progress:happy" : "progress:idle";
  if (mood === "cheer") return "today:cheer";
  if (mood === "happy") return "today:happy";
  if (mood === "worried") return "today:worried";
  return s.done > 0 ? "today:mid" : "today:start";
}

/** Deterministic line for a state; `n` (e.g. the tap count) walks through the pool. */
export function pickLine(s: MascotState, n: number): string {
  const pool = LINE_POOLS[poolKey(s, pickMood(s))];
  const tpl = pool[((n % pool.length) + pool.length) % pool.length];
  return tpl
    .replaceAll("{greet}", greeting(s.hour))
    .replaceAll("{done}", String(s.done))
    .replaceAll("{total}", String(s.total))
    .replaceAll("{left}", String(Math.max(0, s.total - s.done)))
    .replaceAll("{streak}", String(s.streak));
}
