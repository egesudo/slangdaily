import { expect, test, type Page } from "@playwright/test";

async function saveCode(page: Page) {
  await page.getByTestId("invite-input").fill("abc");
  await page.getByRole("button", { name: "Kaydet" }).click();
}

const structured = (verdict: string) => ({
  reply: "Nice one! Try another.",
  feedback: {
    verdict,
    whatWorked: "Right meaning.",
    issue: null,
    moreNatural: null,
    explanationTr: "Cümle doğal ve doğru kullanılmış.",
  },
});

test("asks for an invite code, then shows the mode picker", async ({ page }) => {
  await page.goto("/practice");
  await expect(page.getByTestId("invite-input")).toBeVisible();
  await saveCode(page);
  await expect(page.getByTestId("mode-free")).toBeVisible();
  await expect(page.getByTestId("mode-expression")).toBeVisible();
  await expect(page.getByTestId("mode-challenge")).toBeVisible();
});

test("free chat streams text, survives reload and counts as practice", async ({ page }) => {
  let sentCode: string | undefined;
  await page.route("**/api/practice", (route) => {
    sentCode = route.request().headers()["x-invite-code"];
    return route.fulfill({
      status: 200,
      contentType: "text/plain; charset=utf-8",
      headers: { "x-remaining": "37" },
      body: "Hey! What's up?",
    });
  });
  await page.goto("/practice");
  await saveCode(page);
  await page.getByTestId("mode-free").click();
  await page.getByTestId("chat-input").fill("hello");
  await page.getByTestId("chat-send").click();
  await expect(page.getByTestId("thread")).toContainText("Hey! What's up?");
  expect(sentCode).toBe("abc");
  await expect(page.getByTestId("remaining")).toHaveText("Bugün kalan: 37");

  await page.reload();
  await expect(page.getByTestId("thread")).toContainText("hello");
  await expect(page.getByTestId("thread")).toContainText("Hey! What's up?");
  // restored history renders in place: no enter animation on the old bubbles
  const animName = await page
    .getByTestId("msg-user")
    .first()
    .evaluate((el) => getComputedStyle(el).animationName);
  expect(animName).toBe("none");

  await page.getByTestId("tab-progress").click();
  await expect(page.getByTestId("stat-practice")).toHaveText("1");
});

test("expression practice shows feedback and can mark the word learned", async ({ page }) => {
  await page.route("**/api/practice", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(structured("natural")) }),
  );
  await page.goto("/practice?mode=expression&id=rizz");
  await saveCode(page);
  await expect(page.getByTestId("target")).toContainText("rizz");
  await page.getByTestId("chat-input").fill("He has so much rizz.");
  await page.getByTestId("chat-send").click();

  const feedback = page.getByTestId("feedback");
  await expect(feedback).toContainText("Doğal");
  await expect(feedback).not.toContainText("Cümle doğal ve doğru");
  await feedback.getByRole("button", { name: "Türkçe açıkla" }).click();
  await expect(feedback).toContainText("Cümle doğal ve doğru kullanılmış.");
  await feedback.getByRole("button", { name: "Öğrendim olarak işaretle" }).click();

  await page.getByTestId("tab-vocab").click();
  await page.getByTestId("seg-learned").click();
  await expect(page.getByTestId("row-rizz")).toBeVisible();
});

test("quick challenge starts by itself with a pinned target", async ({ page }) => {
  let first: string | undefined;
  await page.route("**/api/practice", (route) => {
    first ??= route.request().postDataJSON().messages[0].content;
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ reply: "You see a friend's new haircut.", feedback: null }),
    });
  });
  await page.goto("/practice");
  await saveCode(page);
  await page.getByTestId("mode-challenge").click();
  await expect(page.getByTestId("thread")).toContainText("new haircut");
  await expect(page.getByTestId("target")).toBeVisible();
  expect(first).toBe("Bana bir senaryo ver.");
});

test("a 429 disables the input but keeps the message", async ({ page }) => {
  await page.route("**/api/practice", (route) =>
    route.fulfill({
      status: 429,
      contentType: "application/json",
      body: JSON.stringify({ errorTr: "Bugünkü pratik hakkın doldu, yarın tekrar gel." }),
    }),
  );
  await page.goto("/practice");
  await saveCode(page);
  await page.getByTestId("mode-free").click();
  await page.getByTestId("chat-input").fill("hello");
  await page.getByTestId("chat-send").click();
  await expect(page.getByTestId("chat-blocked")).toContainText("yarın tekrar gel");
  await expect(page.getByTestId("chat-input")).toBeDisabled();
  await expect(page.getByTestId("thread")).toContainText("hello");
});

test("a network failure keeps the message and retry succeeds", async ({ page }) => {
  let calls = 0;
  await page.route("**/api/practice", (route) => {
    calls += 1;
    if (calls === 1) return route.abort("failed");
    return route.fulfill({ status: 200, contentType: "text/plain", body: "Back online!" });
  });
  await page.goto("/practice");
  await saveCode(page);
  await page.getByTestId("mode-free").click();
  await page.getByTestId("chat-input").fill("hello");
  await page.getByTestId("chat-send").click();
  await expect(page.getByTestId("retry")).toBeVisible();
  await expect(page.getByTestId("chat-error")).toContainText("Bağlantı yok");
  await expect(page.getByTestId("thread")).toContainText("hello");
  await page.getByTestId("retry").click();
  await expect(page.getByTestId("thread")).toContainText("Back online!");
  await expect(page.getByTestId("retry")).toHaveCount(0);
});

test("a rejected invite code asks for a new one", async ({ page }) => {
  await page.route("**/api/practice", (route) =>
    route.fulfill({ status: 403, contentType: "application/json", body: JSON.stringify({ errorTr: "Davet kodu geçersiz" }) }),
  );
  await page.goto("/practice");
  await saveCode(page);
  await page.getByTestId("mode-free").click();
  await page.getByTestId("chat-input").fill("hello");
  await page.getByTestId("chat-send").click();
  await expect(page.getByTestId("invite-input")).toBeVisible();
  await expect(page.getByText("Davet kodu geçersiz")).toBeVisible();
});

test("typing indicator shows three dots; bubbles enter once and are never re-mounted", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>((r) => (release = r));
  await page.route("**/api/practice", async (route) => {
    await gate;
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ reply: "Nice one!", feedback: null }),
    });
  });
  await page.goto("/practice");
  await saveCode(page);
  await page.getByTestId("mode-free").click();
  await page.getByTestId("chat-input").fill("hello");
  await page.getByTestId("chat-send").click();

  const typing = page.getByTestId("typing");
  await expect(typing).toBeVisible();
  await expect(typing.locator(".typing-dot")).toHaveCount(3);
  await expect(typing).toContainText("Yazıyor…");

  const user = page.getByTestId("msg-user");
  await expect(user).toHaveClass(/anim-bubble-in/);
  const handle = await user.elementHandle();
  await handle!.evaluate((el) => el.setAttribute("data-marker", "same"));

  release();
  const assistant = page.getByTestId("msg-assistant");
  await expect(assistant).toHaveClass(/anim-bubble-in/);
  await expect(typing).toHaveCount(0);
  await expect(page.locator('[data-testid="msg-user"][data-marker="same"]')).toHaveCount(1);
});
