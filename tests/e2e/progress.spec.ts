import { expect, test } from "@playwright/test";
import { live } from "./helpers";

test("fresh profile shows zeros everywhere", async ({ page }) => {
  await page.goto("/progress");
  await expect(page.getByTestId("header-streak")).toHaveCount(0);
  for (const id of ["stat-learned", "stat-not-learned", "stat-streak", "stat-practice"]) {
    await expect(page.getByTestId(id)).toHaveText("0");
  }
  await expect(page.getByText("Bu hafta 0 · geçen hafta 0")).toBeVisible();
});

test("stats follow learned marks and unmarks", async ({ page }) => {
  await page.goto("/");
  await live(page, "mark-learned").click();
  await page.getByTestId("next-card").click();
  await live(page, "mark-learned").click();
  await expect(page.getByTestId("today-eyebrow")).toContainText("2/5");

  await expect(page.getByTestId("header-streak")).toHaveAttribute("aria-label", "Seri: 1 gün");
  await page.getByTestId("tab-progress").click();
  await expect(page.getByTestId("stat-learned")).toHaveText("2");
  await expect(page.getByTestId("stat-streak")).toHaveText("1");
  await expect(page.getByText("Bu hafta 2 · geçen hafta 0")).toBeVisible();
  await expect(page.getByRole("img", { name: /Son 7 gün/ })).toBeVisible();

  await page.getByTestId("tab-today").click();
  await live(page, "mark-not-learned").click();
  await page.getByTestId("tab-progress").click();
  await expect(page.getByTestId("stat-learned")).toHaveText("1");
  await expect(page.getByTestId("stat-not-learned")).toHaveText("1");
});

test("week bars grow in once, one per day, even with no activity", async ({ page }) => {
  await page.goto("/progress");
  const bars = page.locator("svg rect.grow-in");
  await expect(bars).toHaveCount(7);
  const heights = await bars.evaluateAll((els) => els.map((el) => Number(el.getAttribute("height"))));
  expect(heights.every((h) => Number.isFinite(h) && h > 0)).toBe(true);
  const delays = await bars.evaluateAll((els) => els.map((el) => (el as SVGElement).style.animationDelay));
  expect(delays).toEqual(["0ms", "30ms", "60ms", "90ms", "120ms", "150ms", "180ms"]);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("week bars do not animate", async ({ page }) => {
    await page.goto("/progress");
    const bar = page.locator("svg rect.grow-in").first();
    await expect(bar).toBeVisible();
    const info = await bar.evaluate((el) => {
      const s = getComputedStyle(el);
      return { duration: parseFloat(s.animationDuration), delay: parseFloat(s.animationDelay), transform: s.transform };
    });
    expect(info.duration).toBeLessThanOrEqual(0.01);
    expect(info.delay).toBe(0);
    expect(info.transform === "none" || info.transform === "matrix(1, 0, 0, 1, 0, 0)").toBe(true);
  });
});
