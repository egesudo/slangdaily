import { expect, test, type Page } from "@playwright/test";
import { live } from "./helpers";

const top = (page: Page) => page.getByTestId("deck-card");
const count = (page: Page) => page.getByTestId("deck-count");

async function openDeck(page: Page) {
  await page.goto("/");
  await page.getByTestId("view-deck").click();
  await expect(top(page)).toBeVisible();
}

async function drag(page: Page, dx: number) {
  const box = (await top(page).boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y, { steps: 12 });
  await page.mouse.up();
}

test("the deck view is remembered and shows the not-learned cards", async ({ page }) => {
  await openDeck(page);
  await expect(page.getByTestId("view-deck")).toHaveAttribute("aria-pressed", "true");
  await expect(count(page)).toHaveText("5 kart kaldı");
  await expect(page.getByTestId("daily-carousel")).toHaveCount(0);
  await page.reload();
  await expect(top(page)).toBeVisible();
  await page.getByTestId("view-list").click();
  await expect(page.getByTestId("daily-carousel")).toBeVisible();
});

test("swiping right marks the card learned, a short drag springs back", async ({ page }) => {
  await openDeck(page);
  const first = (await top(page).getAttribute("data-id"))!;
  await drag(page, 30);
  await expect(top(page)).toHaveAttribute("data-id", first);
  await expect(count(page)).toHaveText("5 kart kaldı");

  await drag(page, 220);
  await expect(count(page)).toHaveText("4 kart kaldı");
  await expect(top(page)).not.toHaveAttribute("data-id", first);
  await expect(page.getByTestId("xp-float").first()).toContainText("+10 XP");
  await expect(page).toHaveURL(/\/$/); // the drag did not open the card

  await page.goto(`/e/${first}`);
  await expect(page.getByTestId("mark-learned")).toHaveAttribute("aria-pressed", "true");
});

test("swiping left sends the card to the back without marking it", async ({ page }) => {
  await openDeck(page);
  const first = (await top(page).getAttribute("data-id"))!;
  await drag(page, -220);
  await expect(top(page)).not.toHaveAttribute("data-id", first);
  await expect(count(page)).toHaveText("5 kart kaldı");
  for (let i = 0; i < 4; i++) await page.getByTestId("deck-later").click();
  await expect(top(page)).toHaveAttribute("data-id", first);
});

test("buttons and arrow keys work, finishing shows the done state", async ({ page }) => {
  await openDeck(page);
  const first = (await top(page).getAttribute("data-id"))!;
  await page.getByTestId("deck").focus();
  await page.keyboard.press("ArrowLeft");
  await expect(top(page)).not.toHaveAttribute("data-id", first);
  await page.keyboard.press("ArrowRight");
  await expect(count(page)).toHaveText("4 kart kaldı");
  for (let n = 3; n >= 1; n--) {
    await page.getByTestId("deck-learned").click();
    await expect(count(page)).toHaveText(`${n} kart kaldı`);
  }
  await page.getByTestId("deck-learned").click();
  const dialog = page.getByTestId("celebration");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("[data-testid=burst][data-variant=goal]")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(page.getByTestId("deck-done")).toBeVisible();
  await page.getByTestId("deck-exit").click();
  await expect(page.getByTestId("daily-carousel")).toBeVisible();
});

test("cards and the detail page carry a category sticker", async ({ page }) => {
  await page.goto("/");
  const card = live(page, "card");
  const sticker = card.getByTestId("sticker");
  await expect(sticker).toBeVisible();
  const category = await sticker.getAttribute("data-category");
  await live(page, "card-link").click();
  await expect(page).toHaveURL(/\/e\//);
  await expect(page.getByTestId("sticker")).toHaveAttribute("data-category", category!);
  // The sticker never widens the page (that would abort view transitions on mobile).
  for (let i = 0; i < 3; i++) {
    if (i) await page.waitForTimeout(200);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
  }
});

test("a perfect quiz rains ribbons, a lower score does not", async ({ page }) => {
  await page.goto("/quiz");
  for (let i = 0; i < 5; i++) {
    const id = await page.getByTestId("quiz-question").getAttribute("data-expression");
    await page.locator(`[data-testid=quiz-option][data-id="${id}"]`).click();
    await page.getByTestId("quiz-next").click();
  }
  await expect(page.getByTestId("quiz-score")).toContainText("5/5");
  await expect(page.locator("[data-testid=burst][data-variant=perfect]")).toHaveCount(1);
  await page.getByTestId("quiz-retry").click();
  for (let i = 0; i < 5; i++) {
    const id = await page.getByTestId("quiz-question").getAttribute("data-expression");
    await page.locator(`[data-testid=quiz-option]:not([data-id="${id}"])`).first().click();
    await page.getByTestId("quiz-next").click();
  }
  await expect(page.getByTestId("quiz-score")).toContainText("0/5");
  await expect(page.getByTestId("burst")).toHaveCount(0);
});

test("a level-up toast carries the star burst", async ({ page }) => {
  await openDeck(page);
  for (let i = 0; i < 5; i++) await page.getByTestId("deck-learned").click();
  const toast = page.getByTestId("gamify-toast").filter({ hasText: "Seviye 2" });
  await expect(toast).toBeVisible();
  await expect(toast.locator("[data-testid=burst][data-variant=level]")).toHaveCount(1);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("the deck still works and bursts are hidden", async ({ page }) => {
    await openDeck(page);
    await page.getByTestId("deck-learned").click();
    await expect(count(page)).toHaveText("4 kart kaldı");
    await expect(page.getByTestId("gamify-toast").locator("[data-testid=burst]").first()).toBeHidden();
  });
});
