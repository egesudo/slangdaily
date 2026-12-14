import { expect, test } from "@playwright/test";
import { live } from "./helpers";

const eyebrow = (page: import("@playwright/test").Page) => page.getByTestId("today-eyebrow");

test("shows today's card and moves to the next", async ({ page }) => {
  await page.goto("/");
  await expect(eyebrow(page)).toContainText("BUGÜN · 0/5");
  const first = await live(page, "card-term").textContent();
  await page.getByTestId("next-card").click();
  await expect(live(page, "card")).toHaveAttribute("aria-label", "İfade 2 / 5");
  expect(await live(page, "card-term").textContent()).not.toBe(first);
});

test("marking learned updates the counter and survives reload", async ({ page }) => {
  await page.goto("/");
  const first = await live(page, "card-term").textContent();
  await live(page, "mark-learned").click();
  await expect(eyebrow(page)).toContainText("1/5");
  await expect(live(page, "mark-learned")).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(eyebrow(page)).toContainText("1/5");
  await expect(live(page, "card-term")).toHaveText(first!);
});

test("card opens detail, favorite toggles, back returns home", async ({ page }) => {
  await page.goto("/");
  const term = await live(page, "card-term").textContent();
  await live(page, "card-term").click();
  await expect(page).toHaveURL(/\/e\/[a-z0-9-]+$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(term!);
  const fav = live(page, "favorite");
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
    await expect(live(page, "card-term")).toBeVisible();
    const before = await live(page, "card-term").textContent();
    await page.clock.fastForward("02:00");
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect(live(page, "card-term")).not.toHaveText(before!);
    await page.goto("/today/history");
    await expect(page.getByTestId("history-2026-12-13")).toBeVisible();
  });
});

test("swiping the carousel keeps dots, counter and buttons in sync", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("prev-card")).toBeDisabled();
  await page.getByTestId("daily-carousel").evaluate((el) => el.scrollTo({ left: el.clientWidth }));
  await expect(page.getByTestId("dot-1")).toHaveAttribute("data-active", "true");
  await expect(live(page, "card")).toHaveAttribute("aria-label", "İfade 2 / 5");
  await expect(page.getByTestId("prev-card")).toBeEnabled();
  await page.getByTestId("next-card").click();
  await expect(page.getByTestId("dot-2")).toHaveAttribute("data-active", "true");
  await expect(live(page, "card")).toHaveAttribute("aria-label", "İfade 3 / 5");
});

test("arrow keys move the carousel", async ({ page }) => {
  await page.goto("/");
  await page.getByTestId("daily-carousel").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("dot-1")).toHaveAttribute("data-active", "true");
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByTestId("dot-0")).toHaveAttribute("data-active", "true");
});

async function learnAll(page: import("@playwright/test").Page, count = 5) {
  for (let i = 0; i < count; i++) {
    await live(page, "mark-learned").click();
    await expect(live(page, "mark-learned")).toHaveAttribute("aria-pressed", "true");
    if (i < count - 1) {
      await page.getByTestId("next-card").click();
      await expect(page.getByTestId(`dot-${i + 1}`)).toHaveAttribute("data-active", "true");
    }
  }
}

test("finishing the daily goal celebrates once and persists the day", async ({ page }) => {
  await page.goto("/");
  await learnAll(page);
  const dialog = page.getByTestId("celebration");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Bugünkü hedef tamam!");
  await expect(dialog.locator("[data-testid=lemu][data-mood=cheer]")).toBeVisible();
  await expect(page.locator("[data-testid=mascot] [data-testid=lemu]")).toHaveAttribute("data-mood", "cheer");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.reload();
  await expect(page.getByTestId("today-eyebrow")).toContainText("5/5");
  await expect(page.getByTestId("celebration")).toHaveCount(0);
  // Un-mark and re-mark (4 -> 5): only the persisted celebratedDate prevents a second overlay.
  await live(page, "mark-not-learned").click();
  await expect(page.getByTestId("today-eyebrow")).toContainText("4/5");
  await live(page, "mark-learned").click();
  await expect(page.getByTestId("today-eyebrow")).toContainText("5/5");
  await page.waitForTimeout(500);
  await expect(page.getByTestId("celebration")).toHaveCount(0);
});

test("overlay covers the whole viewport after tab navigation", async ({ page }) => {
  await page.goto("/explore");
  await page.getByTestId("tab-today").click();
  await expect(page.getByTestId("today-eyebrow")).toBeVisible();
  await learnAll(page);
  const dialog = page.getByTestId("celebration");
  await expect(dialog).toBeVisible();
  const box = await dialog.boundingBox();
  const vp = page.viewportSize()!;
  expect(box).toEqual({ x: 0, y: 0, width: vp.width, height: vp.height });
});

