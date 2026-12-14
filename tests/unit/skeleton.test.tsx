import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SkeletonBlock, SkeletonRows } from "@/components/ui/Skeleton";

afterEach(cleanup);

describe("skeletons are announced", () => {
  it("SkeletonRows is a status with sr text", () => {
    render(<SkeletonRows count={2} />);
    const s = screen.getByRole("status");
    expect(s.textContent).toContain("Yükleniyor");
    expect(s.getAttribute("aria-busy")).toBe("true");
  });
  it("SkeletonBlock is a status with sr text", () => {
    render(<SkeletonBlock className="h-10" />);
    const s = screen.getByRole("status");
    expect(s.textContent).toContain("Yükleniyor");
    expect(s.getAttribute("aria-busy")).toBe("true");
  });
});
