import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const url = process.env.SITE_URL || "http://localhost:5173";
const errors = [];
try {
  for (const mode of ["desktop", "mobile", "reduced", "fallback"]) {
    const page = await browser.newPage({
      viewport:
        mode === "mobile"
          ? { width: 390, height: 844 }
          : { width: 1280, height: 800 },
      reducedMotion: mode === "reduced" ? "reduce" : "no-preference",
    });
    page.setDefaultTimeout(7500);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    if (mode === "fallback")
      await page.addInitScript(() => {
        HTMLCanvasElement.prototype.getContext = () => null;
      });
    await page.goto(url, { waitUntil: "networkidle" });
    await page.locator(".loading").waitFor({ state: "hidden" });
    assert.equal(
      await page.locator("canvas").count(),
      mode === "fallback" ? 0 : 1,
    );
    if (mode === "fallback") await page.locator("aside").waitFor();
    const btn = (name) => page.getByRole("button", { name, exact: true });
    if (mode === "mobile") await btn("Menu").click();
    await btn("Services").click();
    await btn("Ocean freight").click();
    await page.waitForFunction(() =>
      document.querySelector("h1").textContent.includes("Ocean"),
    );
    await page.waitForTimeout(500);
    await page.locator("header .cta").click();
    await page.getByRole("textbox", { name: "Origin" }).fill("Mumbai");
    await page.getByLabel("Destination").fill("Rotterdam");
    await page.getByLabel("Cargo details").fill("Ceramics");
    await btn("Preview request").click();
    assert.match(
      await page.locator("output").textContent(),
      /Mumbai.*Rotterdam.*Ceramics/,
    );
    await page.keyboard.press("Escape");
    assert.ok(
      await page
        .locator("header .cta")
        .evaluate((el) => el === document.activeElement),
    );
    if (mode === "desktop") {
      await btn("About").click();
      await page.waitForFunction(() => document.activeElement.id === "title");
      await page
        .getByRole("dialog")
        .getByRole("button", { name: "Contact" })
        .click();
      await page.getByText("freight@meridian.example").waitFor();
      await page.keyboard.press("Escape");
      await btn("Rail").focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(() =>
        document.querySelector("h1").textContent.includes("Rail"),
      );
      await page.waitForTimeout(250);
    }
    for (const [t, title] of [
      [100, "delivered"],
      [8, "Freight"],
      [70, "Port arrival"],
      [45, "Ocean"],
      [96, "Final delivery"],
      [18, "Road"],
      [83, "Rail"],
      [0, "Freight"],
    ]) {
      await page.evaluate(
        (t) =>
          window.scrollTo(
            0,
            ((document.documentElement.scrollHeight - innerHeight) * t) / 100,
          ),
        t,
      );
      await page.waitForFunction(
        (title) => document.querySelector("h1").textContent.includes(title),
        title,
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    if (mode === "desktop") {
      await page.mouse.wheel(0, 1000);
      await page.waitForFunction(() => scrollY > 850);
      await page.waitForTimeout(600);
      const getP = () =>
        page.evaluate(
          () => scrollY / (document.documentElement.scrollHeight - innerHeight),
        );
      const beforeResize = await getP();
      await page.setViewportSize({ width: 1040, height: 720 });
      await page.waitForTimeout(300);
      assert.ok(
        Math.abs((await getP()) - beforeResize) < 0.002,
        "resize maintains progress",
      );
      await page.reload({ waitUntil: "networkidle" });
      await page.locator(".loading").waitFor({ state: "hidden" });
      assert.ok(
        Math.abs((await getP()) - beforeResize) < 0.002,
        "reload maintains progress",
      );
      const stats = await page.evaluate(async () => {
        const gl = document.querySelector("canvas").getContext("webgl2");
        const debug = gl.getExtension("WEBGL_debug_renderer_info");
        const start = performance.now();
        for (let i = 0; i < 50; i++) {
          window.scrollTo(
            0,
            (0.41 + i * 0.002) *
              (document.documentElement.scrollHeight - innerHeight),
          );
          await new Promise(requestAnimationFrame);
        }
        return [
          debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
          Math.round(50000 / (performance.now() - start)),
        ];
      });
      console.log(
        "Renderer and browser frames/s during rapid ocean seek",
        stats,
      );
    }
    console.log(mode, "passed");
    await page.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
