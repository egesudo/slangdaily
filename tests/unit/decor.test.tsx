import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Burst, type BurstVariant } from "@/components/decor/Burst";
import { Sticker } from "@/components/decor/Sticker";
import { CATEGORIES } from "@/content/schema";

afterEach(cleanup);

describe("Sticker", () => {
  it.each(CATEGORIES)("renders a decorative %s sticker with a tilt", (category) => {
    render(<Sticker category={category} />);
    const el = screen.getByTestId("sticker");
    expect(el.getAttribute("data-category")).toBe(category);
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.style.getPropertyValue("--sticker-tilt")).toMatch(/^-?\d+deg$/);
    expect(el.querySelector("text")?.textContent?.trim()).toBeTruthy();
  });
});

describe("Burst", () => {
  it.each<[BurstVariant, string, number]>([
    ["goal", ".burst-piece", 18],
    ["level", ".burst-piece", 8],
    ["badge", ".burst-spark", 6],
    ["perfect", ".burst-ribbon", 14],
  ])("%s renders its pieces, hidden from assistive tech", (variant, selector, count) => {
    render(<Burst variant={variant} />);
    const el = screen.getByTestId("burst");
    expect(el.getAttribute("data-variant")).toBe(variant);
    expect(el.getAttribute("aria-hidden")).toBe("true");
    expect(el.querySelectorAll(selector)).toHaveLength(count);
  });

  it("level adds a ring flash", () => {
    render(<Burst variant="level" />);
    expect(screen.getByTestId("burst").querySelector(".burst-ring")).not.toBeNull();
  });
});
