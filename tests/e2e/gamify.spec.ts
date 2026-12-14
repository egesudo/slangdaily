import { expect, test, type Page } from "@playwright/test";
import { pickQuests } from "../../src/lib/quests";
import { live } from "./helpers";

async function learnOne(page: Page, i: number) {
  if (i > 0) {
    await page.getByTestId("next-card").click();
    await expect(page.getByTestId(`dot-${i}`)).toHaveAttribute("data-active", "true");
  }
  await live(page, "mark-learned").click();
  await expect(live(page, "mark-learned")).toHaveAttribute("aria-pressed", "true");
}

test("Today shows three daily quests and the header level chip", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("quests").locator("[data-testid^=quest-]")).toHaveCount(3);
  await expect(page.getByTestId("level-chip")).toContainText("1");
  await page.getByTestId("level-chip").click();
  await expect(page).toHaveURL(/\/progress$/);
});

test("learning floats +10 XP and unlocks the first badge; a reload stays quiet", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("level-chip")).toBeVisible();
  await learnOne(page, 0);
  await expect(page.getByTestId("xp-float").first()).toContainText("+10 XP");
  await expect(page.getByTestId("gamify-toast")).toContainText("İlk Adım");
  await page.reload();
  await expect(page.getByTestId("level-chip")).toBeVisible();
  await page.waitForTimeout(400);
  await expect(page.getByTestId("xp-float")).toHaveCount(0);
  await expect(page.getByTestId("gamify-toast")).toHaveCount(0);
});

test("five learned expressions level up to 2", async ({ page }) => {
  await page.goto("/");
  for (let i = 0; i < 5; i++) await learnOne(page, i);
  await expect(page.getByTestId("gamify-toast").filter({ hasText: "Seviye 2" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("level-chip")).toContainText("2");
});

test("Progress shows the level card and the badge collection", async ({ page }) => {
  await page.goto("/");
  await learnOne(page, 0);
  await page.goto("/progress");
  await expect(page.getByTestId("level-card")).toContainText("Newbie");
  await expect(page.getByTestId("level-card")).toContainText("10/50 XP");
  await expect(page.locator("[data-testid^=badge-]")).toHaveCount(12);
  await expect(page.getByTestId("badge-first")).toHaveAttribute("data-earned", "true");
  await expect(page.getByTestId("badge-ten")).toHaveAttribute("data-earned", "false");
});

test("finishing a quiz completes the quiz quest", async ({ page }) => {
  // Find a date whose quiz quest is "solve one quiz", then freeze the clock there.
  let date = "";
  for (let d = 1; d <= 28 && !date; d++) {
    const key = `2026-12-${String(d).padStart(2, "0")}`;
    if (pickQuests(key, false)[1].id === "quiz-1") date = key;
  }
  await page.clock.setFixedTime(new Date(`${date}T10:00:00`));
  await page.goto("/");
  await expect(page.getByTestId("quest-quiz-1")).toHaveAttribute("data-done", "false");
  await page.goto("/quiz");
  for (let i = 0; i < 5; i++) {
    await page.getByTestId("quiz-option").first().click();
    await page.getByTestId("quiz-next").click();
  }
  await expect(page.getByTestId("quiz-result")).toBeVisible();
  await page.getByTestId("quiz-home").click();
  await expect(page.getByTestId("quest-quiz-1")).toHaveAttribute("data-done", "true");
});

test("settings: haptics on and sound off by default, both toggle", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByTestId("haptics")).toBeChecked();
  await expect(page.getByTestId("sound")).not.toBeChecked();
  await page.getByTestId("sound").click();
  await page.reload();
  await expect(page.getByTestId("sound")).toBeChecked();
});
