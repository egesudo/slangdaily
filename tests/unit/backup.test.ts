import { describe, expect, it } from "vitest";
import { BACKUP_VERSION, parseBackup, serializeBackup } from "@/store/backup";
import type { BackupData } from "@/store/user-store";

const data: BackupData = {
  status: [{ expressionId: "lit", state: "learned", updatedAt: 5 }],
  favorites: [{ expressionId: "lit", addedAt: 6 }],
  dailyAssignments: [{ date: "2026-12-13", expressionIds: ["lit"], createdAt: 1 }],
  events: [{ id: 1, type: "learned", expressionId: "lit", at: 5, date: "2026-12-13" }],
  practiceSessions: [],
  settings: [{ key: "inviteCode", value: "abc" }],
};

describe("backup", () => {
  it("round-trips", () => {
    const text = serializeBackup(data, new Date("2026-12-13T10:00:00Z"));
    const r = parseBackup(text);
    expect(r).toEqual({ ok: true, data });
    expect(JSON.parse(text)).toMatchObject({ app: "slangdaily", version: BACKUP_VERSION });
  });

  it("round-trips quiz results", () => {
    const withQuiz: BackupData = {
      ...data,
      events: [...data.events, { id: 2, type: "quiz_completed", at: 9, date: "2026-12-13", score: 4, total: 5 }],
    };
    expect(parseBackup(serializeBackup(withQuiz, new Date("2026-12-13T10:00:00Z")))).toEqual({ ok: true, data: withQuiz });
  });

  it("rejects non-JSON", () => {
    expect(parseBackup("{oops")).toEqual({ ok: false, errorTr: "Dosya okunamadı." });
  });

  it("rejects another app's file and wrong shapes", () => {
    const bad = { ok: false, errorTr: "Bu bir SlangDaily yedeği değil." };
    expect(parseBackup('{"app":"other"}')).toEqual(bad);
    expect(parseBackup("[1,2]")).toEqual(bad);
    expect(parseBackup(JSON.stringify({ app: "slangdaily", version: 1, exportedAt: "x", data: {} }))).toEqual(bad);
  });

  it("rejects a newer version", () => {
    const text = JSON.stringify({ app: "slangdaily", version: 2, exportedAt: "x", data });
    expect(parseBackup(text)).toEqual({
      ok: false,
      errorTr: "Bu yedek daha yeni bir sürümden, uygulamayı güncelle.",
    });
  });
});
