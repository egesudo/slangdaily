import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CategoryBadge } from "@/components/ui/CategoryChip";

describe("CategoryBadge", () => {
  it("fills with the category colour and holds an ink icon", () => {
    render(<CategoryBadge category="genz" size={22} />);
    const badge = screen.getByTestId("cat-badge-genz");
    expect(badge.className).toContain("bg-cat-genz");
    expect(badge.className).toContain("text-cat-ink");
    expect(badge.getAttribute("aria-hidden")).toBe("true");
    expect(badge.style.width).toBe("22px");
    expect(badge.querySelector("svg")).not.toBeNull();
  });

  it("defaults to 20px", () => {
    render(<CategoryBadge category="gaming" />);
    expect(screen.getByTestId("cat-badge-gaming").style.width).toBe("20px");
  });
});
