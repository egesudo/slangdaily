import { describe, it, expect } from "vitest";
import { localDateKey, addDays, lastNDays } from "@/lib/dates";

describe("dates", () => {
  it("localDateKey uses local components", () => {
    expect(localDateKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
  });
  it("addDays crosses month and year boundaries", () => {
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
    expect(addDays("2026-03-29", 0)).toBe("2026-03-29");
  });
  it("lastNDays is oldest first and includes today", () => {
    const days = lastNDays("2026-12-13", 7);
    expect(days).toHaveLength(7);
    expect(days[0]).toBe("2026-12-07");
    expect(days[6]).toBe("2026-12-13");
  });
});
