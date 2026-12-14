import { act, cleanup, render } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StaggerList } from "@/components/ui/StaggerList";

afterEach(cleanup);

function Host({ empty }: { empty: boolean }) {
  const [played, setPlayed] = useState(false);
  return empty ? (
    <p>empty</p>
  ) : (
    <StaggerList played={played} setPlayed={setPlayed} className="list">
      <i />
    </StaggerList>
  );
}

describe("StaggerList", () => {
  it("staggers once, and not again after empty -> results", () => {
    vi.useFakeTimers();
    const { container, rerender } = render(<Host empty={false} />);
    expect(container.querySelector(".stagger-in")).not.toBeNull();
    act(() => void vi.advanceTimersByTime(800));
    expect(container.querySelector(".stagger-in")).toBeNull();
    rerender(<Host empty />);
    rerender(<Host empty={false} />);
    expect(container.querySelector(".list")).not.toBeNull();
    expect(container.querySelector(".stagger-in")).toBeNull();
    vi.useRealTimers();
  });

  it("an empty first render does not use up the stagger", () => {
    function First({ empty }: { empty: boolean }) {
      const [played, setPlayed] = useState(false);
      return empty ? <p /> : <StaggerList played={played} setPlayed={setPlayed}><i /></StaggerList>;
    }
    const { container, rerender } = render(<First empty />);
    rerender(<First empty={false} />);
    expect(container.querySelector(".stagger-in")).not.toBeNull();
  });
});
