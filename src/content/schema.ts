import { z } from "zod";

export const CATEGORIES = [
  "everyday",
  "genz",
  "internet",
  "dating",
  "friends",
  "reactions",
  "gaming",
  "sentences",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS_TR: Record<Category, string> = {
  everyday: "Günlük Argo",
  genz: "Gen Z",
  internet: "Sosyal Medya & İnternet",
  dating: "Flört & İlişkiler",
  friends: "Arkadaşlık & Sosyal Hayat",
  reactions: "Tepkiler & Duygular",
  gaming: "Oyun & Online Kültür",
  sentences: "Doğal Cümle Yapıları",
};

export const TONES = [
  "casual",
  "sarcastic",
  "ironic",
  "humorous",
  "affectionate",
  "enthusiastic",
  "playful",
  "dismissive",
  "supportive",
  "critical",
] as const;
export type Tone = (typeof TONES)[number];

export const TONE_LABELS_TR: Record<Tone, string> = {
  casual: "Rahat",
  sarcastic: "Alaycı",
  ironic: "İronik",
  humorous: "Esprili",
  affectionate: "Sevecen",
  enthusiastic: "Coşkulu",
  playful: "Şakacı",
  dismissive: "Küçümseyici",
  supportive: "Destekleyici",
  critical: "Eleştirel",
};

export const WARNINGS = [
  "informal",
  "offensive",
  "region-specific",
  "outdated",
  "context-dependent",
] as const;
export type Warning = (typeof WARNINGS)[number];

export const WARNING_LABELS_TR: Record<Warning, string> = {
  informal: "Resmi olmayan",
  offensive: "Kırıcı olabilir",
  "region-specific": "Bölgeye özgü",
  outdated: "Eskimiş",
  "context-dependent": "Bağlama bağlı",
};

export const ExpressionSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  term: z.string().min(1),
  meaningTr: z.string().min(1),
  explanationEn: z.string().min(1),
  category: z.enum(CATEGORIES),
  register: z.enum(["everyday", "internet", "platform-specific"]),
  status: z.enum(["current", "declining", "dated"]),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
  tones: z.array(z.enum(TONES)),
  usageContext: z.string().min(1),
  avoidWhen: z.string().optional(),
  warnings: z.array(z.enum(WARNINGS)),
  regions: z.array(z.string()).optional(),
  examples: z.array(
    z.object({
      lines: z.array(
        z.object({ speaker: z.enum(["A", "B"]), text: z.string().min(1) }),
      ),
      noteTr: z.string().optional(),
    }),
  ),
  relatedIds: z.array(z.string()),
  keywords: z.array(z.string()),
  sources: z.array(z.string()).optional(),
});

export type Expression = z.infer<typeof ExpressionSchema>;
