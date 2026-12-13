import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "@/components/ui/EmptyState";

const KINDS = ["vocab", "search", "practice", "offline", "history"] as const;

describe("EmptyState", () => {
  it("renders title, decorative svg and illustration marker", () => {
    render(<EmptyState illustration="search" title="Sonuç yok" />);
    const root = screen.getByTestId("empty-state");
    expect(root.getAttribute("data-illustration")).toBe("search");
    expect(screen.getByText("Sonuç yok")).toBeTruthy();
    const svg = root.querySelector("svg");
    expect(svg?.getAttribute("aria-hidden")).toBe("true");
  });

  it("renders optional body and action", () => {
    render(
      <EmptyState illustration="vocab" title="Boş" body="Açıklama" action={<button>Git</button>} />,
    );
    expect(screen.getByText("Açıklama")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Git" })).toBeTruthy();
  });

  it("has a distinct drawing per illustration", () => {
    const html = KINDS.map((k) => render(<EmptyState illustration={k} title="x" />).container.innerHTML);
    expect(new Set(html).size).toBe(KINDS.length);
  });
});
