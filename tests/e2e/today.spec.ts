import { expect, test } from "@playwright/test";

const eyebrow = (page: import("@playwright/test").Page) => page.getByTestId("today-eyebrow");

test("shows today's card and moves to the next", async ({ page }) => {
  await page.goto("/");
  await expect(eyebrow(page)).toContainText("BUGÜN · 0/5");
  const first = await page.getByTestId("card-term").textContent();
  await page.getByTestId("next-card").click();
  await expect(page.getByTestId("card")).toHaveAttribute("aria-label", "İfade 2 / 5");
  expect(await page.getByTestId("card-term").textContent()).not.toBe(first);
});

test("marking learned updates the counter and survives reload", async ({ page }) => {
  await page.goto("/");
  const first = await page.getByTestId("card-term").textContent();
  await page.getByTestId("mark-learned").click();
  await expect(eyebrow(page)).toContainText("1/5");
  await expect(page.getByTestId("mark-learned")).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(eyebrow(page)).toContainText("1/5");
  await expect(page.getByTestId("card-term")).toHaveText(first!);
});

test("card opens detail, favorite toggles, back returns home", async ({ page }) => {
  await page.goto("/");
  const term = await page.getByTestId("card-term").textContent();
  await page.getByTestId("card-term").click();
  await expect(page).toHaveURL(/\/e\/[a-z0-9-]+$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(term!);
  const fav = page.getByTestId("favorite");
  await expect(fav).toHaveAttribute("aria-pressed", "false");
  await fav.click();
  await expect(fav).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "Bununla pratik yap" })).toHaveAttribute(
    "href",
    /\/practice\?mode=expression&id=/,
  );
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(eyebrow(page)).toBeVisible();
});

test("unknown expression id shows not-found message", async ({ page }) => {
  await page.goto("/e/does-not-exist");
  await expect(page.getByText("Bu ifade bulunamadı")).toBeVisible();
});

test.describe("midnight rollover", () => {
  test.use({ timezoneId: "UTC" });
  test("a new day gets a new assignment when the tab becomes visible", async ({ page }) => {
    await page.clock.install({ time: new Date("2026-12-13T23:59:00Z") });
    await page.goto("/");
    await expect(page.getByTestId("card-term")).toBeVisible();
    const before = await page.getByTestId("card-term").textContent();
    await page.clock.fastForward("02:00");
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect(page.getByTestId("card-term")).not.toHaveText(before!);
    await page.goto("/today/history");
    await expect(page.getByTestId("history-2026-12-13")).toBeVisible();
  });
});
