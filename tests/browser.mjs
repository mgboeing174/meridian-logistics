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
    if (mode === "fallback") {
      await page.locator("aside").waitFor();
      for (const [percent, still] of [
        [0, "lift"],
        [18, "road"],
        [36, "transfer"],
        [51, "ocean"],
        [67, "discharge"],
        [71, "shuttle"],
        [76, "wagon"],
        [86, "rail"],
        [95, "unloading"],
        [100, "complete"],
      ]) {
        await page.evaluate(
          (t) =>
            scrollTo(
              0,
              ((document.documentElement.scrollHeight - innerHeight) * t) / 100,
            ),
          percent,
        );
        const image = page.locator(
          'img.fallback-image[src="/editorial/' + still + '.jpg"]',
        );
        await image.evaluate((el) => el.decode());
      }
    }
    const btn = (name) => page.getByRole("button", { name, exact: true });
    const openPage = async (name) => {
      if (mode === "mobile") await btn("Menu").click();
      await btn(name).click();
      await page.waitForFunction(() => document.activeElement.id === "title");
    };
    const progress = () =>
      page.evaluate(
        () => scrollY / (document.documentElement.scrollHeight - innerHeight),
      );
    const seek = async (t) =>
      page.evaluate(
        (t) =>
          scrollTo(
            0,
            ((document.documentElement.scrollHeight - innerHeight) * t) / 100,
          ),
        t,
      );
    assert.equal(
      await page.locator(".segments,.controls,#pct,.scroll").count(),
      0,
    );
    await seek(33);
    await openPage("Our Network");
    for (const name of [
      "Rail freight",
      "Intermodal",
      "End to end",
      "Road freight",
      "Ocean freight",
    ]) {
      await btn(name).click();
      assert.equal(await btn(name).getAttribute("aria-pressed"), "true");
      await page.locator("dialog img").evaluate((img) => img.decode());
    }
    await btn("View in the journey").click();
    await page.waitForFunction(
      () => document.querySelector("aside strong").textContent === "At sea",
    );
    // Entering the ocean chapter precedes the selected shot. Wait until
    // native smooth scrolling actually settles on the requested frame.
    await page.waitForFunction(
      () =>
        Math.abs(
          scrollY -
            Math.round(
              (document.documentElement.scrollHeight - innerHeight) * 0.514,
            ),
        ) < 1,
    );
    const before = await progress();
    assert.ok(Math.abs(before - 0.514) < 0.002);
    await openPage("Start a Shipment");
    await btn("Preview request").click();
    assert.equal(await page.locator("output").textContent(), "");
    await page.getByLabel("Origin", { exact: true }).fill("Mumbai");
    await page.getByLabel("Destination").fill("Rotterdam");
    await page.getByLabel("Cargo details").fill("Ceramics");
    await btn("Preview request").click();
    assert.match(
      await page.locator("output").textContent(),
      /Mumbai.*Rotterdam.*Ceramics/,
    );
    await page.keyboard.press("Escape");
    await page.waitForTimeout(345);
    assert.ok(
      await (
        mode === "mobile" ? btn("Menu") : page.locator("header .cta")
      ).evaluate((el) => el === document.activeElement),
      "focus returns to header",
    );
    assert.equal(await progress(), before);
    await openPage("Meridian");
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Let’s Talk" })
      .click();
    await page.getByLabel("Your name").fill("Avery");
    await page.getByLabel("Email", { exact: true }).fill("invalid");
    await page.getByLabel("Message", { exact: true }).fill("Container pickup");
    await btn("Preview message").click();
    assert.equal(await page.locator("output").textContent(), "");
    await page.getByLabel("Email", { exact: true }).fill("avery@example.org");
    await btn("Preview message").click();
    assert.match(
      await page.locator("output").textContent(),
      /Avery.*avery@example.org.*Container pickup/,
    );
    await btn("Close").click();
    await page.waitForTimeout(330);
    assert.equal(await progress(), before);
    for (const [t, title] of [
      [100, "Delivered"],
      [8, "Container loading"],
      [71, "Terminal transfer"],
      [45, "At sea"],
      [96, "Final unloading"],
      [18, "Highway transit"],
      [83, "Inland transit"],
      [0, "Container loading"],
    ]) {
      await seek(t);
      await page.waitForFunction(
        (title) => document.querySelector("aside strong").textContent === title,
        title,
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (t === 100) {
        await page.locator("footer").waitFor();
        assert.equal(
          (await page.locator(".invitation .cta").textContent()).trim(),
          "Start a Shipment",
        );
      }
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
