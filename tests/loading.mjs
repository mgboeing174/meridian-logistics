import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
  let release;
  const hold = new Promise((resolve) => (release = resolve));
  await page.route("**/film/wide/119.webp", async (route) => {
    await hold;
    await route.continue();
  });
  await page.goto(process.env.SITE_URL || "http://localhost:5173");
  await page.waitForFunction(
    () => document.querySelector(".loading progress")?.value > 0.98,
  );
  await page.mouse.wheel(0, 900);
  await page.keyboard.press("PageDown");

  assert.equal(await page.evaluate(() => scrollY), 0);
  assert.equal(await page.locator(".ui").evaluate((el) => el.inert), true);
  release();
  await page.locator(".loading").waitFor({ state: "hidden" });
  assert.equal(await page.locator("canvas").getAttribute("data-frame"), "0");
  assert.equal(await page.locator("canvas").getAttribute("data-cache"), "6");
  await page.mouse.wheel(0, 600);
  await page.waitForFunction(() => scrollY > 400);
  console.log(
    "Delayed last frame, scroll lock, decoded buffer and release passed",
  );
} finally {
  await browser.close();
}
