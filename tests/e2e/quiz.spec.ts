import { expect, test, type Page } from "@playwright/test";

const question = (page: Page) => page.getByTestId("quiz-question");
const options = (page: Page) => page.getByTestId("quiz-option");

async function answerId(page: Page) {
  return (await question(page).getAttribute("data-expression"))!;
}
async function answer(page: Page, right: boolean) {
  const id = await answerId(page);
  const pick = right
    ? page.locator(`[data-testid=quiz-option][data-id="${id}"]`)
    : page.locator(`[data-testid=quiz-option]:not([data-id="${id}"])`).first();
  await pick.click();
  return id;
}
async function next(page: Page) {
  await page.getByTestId("quiz-next").click();
}

test("Today opens the quick quiz with Bugün still active", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("quiz-start").click();
  await expect(page).toHaveURL(/\/quiz$/);
  await expect(page.getByTestId("quiz-progress")).toHaveAttribute("aria-valuenow", "1");
  await expect(options(page)).toHaveCount(4);
  await expect(page.getByTestId("tab-today")).toHaveAttribute("aria-current", "page");
});

test("a right answer turns green, cheers Lemu and counts a combo", async ({ page }) => {
  await page.goto("/quiz");
  const id = await answer(page, true);
  await expect(page.locator(`[data-testid=quiz-option][data-id="${id}"]`)).toHaveAttribute("data-state", "correct");
  await expect(page.getByTestId("quiz-feedback")).toHaveText(/Doğru/);
  await expect(page.locator("[data-testid=mascot] [data-testid=lemu]")).toHaveAttribute("data-mood", "happy");
  await next(page);
  await answer(page, true);
  await expect(page.getByTestId("quiz-combo")).toContainText("2x");
});

test("a wrong answer explains, reveals the answer and ignores more taps", async ({ page }) => {
  await page.goto("/quiz");
  const id = await answer(page, false);
  await expect(page.locator("[data-testid=quiz-option][data-state=wrong]")).toHaveCount(1);
  await expect(page.locator(`[data-testid=quiz-option][data-id="${id}"]`)).toHaveAttribute("data-state", "answer");
  await expect(page.getByTestId("quiz-explain")).toBeVisible();
  await expect(page.getByTestId("quiz-feedback")).toHaveText(/Yanlış/);
  await page.locator(`[data-testid=quiz-option][data-id="${id}"]`).click({ force: true });
  await expect(page.locator("[data-testid=quiz-option][data-state=wrong]")).toHaveCount(1);
  await expect(page.getByTestId("quiz-combo")).toHaveCount(0);
});

test("finishing shows the score, the review list, saves the day and retries", async ({ page }) => {
  await page.goto("/quiz");
  for (let i = 0; i < 5; i++) {
    await answer(page, i % 2 === 0); // right, wrong, right, wrong, right
    await next(page);
  }
  const result = page.getByTestId("quiz-result");
  await expect(result).toBeVisible();
  await expect(page.getByTestId("quiz-score")).toContainText("3/5");
  await expect(page.getByTestId("quiz-review").locator("a")).toHaveCount(2);
  await page.getByTestId("quiz-retry").click();
  await expect(page.getByTestId("quiz-progress")).toHaveAttribute("aria-valuenow", "1");
  await page.goto("/progress");
  await expect(page.getByTestId("stat-streak")).toContainText("1");
});

test("a reload mid-quiz starts a fresh quiz", async ({ page }) => {
  await page.goto("/quiz");
  await answer(page, true);
  await next(page);
  await expect(page.getByTestId("quiz-progress")).toHaveAttribute("aria-valuenow", "2");
  await page.reload();
  await expect(page.getByTestId("quiz-progress")).toHaveAttribute("aria-valuenow", "1");
  await expect(options(page)).toHaveCount(4);
});

test("home link returns to Today", async ({ page }) => {
  await page.goto("/quiz");
  for (let i = 0; i < 5; i++) {
    await answer(page, true);
    await next(page);
  }
  await expect(page.getByTestId("quiz-score")).toContainText("5/5");
  await expect(page.getByTestId("quiz-review")).toHaveCount(0);
  await page.getByTestId("quiz-home").click();
  await expect(page).toHaveURL(/\/$/);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("a wrong pick does not shake", async ({ page }) => {
    await page.goto("/quiz");
    await answer(page, false);
    const name = await page
      .locator("[data-testid=quiz-option][data-state=wrong]")
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(name).toBe("none");
  });
});
