import { z } from "zod";
import type { BackupData } from "./user-store";

export const BACKUP_VERSION = 1;

const BackupDataSchema = z.object({
  status: z.array(
    z.object({
      expressionId: z.string(),
      state: z.enum(["learned", "not_learned"]),
      updatedAt: z.number(),
    }),
  ),
  favorites: z.array(z.object({ expressionId: z.string(), addedAt: z.number() })),
  dailyAssignments: z.array(
    z.object({ date: z.string(), expressionIds: z.array(z.string()), createdAt: z.number() }),
  ),
  events: z.array(
    z.object({
      id: z.number().optional(),
      type: z.enum(["learned", "unlearned", "practice_message", "practice_session", "quiz_completed"]),
      expressionId: z.string().optional(),
      at: z.number(),
      date: z.string(),
      score: z.number().optional(),
      total: z.number().optional(),
    }),
  ),
  practiceSessions: z.array(
    z.object({
      id: z.string(),
      mode: z.string(),
      expressionId: z.string().optional(),
      messages: z.array(z.object({ role: z.string(), content: z.string() }).passthrough()),
      feedback: z.array(z.unknown()),
      createdAt: z.number(),
      endedAt: z.number().optional(),
    }).passthrough(),
  ),
  settings: z.array(z.object({ key: z.string(), value: z.unknown() })),
});

export const BackupFileSchema = z.object({
  app: z.literal("slangdaily"),
  version: z.number().int(),
  exportedAt: z.string(),
  data: BackupDataSchema,
});

export type ParsedBackup = { ok: true; data: BackupData } | { ok: false; errorTr: string };

export function serializeBackup(data: BackupData, now: Date): string {
  return JSON.stringify(
    { app: "slangdaily", version: BACKUP_VERSION, exportedAt: now.toISOString(), data },
    null,
    2,
  );
}

export function parseBackup(text: string): ParsedBackup {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, errorTr: "Dosya okunamadı." };
  }
  const notBackup = { ok: false, errorTr: "Bu bir SlangDaily yedeği değil." } as const;
  if (typeof raw !== "object" || raw === null || (raw as { app?: unknown }).app !== "slangdaily") {
    return notBackup;
  }
  const version = (raw as { version?: unknown }).version;
  if (typeof version === "number" && version > BACKUP_VERSION) {
    return { ok: false, errorTr: "Bu yedek daha yeni bir sürümden, uygulamayı güncelle." };
  }
  const parsed = BackupFileSchema.safeParse(raw);
  if (!parsed.success) return notBackup;
  return { ok: true, data: parsed.data.data as BackupData };
}
