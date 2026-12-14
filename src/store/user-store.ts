import { localDateKey } from "@/lib/dates";
import {
  createDb,
  type DailyAssignment,
  type FavoriteRecord,
  type PracticeSession,
  type SettingRecord,
  type SlangDB,
  type StatusRecord,
  type StatusState,
  type UserEvent,
} from "./db";

export interface BackupData {
  status: StatusRecord[];
  favorites: FavoriteRecord[];
  dailyAssignments: DailyAssignment[];
  events: UserEvent[];
  practiceSessions: PracticeSession[];
  settings: SettingRecord[];
}

export interface UserStore {
  getStatusMap(): Promise<Map<string, StatusState>>;
  setStatus(id: string, state: StatusState, now?: Date): Promise<void>;
  getFavorites(): Promise<Set<string>>;
  listFavorites(): Promise<FavoriteRecord[]>;
  toggleFavorite(id: string): Promise<boolean>;
  getAssignment(date: string): Promise<DailyAssignment | undefined>;
  saveAssignment(date: string, ids: string[], now?: Date): Promise<void>;
  listAssignments(): Promise<DailyAssignment[]>;
  addEvent(e: Omit<UserEvent, "id">): Promise<void>;
  listEvents(fromDate?: string): Promise<UserEvent[]>;
  getActiveSession(): Promise<PracticeSession | undefined>;
  saveSession(s: PracticeSession): Promise<void>;
  endActiveSession(now?: Date): Promise<void>;
  getSetting<T>(key: string): Promise<T | undefined>;
  setSetting(key: string, value: unknown): Promise<void>;
  exportAll(): Promise<BackupData>;
  replaceAll(data: BackupData): Promise<void>;
  clearAll(): Promise<void>;
}

export class DexieUserStore implements UserStore {
  constructor(private db: SlangDB = createDb()) {}

  async getStatusMap() {
    const rows = await this.db.status.toArray();
    return new Map(rows.map((r) => [r.expressionId, r.state] as const));
  }

  async setStatus(id: string, state: StatusState, now = new Date()) {
    const { db } = this;
    await db.transaction("rw", db.status, db.events, async () => {
      const prev = await db.status.get(id);
      // An id with no record counts as not_learned.
      if ((prev?.state ?? "not_learned") === state) {
        if (!prev) await db.status.put({ expressionId: id, state, updatedAt: now.getTime() });
        return;
      }
      await db.status.put({ expressionId: id, state, updatedAt: now.getTime() });
      await db.events.add({
        type: state === "learned" ? "learned" : "unlearned",
        expressionId: id,
        at: now.getTime(),
        date: localDateKey(now),
      });
    });
  }

  async getFavorites() {
    const rows = await this.db.favorites.toArray();
    return new Set(rows.map((r) => r.expressionId));
  }

  async listFavorites() {
    return this.db.favorites.toArray();
  }

  async toggleFavorite(id: string) {
    const { favorites } = this.db;
    return this.db.transaction("rw", favorites, async () => {
      if (await favorites.get(id)) {
        await favorites.delete(id);
        return false;
      }
      await favorites.put({ expressionId: id, addedAt: Date.now() });
      return true;
    });
  }

  getAssignment(date: string) {
    return this.db.dailyAssignments.get(date);
  }

  async saveAssignment(date: string, ids: string[], now = new Date()) {
    await this.db.dailyAssignments.put({
      date,
      expressionIds: ids,
      createdAt: now.getTime(),
    });
  }

  async listAssignments() {
    return this.db.dailyAssignments.orderBy("date").reverse().toArray();
  }

  async addEvent(e: Omit<UserEvent, "id">) {
    await this.db.events.add({ ...e });
  }

  async listEvents(fromDate?: string) {
    const { events } = this.db;
    return fromDate
      ? events.where("date").aboveOrEqual(fromDate).sortBy("id")
      : events.orderBy("id").toArray();
  }

  async getActiveSession() {
    const rows = await this.db.practiceSessions.orderBy("createdAt").reverse().toArray();
    return rows.find((s) => s.endedAt === undefined);
  }

  async saveSession(s: PracticeSession) {
    await this.db.practiceSessions.put(s);
  }

  async endActiveSession(now = new Date()) {
    const { db } = this;
    await db.transaction("rw", db.practiceSessions, db.events, async () => {
      const rows = await db.practiceSessions.orderBy("createdAt").reverse().toArray();
      const active = rows.find((s) => s.endedAt === undefined);
      if (!active) return;
      await db.practiceSessions.put({
        ...active,
        messages: [],
        feedback: [],
        endedAt: now.getTime(),
      });
      await db.events.add({
        type: "practice_session",
        at: now.getTime(),
        date: localDateKey(now),
      });
    });
  }

  async getSetting<T>(key: string) {
    return (await this.db.settings.get(key))?.value as T | undefined;
  }

  async setSetting(key: string, value: unknown) {
    await this.db.settings.put({ key, value });
  }

  async exportAll(): Promise<BackupData> {
    const { db } = this;
    return db.transaction(
      "r",
      [db.status, db.favorites, db.dailyAssignments, db.events, db.practiceSessions, db.settings],
      async () => ({
        status: await db.status.toArray(),
        favorites: await db.favorites.toArray(),
        dailyAssignments: await db.dailyAssignments.toArray(),
        events: await db.events.toArray(),
        practiceSessions: await db.practiceSessions.toArray(),
        settings: await db.settings.toArray(),
      }),
    );
  }

  async replaceAll(data: BackupData) {
    const { db } = this;
    await db.transaction(
      "rw",
      [db.status, db.favorites, db.dailyAssignments, db.events, db.practiceSessions, db.settings],
      async () => {
        await Promise.all(db.tables.map((t) => t.clear()));
        await db.status.bulkPut(data.status);
        await db.favorites.bulkPut(data.favorites);
        await db.dailyAssignments.bulkPut(data.dailyAssignments);
        await db.events.bulkPut(data.events);
        await db.practiceSessions.bulkPut(data.practiceSessions);
        await db.settings.bulkPut(data.settings);
      },
    );
  }

  async clearAll() {
    const { db } = this;
    await db.transaction("rw", db.tables, () => Promise.all(db.tables.map((t) => t.clear())));
  }
}
