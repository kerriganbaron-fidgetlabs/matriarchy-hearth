import { test, expect } from "@playwright/test";

const PUBLIC_ROUTES = [
  "/",
  "/commons",
  "/commons/k/stocksy",
  "/commons/k/use-rights-not-ownership",
  "/governance",
  "/governance/matriarchy-hearth-charter-v0_1",
  "/community",
  "/community/guidelines",
  "/community/welcome-circle",
  "/showcase",
  "/auth/sign-in",
];

for (const route of PUBLIC_ROUTES) {
  test(`route ${route} returns 200 with no console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    expect(errors, `console errors on ${route}`).toEqual([]);
  });
}

test("auth-gated surfaces redirect to sign-in", async ({ page }) => {
  for (const route of ["/hearth", "/account", "/community/mod"]) {
    await page.goto(route);
    await expect(page).toHaveURL(/\/auth\/sign-in/);
  }
});

test("skip link exists and is first focusable", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const focused = page.locator(":focus");
  await expect(focused).toHaveText("Skip to main content");
});

test("commons entry shows classification and connections", async ({ page }) => {
  await page.goto("/commons/k/minangkabau");
  await expect(page.getByText("Matrilineal").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Connections" })).toBeVisible();
});

test("private space is not shown to signed-out visitors", async ({ page }) => {
  await page.goto("/community");
  await expect(page.getByText("Welcome Circle")).toBeVisible();
  await expect(page.getByText("Trans Founders")).toHaveCount(0);
});

test("sitemap and robots are served", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("Disallow: /hearth/");
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
});
