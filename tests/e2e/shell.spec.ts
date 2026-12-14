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

test("tab indicator slides and the screen gets an enter class", async ({ page }) => {
  await page.goto("/");
  const indicator = page.getByTestId("tab-indicator");
  await expect(indicator).toHaveAttribute("data-index", "0");
  await page.getByTestId("tab-explore").click();
  await expect(page).toHaveURL(/\/explore$/);
  await expect(indicator).toHaveAttribute("data-index", "1");
  await expect(page.locator("main")).toHaveClass(/route-enter/);
});

test("opening a detail slides in from the right (no view transitions)", async ({ page }) => {
  // With View Transitions the title flight replaces this class (see title-flight.spec.ts).
  await page.addInitScript(() => {
    (document as unknown as { startViewTransition?: unknown }).startViewTransition = undefined;
  });
  await page.goto("/explore");
  await page.locator('[data-testid^="row-"]').first().click();
  await expect(page).toHaveURL(/\/e\//);
  await expect(page.locator("main")).toHaveClass(/route-forward/);
});

test("browser back into a tab slides in from the left", async ({ page }) => {
  await page.goto("/explore");
  // The list's stagger class is removed by a client effect: proof the app has hydrated,
  // so the row click is a client-side navigation (history.pushState) and back is a popstate.
  await expect(page.locator(".stagger-in")).toHaveCount(0);
  await page.locator('[data-testid^="row-"]').first().click();
  await expect(page).toHaveURL(/\/e\//);
  await page.goBack();
  await expect(page).toHaveURL(/\/explore$/);
  await expect(page.locator("main")).toHaveClass(/route-back/);
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("route content is visible immediately", async ({ page }) => {
    await page.goto("/");
    await page.getByTestId("tab-explore").click();
    await expect(page.getByTestId("search")).toBeVisible();
    const t = await page.locator("main").evaluate((el) => getComputedStyle(el).transform);
    expect(t === "none" || t === "matrix(1, 0, 0, 1, 0, 0)").toBe(true);
  });
});

test("route classes do not leave a transform on main (fill backwards)", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("tab-explore").click();
  await expect(page.locator("main")).toHaveClass(/route-enter/);
  await page.waitForTimeout(400);
  expect(await page.locator("main").evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

test("tab pill does not slide in from slot 0 when arriving from a non-tab route", async ({ page }) => {
  await page.goto("/settings");
  await page.getByTestId("tab-vocab").click();
  await expect(page.getByTestId("tab-indicator")).toHaveAttribute("data-index", "2");
  const left = await page.getByTestId("tab-indicator").evaluate((el) => el.getBoundingClientRect().left);
  const tab = await page.getByTestId("tab-vocab").evaluate((el) => el.getBoundingClientRect().left);
  // Sampled right after the click: already at (or beside) the vocab slot, not at slot 0.
  expect(left).toBeGreaterThan(tab - 40);
});

test("back into a detail route also slides back", async ({ page }) => {
  await page.goto("/explore");
  await expect(page.locator(".stagger-in")).toHaveCount(0);
  await page.locator('[data-testid^="row-"]').first().click();
  await expect(page).toHaveURL(/\/e\//);
  const first = page.url();
  // Related expressions link to another detail page; back from there stays in /e/*.
  await page.locator('[data-testid^="row-"]').first().click();
  await expect(page).not.toHaveURL(first);
  await page.goBack();
  await expect(page).toHaveURL(first);
  await expect(page.locator("main")).toHaveClass(/route-back/);
});
