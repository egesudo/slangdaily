import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Segmented } from "@/components/ui/Segmented";

describe("Segmented", () => {
  it("shows counts as a badge next to the label", () => {
    render(
      <Segmented
        label="Liste"
        value="a"
        onChange={() => {}}
        options={[
          { value: "a", label: "Öğrendim", testId: "seg-a", count: 12 },
          { value: "b", label: "Favoriler", testId: "seg-b" },
        ]}
      />,
    );
    expect(screen.getByTestId("seg-a-count").textContent).toBe("12");
    expect(screen.getByTestId("seg-a").textContent).toBe("Öğrendim12");
    expect(screen.queryByTestId("seg-b-count")).toBeNull();
    expect(screen.getByTestId("seg-a").className).toContain("text-[13px]");
  });
});
