import { expect, test } from "@playwright/test";
import { live } from "./helpers";

test("typing a query filters the list", async ({ page }) => {
  await page.goto("/explore");
  await page.getByTestId("search").fill("situation");
  await expect(page.getByTestId("row-situationship")).toBeVisible();
  await expect(page.getByTestId("row-gg")).toHaveCount(0);
});

test("turkish casing and missing dotless i still match", async ({ page }) => {
  await page.goto("/explore");
  await page.getByTestId("search").fill("İt'S GİVİNG");
  await expect(page.getByTestId("row-its-giving")).toBeVisible();
});

test("shows an empty state", async ({ page }) => {
  await page.goto("/explore?q=qqqqzzzz");
  await expect(page.getByText("Sonuç yok")).toBeVisible();
});

test("no results shows the search illustration", async ({ page }) => {
  await page.goto("/explore");
  await page.getByTestId("search").fill("zzzzqq");
  const empty = page.locator('[data-testid=empty-state][data-illustration=search]');
  await expect(empty).toBeVisible();
  await expect(empty).toContainText("Sonuç yok");
});

test("category chip shows only that category", async ({ page }) => {
  await page.goto("/explore");
  await page.getByTestId("cat-gaming").click();
  await expect(page.getByTestId("row-gg")).toBeVisible();
  await expect(page.getByTestId("row-situationship")).toHaveCount(0);
  await expect(page.getByTestId("result-count")).toHaveText("4 sonuç");
  await page.getByTestId("cat-gaming").click();
  await expect(page.getByTestId("result-count")).toHaveText("32 sonuç");
});

test("learned filter shows an item marked in detail, after back navigation", async ({ page }) => {
  await page.goto("/explore");
  await page.getByTestId("row-gg").click();
  await live(page, "mark-learned").click();
  await expect(live(page, "mark-learned")).toHaveAttribute("aria-pressed", "true");
  await page.goBack();
  await page.getByTestId("seg-learned").click();
  await expect(page.getByTestId("row-gg")).toBeVisible();
  await expect(page.getByTestId("result-count")).toHaveText("1 sonuç");
});

test("query lives in the URL and survives reload", async ({ page }) => {
  await page.goto("/explore");
  await page.getByTestId("search").fill("ghost");
  await expect(page).toHaveURL(/q=ghost/);
  await page.reload();
  await expect(page.getByTestId("search")).toHaveValue("ghost");
  await expect(page.getByTestId("row-ghosting")).toBeVisible();
});

test("category chips show colour badge, count and a check when selected", async ({ page }) => {
  await page.goto("/explore");
  const chip = page.getByTestId("cat-genz");
  await expect(chip.getByTestId("cat-badge-genz")).toBeVisible();
  await expect(chip.getByTestId("cat-count-genz")).toHaveText("4");
  await expect(chip.getByTestId("cat-check")).toHaveCount(0);
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  await expect(chip.getByTestId("cat-check")).toBeVisible();
  await expect(chip.getByTestId("cat-badge-genz")).toHaveCount(0);
  // counts are category totals, not affected by the search
  await page.getByTestId("search").fill("slay");
  await expect(chip.getByTestId("cat-count-genz")).toHaveText("4");
  await chip.click();
  await expect(chip).toHaveAttribute("aria-pressed", "false");
  await expect(chip.getByTestId("cat-check")).toHaveCount(0);
});

test("chip row shows an edge fade only while chips are hidden", async ({ page }) => {
  await page.goto("/explore");
  await expect(page.getByTestId("chip-fade-end")).toBeVisible();
  await expect(page.getByTestId("chip-fade-start")).toBeHidden();
  await page.getByTestId("cat-sentences").evaluate((el) => {
    (el.parentElement as HTMLElement).scrollLeft = 99999;
  });
  await expect(page.getByTestId("chip-fade-end")).toBeHidden();
  await expect(page.getByTestId("chip-fade-start")).toBeVisible();
});

test("a selected chip from a link is scrolled into view", async ({ page }) => {
  await page.goto("/explore?cat=sentences");
  await expect(page.getByTestId("cat-sentences")).toBeInViewport({ ratio: 0.9 });
});

test("rows show the category badge", async ({ page }) => {
  await page.goto("/explore");
  await expect(page.getByTestId("row-lowkey").locator("[data-testid^=cat-badge-]")).toHaveCount(1);
});
