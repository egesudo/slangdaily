import { expect, test } from "@playwright/test";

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
  await page.getByTestId("mark-learned").click();
  await expect(page.getByTestId("mark-learned")).toHaveAttribute("aria-pressed", "true");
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
