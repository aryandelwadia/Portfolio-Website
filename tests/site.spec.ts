import { expect, test, type Page } from "@playwright/test";

const SECTIONS = ["home", "about", "projects", "skills", "experience", "contact"];

/** Collects crashes and missing files while a page is open. */
function watch(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("response", (response) => {
    const url = new URL(response.url());
    // Vercel serves its analytics script only on the deployed site.
    if (url.hostname !== "localhost" || url.pathname.startsWith("/_vercel/")) return;
    if (response.status() >= 400) problems.push(`${response.status()} ${url.pathname}${url.search}`);
  });
  return problems;
}

async function open(page: Page) {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("progressbar", { name: "Loading" })).toHaveCount(0);
}

async function expectSections(page: Page) {
  for (const id of SECTIONS) await expect(page.locator(`[id="${id}"]`), `#${id}`).toHaveCount(1);
}

test("desktop opens with the 3D room and every section", async ({ page }) => {
  const problems = watch(page);
  await page.setViewportSize({ width: 1280, height: 720 });
  await open(page);
  await expect(page.locator("#home canvas")).toBeVisible();
  await expect(page.getByRole("button", { name: "Explore the room" })).toBeVisible();
  await expectSections(page);
  expect(problems).toEqual([]);
});

test.describe("phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("plays the 3D journey with light textures, one swipe per stop", async ({ page }) => {
    const problems = watch(page);
    const maps: string[] = [];
    page.on("request", (request) => maps.push(new URL(request.url()).pathname));
    await open(page);
    await expect(page.locator("#home canvas")).toBeVisible();
    await expect(page.getByRole("button", { name: "Explore the room" })).toHaveCount(0);
    await expectSections(page);
    expect(maps).toContain("/models/room/small/day-a.webp");
    expect(maps, "too heavy for a phone").not.toContain("/models/room/day-a.webp");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, "sideways scroll").toBeLessThanOrEqual(0);

    const touch = await page.context().newCDPSession(page);
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 300, y: 600 }] });
    for (const y of [580, 540, 480]) await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 300, y }] });
    await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect.poll(() => page.evaluate(() => Math.abs(scrollY - innerHeight * 2.6)), "lands on About").toBeLessThan(3);
    expect(problems).toEqual([]);
  });

  test("reduced motion shows every section with its pictures and no 3D", async ({ page }) => {
    const problems = watch(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    await expectSections(page);
    await expect(page.locator("canvas")).toHaveCount(0);
    for (const id of SECTIONS) {
      await page.locator(`[id="${id}"]`).evaluate((section) => section.scrollIntoView({ behavior: "instant" }));
      await page.waitForTimeout(500);
    }
    await expect
      .poll(() => page.evaluate(() => [...document.images].filter((image) => image.complete && image.currentSrc && !image.naturalWidth).map((image) => image.currentSrc)))
      .toEqual([]);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow, "sideways scroll").toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });

  test("contact form asks for an email and a message", async ({ page }) => {
    // Nothing may reach the real mail service from a test.
    await page.route("**/api.emailjs.com/**", (route) => route.abort());
    await open(page);
    await page.locator('[id="contact"]').evaluate((stop) => stop.scrollIntoView({ behavior: "instant" }));
    const form = page.locator("form").filter({ has: page.locator('[name="user_message"]') });
    const valid = () => form.evaluate((element: HTMLFormElement) => element.checkValidity());
    expect(await valid()).toBe(false);
    await form.locator('[name="user_email"]').fill("visitor@example.com");
    expect(await valid()).toBe(false);
    await form.locator('[name="user_message"]').fill("Hello");
    expect(await valid()).toBe(true);
  });
});

test("search files and the 404 page respond", async ({ request }) => {
  for (const path of ["/robots.txt", "/sitemap.xml", "/llms.txt", "/manifest.webmanifest", "/opengraph-image"]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  const missing = await request.get("/no-such-page");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("Page not found");
});
