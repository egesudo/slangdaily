import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ConversationExample } from "@/components/learn/ConversationExample";

const example = {
  lines: [
    { speaker: "A" as const, text: "Hey" },
    { speaker: "B" as const, text: "Yo" },
    { speaker: "A" as const, text: "Cool" },
  ],
};

afterEach(cleanup);

describe("ConversationExample", () => {
  it("staggers bubbles by 80ms and slides each from its own side", () => {
    render(<ConversationExample example={example} animate />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items.map((li) => li.style.animationDelay)).toEqual(["0ms", "80ms", "160ms"]);
    items.forEach((li) => expect(li.className).toContain("anim-bubble-in"));
    expect(items[0].className).toContain("from-left");
    expect(items[1].className).toContain("from-right");
  });

  it("does not animate when animate is off", () => {
    render(<ConversationExample example={example} />);
    screen.getAllByRole("listitem").forEach((li) => {
      expect(li.className).not.toContain("anim-bubble-in");
      expect(li.style.animationDelay).toBe("");
    });
  });
});
