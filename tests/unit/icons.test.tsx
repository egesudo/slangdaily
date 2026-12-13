import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CategoryIcon } from "@/components/icons/CategoryIcon";
import { CelebrationBadge, LogoMark, StreakFlame } from "@/components/icons/BrandIcons";
import { CategoryChip } from "@/components/ui/CategoryChip";
import { CATEGORIES } from "@/content/schema";

describe("CategoryIcon", () => {
  it.each(CATEGORIES)("renders a decorative 24x24 svg for %s", (id) => {
    const { container } = render(<CategoryIcon category={id} />);
    const svgs = container.querySelectorAll("svg");
    expect(svgs).toHaveLength(1);
    expect(svgs[0].getAttribute("aria-hidden")).toBe("true");
    expect(svgs[0].getAttribute("viewBox")).toBe("0 0 24 24");
  });

  it("draws a distinct icon per category", () => {
    const html = CATEGORIES.map((id) => render(<CategoryIcon category={id} />).container.innerHTML);
    expect(new Set(html).size).toBe(CATEGORIES.length);
  });

  it("honours size", () => {
    const { container } = render(<CategoryIcon category="genz" size={16} />);
    expect(container.querySelector("svg")?.getAttribute("width")).toBe("16");
  });
});

describe("CategoryChip", () => {
  it("shows the category icon", () => {
    const { container } = render(<CategoryChip category="genz" />);
    expect(container.querySelector("svg")).not.toBeNull();
  });
});

describe("brand icons", () => {
  it("render svgs", () => {
    for (const el of [<LogoMark key="l" />, <StreakFlame key="s" />, <CelebrationBadge key="c" />]) {
      expect(render(el).container.querySelector("svg")).not.toBeNull();
    }
  });
  it("StreakFlame unlit differs from lit", () => {
    const lit = render(<StreakFlame lit />).container.innerHTML;
    const dim = render(<StreakFlame lit={false} />).container.innerHTML;
    expect(lit).not.toBe(dim);
  });
});
