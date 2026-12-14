import Dexie, { type EntityTable } from "dexie";
import type { ChatMessage, Feedback, PracticeMode } from "@/practice/types";

export type StatusState = "learned" | "not_learned";

export interface StatusRecord {
  expressionId: string;
  state: StatusState;
  updatedAt: number;
}

export interface FavoriteRecord {
  expressionId: string;
  addedAt: number;
}

export interface DailyAssignment {
  date: string;
  expressionIds: string[];
  createdAt: number;
}

export type EventType =
  | "learned"
  | "unlearned"
  | "practice_message"
  | "practice_session"
  | "quiz_completed";

export interface UserEvent {
  id?: number;
  type: EventType;
  expressionId?: string;
  at: number;
  date: string;
  /** quiz_completed only. */
  score?: number;
  total?: number;
}

export interface PracticeSession {
  id: string;
  mode: PracticeMode;
  expressionId?: string;
  messages: ChatMessage[];
  feedback: (Feedback | null)[];
  createdAt: number;
  endedAt?: number;
}

export interface SettingRecord {
  key: string;
  value: unknown;
}

export type SlangDB = Dexie & {
  status: EntityTable<StatusRecord, "expressionId">;
  favorites: EntityTable<FavoriteRecord, "expressionId">;
  dailyAssignments: EntityTable<DailyAssignment, "date">;
  events: EntityTable<UserEvent, "id">;
  practiceSessions: EntityTable<PracticeSession, "id">;
  settings: EntityTable<SettingRecord, "key">;
};

export function createDb(name = "slangdaily"): SlangDB {
  const db = new Dexie(name) as SlangDB;
  db.version(1).stores({
    status: "&expressionId",
    favorites: "&expressionId, addedAt",
    dailyAssignments: "&date",
    events: "++id, type, date, expressionId",
    practiceSessions: "&id, createdAt, endedAt",
    settings: "&key",
  });
  return db;
}
