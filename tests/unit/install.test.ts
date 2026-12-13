import { describe, expect, it } from "vitest";
import { isIOS, shouldShowInstallPrompt } from "@/lib/install";

describe("shouldShowInstallPrompt", () => {
  const base = { learnedCount: 1, dismissed: false, standalone: false };
  it("shows after the first learned item", () => {
    expect(shouldShowInstallPrompt(base)).toBe(true);
    expect(shouldShowInstallPrompt({ ...base, learnedCount: 0 })).toBe(false);
    expect(shouldShowInstallPrompt({ ...base, dismissed: true })).toBe(false);
    expect(shouldShowInstallPrompt({ ...base, standalone: true })).toBe(false);
  });
});

describe("isIOS", () => {
  it("detects iPhone and iPad", () => {
    expect(isIOS("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15")).toBe(true);
    expect(isIOS("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)")).toBe(true);
    expect(isIOS("Mozilla/5.0 (Linux; Android 14; Pixel 7) Chrome/120")).toBe(false);
  });
});
