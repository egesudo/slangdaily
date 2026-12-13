import "fake-indexeddb/auto";
import { describe, it, expect, beforeEach } from "vitest";
import { createDb } from "@/store/db";
import { DexieUserStore } from "@/store/user-store";
import { localDateKey } from "@/lib/dates";
import type { PracticeSession } from "@/store/db";

let n = 0;
let store: DexieUserStore;
beforeEach(() => {
  store = new DexieUserStore(createDb(`test-${++n}-${Math.random()}`));
});

describe("status", () => {
  it("setStatus stores state and one learned event dated by local date", async () => {
    const now = new Date(2026, 0, 5, 23, 59);
    await store.setStatus("lowkey", "learned", now);
    expect((await store.getStatusMap()).get("lowkey")).toBe("learned");
    const events = await store.listEvents();
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      type: "learned",
      expressionId: "lowkey",
      date: localDateKey(now),
      at: now.getTime(),
    });
  });

  it("writes an unlearned event on change and none when unchanged", async () => {
    await store.setStatus("a", "learned");
    await store.setStatus("a", "learned");
    expect(await store.listEvents()).toHaveLength(1);
    await store.setStatus("a", "not_learned");
    const types = (await store.listEvents()).map((e) => e.type);
    expect(types).toEqual(["learned", "unlearned"]);
  });
});

describe("favorites", () => {
  it("toggles and is independent of status", async () => {
    expect(await store.toggleFavorite("a")).toBe(true);
    expect((await store.getFavorites()).has("a")).toBe(true);
    expect((await store.getStatusMap()).has("a")).toBe(false);
    await store.setStatus("a", "learned");
    expect((await store.getFavorites()).has("a")).toBe(true);
    expect(await store.toggleFavorite("a")).toBe(false);
    expect((await store.getStatusMap()).get("a")).toBe("learned");
  });
});

describe("assignments", () => {
  it("round-trips and lists newest first", async () => {
    await store.saveAssignment("2026-12-12", ["a", "b"], new Date(2026, 11, 12));
    await store.saveAssignment("2026-12-13", ["c"], new Date(2026, 11, 13));
    expect((await store.getAssignment("2026-12-12"))?.expressionIds).toEqual(["a", "b"]);
    expect(await store.getAssignment("2026-01-01")).toBeUndefined();
    expect((await store.listAssignments()).map((a) => a.date)).toEqual([
      "2026-12-13",
      "2026-12-12",
    ]);
  });
});

describe("events", () => {
  it("listEvents filters by fromDate", async () => {
    await store.addEvent({ type: "practice_message", at: 1, date: "2026-12-01" });
    await store.addEvent({ type: "practice_message", at: 2, date: "2026-12-10" });
    expect(await store.listEvents("2026-12-05")).toHaveLength(1);
  });
});

describe("practice sessions", () => {
  const session = (id: string, createdAt: number): PracticeSession => ({
    id,
    mode: "free",
    messages: [{ role: "user", content: "hi" }],
    feedback: [null],
    createdAt,
  });

  it("getActiveSession returns the latest session without endedAt", async () => {
    await store.saveSession(session("s1", 1));
    await store.saveSession(session("s2", 2));
    expect((await store.getActiveSession())?.id).toBe("s2");
  });

  it("endActiveSession keeps the row, clears messages, writes an event", async () => {
    await store.saveSession(session("s1", 1));
    const now = new Date(2026, 5, 1, 10);
    await store.endActiveSession(now);
    expect(await store.getActiveSession()).toBeUndefined();
    const all = (await store.exportAll()).practiceSessions;
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({ id: "s1", messages: [], feedback: [], endedAt: now.getTime() });
    const events = await store.listEvents();
    expect(events.filter((e) => e.type === "practice_session")).toHaveLength(1);
  });

  it("endActiveSession with no active session does nothing", async () => {
    await store.endActiveSession();
    expect(await store.listEvents()).toEqual([]);
  });
});

describe("settings", () => {
  it("round-trips values", async () => {
    expect(await store.getSetting("theme")).toBeUndefined();
    await store.setSetting("theme", "dark");
    expect(await store.getSetting<string>("theme")).toBe("dark");
  });
});

describe("backup", () => {
  it("exportAll -> clearAll -> replaceAll restores identical data", async () => {
    await store.setStatus("a", "learned", new Date(2026, 0, 1));
    await store.toggleFavorite("b");
    await store.saveAssignment("2026-01-01", ["a"], new Date(2026, 0, 1));
    await store.setSetting("theme", "dark");
    await store.saveSession({
      id: "s",
      mode: "expression",
      expressionId: "a",
      messages: [{ role: "user", content: "x" }],
      feedback: [null],
      createdAt: 5,
    });
    const before = await store.exportAll();
    await store.clearAll();
    const empty = await store.exportAll();
    expect(empty.status).toEqual([]);
    expect(empty.events).toEqual([]);
    await store.replaceAll(before);
    expect(await store.exportAll()).toEqual(before);
  });

  it("replaceAll overwrites existing data", async () => {
    await store.setStatus("old", "learned");
    const other = new DexieUserStore(createDb(`test-other-${Math.random()}`));
    await other.setStatus("new", "learned");
    await store.replaceAll(await other.exportAll());
    const map = await store.getStatusMap();
    expect([...map.keys()]).toEqual(["new"]);
  });
});
