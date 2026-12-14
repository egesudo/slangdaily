import { readFileSync } from "node:fs";
import { live } from "./helpers";
import { expect, test } from "@playwright/test";

test("theme choice applies and survives reload", async ({ page }) => {
  await page.goto("/settings");
  await page.getByTestId("theme-dark").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByTestId("theme-dark")).toHaveAttribute("aria-checked", "true");
});

test("backup download is a slangdaily JSON file", async ({ page }) => {
  await page.goto("/settings");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByTestId("backup-download").click(),
  ]);
  expect(download.suggestedFilename()).toMatch(/^slangdaily-yedek-\d{4}-\d{2}-\d{2}\.json$/);
  const json = JSON.parse(readFileSync((await download.path())!, "utf8"));
  expect(json.app).toBe("slangdaily");
});

test("an invalid backup is rejected and data stays", async ({ page }) => {
  await page.goto("/");
  await live(page, "mark-learned").click();
  await expect(page.getByTestId("today-eyebrow")).toContainText("1/5");

  await page.getByRole("link", { name: "Ayarlar" }).click();
  page.on("dialog", (d) => void d.accept());
  await page.getByTestId("backup-file").setInputFiles({
    name: "other.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"app":"other"}'),
  });
  await expect(page.getByText("Bu bir SlangDaily yedeği değil.")).toBeVisible();

  await page.getByTestId("tab-vocab").click();
  await expect(page.getByTestId("seg-learned-count")).toHaveText("1");
});

test("a valid backup replaces data after confirmation", async ({ page }) => {
  await page.goto("/");
  await live(page, "mark-learned").click();
  await expect(page.getByTestId("today-eyebrow")).toContainText("1/5");
  await page.getByRole("link", { name: "Ayarlar" }).click();
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByTestId("backup-download").click(),
  ]);
  const buffer = readFileSync((await download.path())!);

  page.once("dialog", (d) => void d.accept());
  await page.getByTestId("reset-all").click();
  await page.getByTestId("tab-vocab").click();
  await expect(page.getByTestId("seg-learned-count")).toHaveText("0");

  await page.getByRole("link", { name: "Ayarlar" }).click();
  page.once("dialog", (d) => {
    expect(d.message()).toBe("Mevcut verilerin bu yedekle değiştirilecek. Devam edilsin mi?");
    void d.accept();
  });
  await page.getByTestId("backup-file").setInputFiles({ name: "b.json", mimeType: "application/json", buffer });
  await expect(page.getByText("Yedek yüklendi.")).toBeVisible();
  await page.getByTestId("tab-vocab").click();
  await expect(page.getByTestId("seg-learned-count")).toHaveText("1");
});

test("manifest is standalone", async ({ request }) => {
  const res = await request.get("/manifest.webmanifest");
  expect(res.ok()).toBe(true);
  const m = await res.json();
  expect(m.display).toBe("standalone");
  expect(m.lang).toBe("tr");
});

test("Today still loads offline after one visit", async ({ page, context }) => {
  await page.goto("/");
  await expect(live(page, "card-term")).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // Reload once so the worker controls the page and runtime-caches the shell.
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(live(page, "card-term")).toBeVisible();
});
