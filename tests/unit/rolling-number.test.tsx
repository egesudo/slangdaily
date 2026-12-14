import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RollingNumber } from "@/components/ui/RollingNumber";

afterEach(cleanup);

describe("RollingNumber", () => {
  it("does not animate on first render", () => {
    const { container } = render(<RollingNumber value={3} />);
    expect(container.querySelector(".roll-in")).toBeNull();
    expect(container.querySelector(".roll-out")).toBeNull();
    expect(container.textContent).toBe("3");
  });

  it("rolls the new value in and hides the outgoing one from screen readers", () => {
    const { container, rerender } = render(<RollingNumber value={3} />);
    rerender(<RollingNumber value={4} />);
    const incoming = container.querySelector(".roll-in");
    expect(incoming?.textContent).toBe("4");
    expect(incoming?.getAttribute("aria-hidden")).toBeNull();
    const outgoing = container.querySelector(".roll-out");
    expect(outgoing?.textContent).toBe("3");
    expect(outgoing?.getAttribute("aria-hidden")).toBe("true");
  });

  it("does not replay when re-rendered with the same value", () => {
    const { container, rerender } = render(<RollingNumber value={3} />);
    rerender(<RollingNumber value={3} />);
    expect(container.querySelector(".roll-in")).toBeNull();
  });
});
