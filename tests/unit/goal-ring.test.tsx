import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { GoalRing } from "@/components/learn/GoalRing";

const R = 8.5;
const C = 2 * Math.PI * R;

afterEach(cleanup);

describe("GoalRing", () => {
  it("0/5 is an empty track at full circumference, no NaN", () => {
    render(<GoalRing done={0} total={5} />);
    const arc = screen.getByTestId("goal-ring-arc");
    expect(Number.parseFloat(arc.style.strokeDashoffset)).toBeCloseTo(C, 3);
    expect(screen.getByTestId("goal-ring").getAttribute("data-progress")).toBe("0");
    expect(screen.queryByTestId("goal-ring-check")).toBeNull();
  });

  it("2/5 labels itself and rounds progress", () => {
    render(<GoalRing done={2} total={5} />);
    const ring = screen.getByRole("img", { name: "Günlük hedef: 2/5" });
    expect(ring.getAttribute("data-progress")).toBe("0.4");
    const arc = screen.getByTestId("goal-ring-arc");
    expect(Number.parseFloat(arc.style.strokeDashoffset)).toBeCloseTo(C * 0.6, 3);
  });

  it("1/3 rounds to 2 decimals", () => {
    render(<GoalRing done={1} total={3} />);
    expect(screen.getByTestId("goal-ring").getAttribute("data-progress")).toBe("0.33");
  });

  it("5/5 shows the check and a full arc", () => {
    render(<GoalRing done={5} total={5} />);
    expect(screen.getByTestId("goal-ring-check")).toBeTruthy();
    expect(Number.parseFloat(screen.getByTestId("goal-ring-arc").style.strokeDashoffset)).toBeCloseTo(0, 3);
  });

  it("renders nothing when total is 0", () => {
    const { container } = render(<GoalRing done={0} total={0} />);
    expect(container.innerHTML).toBe("");
  });
});
