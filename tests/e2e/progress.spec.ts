import { expect, test } from "@playwright/test";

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
  await page.getByTestId("mark-learned").click();
  await page.getByTestId("next-card").click();
  await page.getByTestId("mark-learned").click();
  await expect(page.getByTestId("today-eyebrow")).toContainText("2/5");

  await expect(page.getByTestId("header-streak")).toHaveAttribute("aria-label", "Seri: 1 gün");
  await page.getByTestId("tab-progress").click();
  await expect(page.getByTestId("stat-learned")).toHaveText("2");
  await expect(page.getByTestId("stat-streak")).toHaveText("1");
  await expect(page.getByText("Bu hafta 2 · geçen hafta 0")).toBeVisible();
  await expect(page.getByRole("img", { name: /Son 7 gün/ })).toBeVisible();

  await page.getByTestId("tab-today").click();
  await page.getByTestId("mark-not-learned").click();
  await page.getByTestId("tab-progress").click();
  await expect(page.getByTestId("stat-learned")).toHaveText("1");
  await expect(page.getByTestId("stat-not-learned")).toHaveText("1");
});
