import { expect, test, type Page } from "@playwright/test";
import { live } from "./helpers";

// Count calls to document.startViewTransition without changing behaviour.
async function spyOnViewTransitions(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __vt: number; __vtFailed: number };
    w.__vt = 0;
    w.__vtFailed = 0;
    const orig = document.startViewTransition?.bind(document);
    if (!orig) return;
    document.startViewTransition = ((cb: never) => {
      w.__vt += 1;
      const t = orig(cb);
      t.ready.catch(() => (w.__vtFailed += 1)); // e.g. duplicate view-transition-name
      return t;
    }) as typeof document.startViewTransition;
  });
}
const vtFailed = (page: Page) => page.evaluate(() => (window as unknown as { __vtFailed: number }).__vtFailed);
const vtCount = (page: Page) => page.evaluate(() => (window as unknown as { __vt: number }).__vt);

test("tapping a row flies the title via one view transition", async ({ page }) => {
  await spyOnViewTransitions(page);
  await page.goto("/explore");
  await page.getByTestId("row-lowkey").click();
  await expect(page).toHaveURL(/\/e\/lowkey$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await vtCount(page)).toBe(1);
  expect(await vtFailed(page)).toBe(0);
  // Only one motion: the CSS route class is skipped, and no view-transition-name is left behind.
  await expect(page.locator("main")).not.toHaveClass(/route-forward/);
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("[style*='view-transition-name']")].length,
      ),
    )
    .toBe(0);
});

test("back navigation does not start a view transition", async ({ page }) => {
  await spyOnViewTransitions(page);
  await page.goto("/explore");
  await page.getByTestId("row-lowkey").click();
  await expect(page).toHaveURL(/\/e\/lowkey$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/explore$/);
  await expect(page.getByTestId("row-lowkey")).toBeVisible();
  expect(await vtCount(page)).toBe(1);
});

test("the Today card link flies too", async ({ page }) => {
  await spyOnViewTransitions(page);
  await page.goto("/");
  await live(page, "card-link").click();
  await expect(page).toHaveURL(/\/e\/[a-z0-9-]+$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await vtCount(page)).toBe(1);
});

test("detail to related detail never leaves two named elements", async ({ page }) => {
  await spyOnViewTransitions(page);
  await page.goto("/e/lowkey");
  const related = page.locator('[data-testid^="row-"]').first();
  await related.click();
  await expect(page).toHaveURL(/\/e\/(?!lowkey$)[a-z0-9-]+$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await vtCount(page)).toBe(1);
  expect(await vtFailed(page)).toBe(0);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("no view transition", async ({ page }) => {
    await spyOnViewTransitions(page);
    await page.goto("/explore");
    await page.getByTestId("row-lowkey").click();
    await expect(page).toHaveURL(/\/e\/lowkey$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await vtCount(page)).toBe(0);
  });
});

test("falls back to plain navigation without startViewTransition", async ({ page }) => {
  await page.addInitScript(() => {
    (document as unknown as { startViewTransition?: unknown }).startViewTransition = undefined;
  });
  await page.goto("/explore");
  await page.getByTestId("row-lowkey").click();
  await expect(page).toHaveURL(/\/e\/lowkey$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