test("celebrates when the 5th card is marked on its detail page", async ({ page }) => {
  await page.goto("/");
  await learnAll(page, 4);
  await page.getByTestId("next-card").click();
  await expect(page.getByTestId("dot-4")).toHaveAttribute("data-active", "true");
  await live(page, "card-term").click();
  await expect(page).toHaveURL(/\/e\//);
  await live(page, "mark-learned").click();
  await expect(page.getByTestId("celebration")).toBeVisible();
});

test("arrow keys from a control inside a slide keep keyboard focus", async ({ page }) => {
  await page.goto("/");
  await live(page, "mark-not-learned").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("dot-1")).toHaveAttribute("data-active", "true");
  await expect(page.getByTestId("daily-carousel")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByTestId("dot-2")).toHaveAttribute("data-active", "true");
});

test("counter rolls only when the value changes, not on first render", async ({ page }) => {
  await page.goto("/");
  await expect(eyebrow(page)).toContainText("BUGÜN · 0/5");
  await expect(eyebrow(page).locator(".roll-in")).toHaveCount(0);
  await live(page, "mark-learned").click();
  await expect(eyebrow(page)).toContainText("1/5");
  await expect(eyebrow(page).locator(".roll-in")).toHaveText("1");
});

test.describe("auto-advance", () => {
  const dotActive = (page: import("@playwright/test").Page, i: number) =>
    page.getByTestId(`dot-${i}`);

  test("moves to the next card after marking learned (default on)", async ({ page }) => {
    await page.goto("/");
    await live(page, "mark-learned").click();
    await expect(dotActive(page, 1)).toHaveAttribute("data-active", "true", { timeout: 2000 });
    await expect(live(page, "card")).toHaveAttribute("aria-label", "İfade 2 / 5");
  });

  test("does not move when un-marking", async ({ page }) => {
    await page.goto("/");
    await live(page, "mark-learned").click();
    await expect(dotActive(page, 1)).toHaveAttribute("data-active", "true", { timeout: 2000 });
    await page.getByTestId("prev-card").click();
    await expect(dotActive(page, 0)).toHaveAttribute("data-active", "true");
    await live(page, "mark-not-learned").click(); // un-mark
    await expect(live(page, "mark-learned")).toHaveAttribute("aria-pressed", "false");
    await page.waitForTimeout(1500);
    await expect(dotActive(page, 0)).toHaveAttribute("data-active", "true");
  });

  test("stays put when the setting is off", async ({ page }) => {
    await page.goto("/settings");
    const toggle = page.getByTestId("auto-advance");
    await expect(toggle).toBeChecked();
    await toggle.uncheck();
    await expect(toggle).not.toBeChecked();
    await page.getByTestId("tab-today").click();
    await live(page, "mark-learned").click();
    await expect(live(page, "mark-learned")).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(1500);
    await expect(dotActive(page, 0)).toHaveAttribute("data-active", "true");
    // The choice survives a reload.
    await page.goto("/settings");
    await expect(page.getByTestId("auto-advance")).not.toBeChecked();
  });

  test("does nothing on the last card", async ({ page }) => {
    await page.goto("/");
    for (let i = 1; i <= 4; i++) {
      await page.getByTestId("next-card").click();
      await expect(dotActive(page, i)).toHaveAttribute("data-active", "true");
    }
    await expect(dotActive(page, 4)).toHaveAttribute("data-active", "true");
    // Let the smooth scroll finish so the click is not fighting it.
    await expect
      .poll(() =>
        page.getByTestId("daily-carousel").evaluate((el) => Math.abs(el.scrollLeft - 4 * el.clientWidth) < 2),
      )
      .toBe(true);
    await live(page, "mark-learned").click();
    await expect(live(page, "mark-learned")).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(1500);
    await expect(dotActive(page, 4)).toHaveAttribute("data-active", "true");
  });
});

test("goal ring fills as cards are learned", async ({ page }) => {
  await page.goto("/");
  const ring = page.getByTestId("goal-ring");
  await expect(ring).toHaveAttribute("data-progress", "0");
  await live(page, "mark-learned").click();
  await expect(ring).toHaveAttribute("data-progress", "0.2");
  await expect(ring).toHaveAttribute("aria-label", "Günlük hedef: 1/5");
  await expect(page.getByTestId("goal-ring-check")).toHaveCount(0);
});
