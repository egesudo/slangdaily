import { expect, test } from "@playwright/test";
import { live } from "./helpers";

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("explore list is visible immediately with no animation", async ({ page }) => {
    await page.goto("/explore");
    const row = page.locator('[data-testid^="row-"]').first();
    await expect(row).toBeVisible();
    // Inspect while the stagger class is still on the list, so the rule really applies.
    const info = await page.evaluate(() => {
      const el = document.querySelector(".stagger-in > *");
      if (!el) return null;
      const s = getComputedStyle(el);
      return { name: s.animationName, duration: parseFloat(s.animationDuration), transform: s.transform };
    });
    expect(info).not.toBeNull();
    expect(info!.name).toBe("row-in");
    expect(info!.duration).toBeLessThanOrEqual(0.01);
    expect(info!.transform === "none" || info!.transform === "matrix(1, 0, 0, 1, 0, 0)").toBe(true);
  });
});

test("favorite button pops and becomes pressed", async ({ page }) => {
  await page.goto("/");
  const fav = live(page, "favorite").first();
  await fav.click();
  await expect(fav).toHaveAttribute("aria-pressed", "true");
  await expect(fav).toHaveClass(/\bpop\b/);
});

test("explore filters fit at 375px without overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/explore");
  const seg = page.getByRole("group", { name: "Durum filtresi" });
  const box = await seg.boundingBox();
  expect(box!.width).toBeLessThanOrEqual(375);
  for (const id of ["seg-all", "seg-learned", "seg-not-learned", "seg-favorites"]) {
    const b = page.getByTestId(id);
    const fits = await b.evaluate((el) => el.scrollWidth <= el.clientWidth);
    expect(fits, id).toBe(true);
    const h = (await b.boundingBox())!.height;
    expect(h).toBeLessThan(60);
  }
  await expect(page.getByTestId("cat-genz").locator("svg")).toBeVisible();
});
