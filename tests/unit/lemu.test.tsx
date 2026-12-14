import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Lemu, type LemuMood } from "@/components/mascot/Lemu";

afterEach(cleanup);

const MOODS: LemuMood[] = ["idle", "happy", "cheer", "thinking", "sleepy", "worried"];

describe("Lemu", () => {
  it.each(MOODS)("renders the %s mood, hidden from assistive tech", (mood) => {
    render(<Lemu mood={mood} />);
    const svg = screen.getByTestId("lemu");
    expect(svg.getAttribute("data-mood")).toBe(mood);
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("class")).toContain("lemu");
  });

  it("sets the tint variable", () => {
    render(<Lemu mood="idle" tint="var(--cat-genz)" />);
    expect(screen.getByTestId("lemu").style.getPropertyValue("--lemu-tint")).toBe("var(--cat-genz)");
  });

  it.each([
    ["sleepy", "zzz"],
    ["worried", "sweat"],
    ["happy", "tongue"],
    ["cheer", "sparkles"],
  ] as const)("%s shows its %s part", (mood, part) => {
    const { container } = render(<Lemu mood={mood} />);
    expect(container.querySelector(`[data-part="${part}"]`)).not.toBeNull();
  });

  it("idle has no mood extras", () => {
    const { container } = render(<Lemu mood="idle" />);
    for (const p of ["zzz", "sweat", "sparkles"]) {
      expect(container.querySelector(`[data-part="${p}"]`)).toBeNull();
    }
  });

  it("uses the requested size", () => {
    render(<Lemu mood="idle" size={48} />);
    expect(screen.getByTestId("lemu").getAttribute("width")).toBe("48");
  });
});
