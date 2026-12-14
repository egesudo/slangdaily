import { expect, test } from "@playwright/test";

test("status and favorite move items between lists independently", async ({ page }) => {
  await page.goto("/");
  const term = (await page.getByTestId("card-term").textContent())!;
  await page.getByTestId("mark-learned").click();
  await expect(page.getByTestId("today-eyebrow")).toContainText("1/5");

  await page.getByTestId("tab-vocab").click();
  await expect(page.getByTestId("seg-learned-count")).toHaveText("1");
  const learnedRow = page.locator('[data-testid^="row-"]');
  await expect(learnedRow).toHaveCount(1);
  await expect(learnedRow).toContainText(term);

  // switch to "Henüz" inline: leaves Öğrendim, appears under Öğrenmedim
  await page.getByTestId("mark-not-learned").click();
  await expect(page.getByText("Henüz öğrendiğin ifade yok. Bugün'den başla.")).toBeVisible();
  await page.getByTestId("seg-not-learned").click();
  await expect(learnedRow).toHaveCount(1);
  await expect(learnedRow).toContainText(term);

  // favorite it: shows under Favoriler and stays under Öğrenmedim
  await page.getByTestId("favorite").click();
  await page.getByTestId("seg-favorites").click();
  await expect(learnedRow).toContainText(term);
  await page.getByTestId("seg-not-learned").click();
  await expect(learnedRow).toContainText(term);
  await expect(page.getByTestId("seg-favorites-count")).toHaveText("1");
});

test("empty states explain how items get there", async ({ page }) => {
  await page.goto("/vocab");
  await page.getByTestId("seg-not-learned").click();
  await expect(page.getByText(/Burada 'Henüz' dediğin/)).toBeVisible();
  await page.getByTestId("seg-favorites").click();
  await expect(page.getByText("Kalp simgesine dokunarak favori ekleyebilirsin.")).toBeVisible();
});
