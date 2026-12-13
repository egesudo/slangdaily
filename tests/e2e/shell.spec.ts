import { expect, test } from "@playwright/test";

const TABS = [
  { id: "today", path: "/" },
  { id: "explore", path: "/explore" },
  { id: "vocab", path: "/vocab" },
  { id: "practice", path: "/practice" },
  { id: "progress", path: "/progress" },
];

test("shows five tabs and navigates between them", async ({ page }) => {
  await page.goto("/");
  for (const { id } of TABS) {
    await expect(page.getByTestId(`tab-${id}`)).toBeVisible();
  }
  for (const { id, path } of TABS) {
    await page.getByTestId(`tab-${id}`).click();
    await expect(page).toHaveURL(new RegExp(`${path === "/" ? "/$" : path + "$"}`));
    await expect(page.getByTestId(`tab-${id}`)).toHaveAttribute("aria-current", "page");
    for (const other of TABS.filter((t) => t.id !== id)) {
      await expect(page.getByTestId(`tab-${other.id}`)).not.toHaveAttribute("aria-current", "page");
    }
  }
});

test("sets data-theme before paint", async ({ page }) => {
  await page.goto("/");
  const theme = await page.locator("html").getAttribute("data-theme");
  expect(["light", "dark"]).toContain(theme);
});

test.describe("dark system preference", () => {
  test.use({ colorScheme: "dark" });
  test("resolves to dark", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
});

test("settings link and tab bar touch targets are at least 44px", async ({ page }) => {
  await page.goto("/");
  const box = await page.getByRole("link", { name: "Ayarlar" }).boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
  const tab = await page.getByTestId("tab-today").boundingBox();
  expect(tab!.height).toBeGreaterThanOrEqual(44);
});

test("logo link and history back link are at least 44px tall", async ({ page }) => {
  await page.goto("/today/history");
  const logo = await page.getByRole("link", { name: "SlangDaily" }).boundingBox();
  expect(logo!.height).toBeGreaterThanOrEqual(44);
  const back = await page.getByRole("link", { name: "Bugün'e dön" }).boundingBox();
  expect(back!.height).toBeGreaterThanOrEqual(44);
});
