import { expect, test, type Page } from "@playwright/test";
import { live } from "./helpers";

const mascot = (page: Page) => page.getByTestId("mascot");
const mood = (page: Page) => mascot(page).getByTestId("lemu");

test("Today greets with Lemu and a line", async ({ page }) => {
  await page.goto("/");
  await expect(mascot(page)).toBeVisible();
  await expect(page.getByTestId("mascot-line")).not.toHaveText("");
  await expect(mood(page)).toHaveAttribute("data-mood", "idle");
});

test("learning a card makes Lemu happy; a reload starts calm", async ({ page }) => {
  await page.goto("/");
  await expect(mood(page)).toHaveAttribute("data-mood", "idle");
  await live(page, "mark-learned").click();
  await expect(mood(page)).toHaveAttribute("data-mood", "happy");
  await expect(page.getByTestId("mascot-line")).toContainText("1/5");
  await page.reload();
  await expect(page.getByTestId("today-eyebrow")).toContainText("1/5");
  await expect(mood(page)).toHaveAttribute("data-mood", "idle");
});

test("tapping Lemu changes the line", async ({ page }) => {
  await page.goto("/");
  const line = page.getByTestId("mascot-line");
  const before = await line.textContent();
  await page.getByRole("button", { name: "Lemu" }).click();
  await expect(line).not.toHaveText(before!);
});

test("Lemu tint follows the card's category", async ({ page }) => {
  await page.goto("/");
  const tint = () => mood(page).evaluate((el) => (el as SVGElement).style.getPropertyValue("--lemu-tint"));
  await expect.poll(tint).toMatch(/^var\(--cat-[a-z]+\)$/);
});

test("an empty search shows sleepy Lemu", async ({ page }) => {
  await page.goto("/explore");
  await page.getByTestId("search").fill("zzzzqq");
  await expect(page.locator('[data-testid=empty-state] [data-testid=lemu][data-mood=sleepy]')).toBeVisible();
});

test("Progress shows Lemu", async ({ page }) => {
  await page.goto("/progress");
  await expect(mascot(page)).toBeVisible();
  await expect(page.getByTestId("mascot-line")).not.toHaveText("");
});

test("the setting hides Lemu everywhere", async ({ page }) => {
  await page.goto("/settings");
  const toggle = page.getByTestId("show-mascot");
  await expect(toggle).toBeChecked();
  await toggle.click();
  await expect(toggle).not.toBeChecked();
  await page.goto("/");
  await expect(page.getByTestId("today-eyebrow")).toBeVisible();
  await expect(mascot(page)).toHaveCount(0);
  await page.goto("/explore");
  await page.getByTestId("search").fill("zzzzqq");
  await expect(page.locator("[data-testid=empty-state][data-illustration=search]")).toBeVisible();
  await expect(page.getByTestId("lemu")).toHaveCount(0);
});

test("Lemu thinks while the AI is typing", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>((r) => (release = r));
  await page.route("**/api/practice", async (route) => {
    await gate;
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ reply: "Nice one!", feedback: null }),
    });
  });
  await page.goto("/practice");
  await page.getByTestId("invite-input").fill("abc");
  await page.getByRole("button", { name: "Kaydet" }).click();
  await page.getByTestId("mode-free").click();
  await page.getByTestId("chat-input").fill("hello");
  await page.getByTestId("chat-send").click();
  await expect(page.locator("[data-testid=typing] [data-testid=lemu][data-mood=thinking]")).toBeVisible();
  release();
  await expect(page.getByTestId("typing")).toHaveCount(0);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("Lemu holds still", async ({ page }) => {
    await page.goto("/");
    const name = await page
      .locator("[data-testid=mascot] .lemu-char")
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(name).toBe("none");
  });
});
