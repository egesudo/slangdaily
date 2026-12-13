import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/Button";

afterEach(cleanup);

describe("Button loading", () => {
  it("is disabled, busy, shows spinner and keeps the label", () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Gönder
      </Button>,
    );
    const btn = screen.getByRole("button");
    expect(btn.hasAttribute("disabled")).toBe(true);
    expect(btn.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByTestId("btn-spinner")).toBeTruthy();
    expect(screen.getByText("Gönder")).toBeTruthy();
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("is a normal button when not loading", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Gönder</Button>);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("btn-spinner")).toBeNull();
  });
});
