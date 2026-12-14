import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MascotBubble } from "@/components/mascot/MascotBubble";

const state = { context: "today" as const, done: 2, total: 5, streak: 1, streakAtRisk: false };

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const line = () => screen.getByTestId("mascot-line").textContent;
const tap = () => fireEvent.click(screen.getByRole("button", { name: "Lemu" }));

describe("MascotBubble", () => {
  it("shows Lemu in the picked mood with a polite live line", () => {
    render(<MascotBubble state={state} />);
    expect(screen.getByTestId("lemu").getAttribute("data-mood")).toBe("idle");
    expect(screen.getByTestId("mascot-line").getAttribute("aria-live")).toBe("polite");
    expect(line()).toMatch(/2\/5|3 ifade/);
  });

  it("a tap advances to a new line each time and wiggles", () => {
    render(<MascotBubble state={state} />);
    const seen = new Set([line()]);
    for (let i = 0; i < 3; i++) {
      tap();
      act(() => vi.advanceTimersByTime(700));
      seen.add(line());
    }
    expect(seen.size).toBe(4);
    tap();
    expect(screen.getByTestId("lemu").getAttribute("class")).toContain("lemu-wiggle");
  });

  it("five quick taps trigger the colour easter egg", () => {
    render(<MascotBubble state={state} />);
    for (let i = 0; i < 5; i++) {
      tap();
      act(() => vi.advanceTimersByTime(200));
    }
    expect(screen.getByTestId("mascot").hasAttribute("data-egg")).toBe(true);
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByTestId("mascot").hasAttribute("data-egg")).toBe(false);
  });

  it("five slow taps do not", () => {
    render(<MascotBubble state={state} />);
    for (let i = 0; i < 5; i++) {
      tap();
      act(() => vi.advanceTimersByTime(600));
    }
    expect(screen.getByTestId("mascot").hasAttribute("data-egg")).toBe(false);
  });
});
