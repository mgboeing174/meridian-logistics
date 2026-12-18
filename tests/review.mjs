// Real browser frame sampling. Run against a local Vite build or the dev server.
import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
const url = process.env.SITE_URL || "http://localhost:5173";
const folder = "docs/review";
await mkdir(folder, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const errors = [];
try {
  for (const mobile of [false, true]) {
    const page = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1440, height: 900 },
      hasTouch: mobile,
      isMobile: mobile,
    });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.addInitScript(() => {
      const proto = WebGL2RenderingContext.prototype;
      window.draws = 0;
      for (const fn of [
        "drawArrays",
        "drawElements",
        "drawArraysInstanced",
        "drawElementsInstanced",
      ]) {
        const original = proto[fn];
        proto[fn] = function (...args) {
          window.draws++;
          return original.apply(this, args);
        };
      }
    });
    await page.goto(url, { waitUntil: "networkidle" });
    await page.locator(".loading").waitFor({ state: "hidden", timeout: 18000 });
    if (!(await page.locator("canvas").count()))
      throw Error("No canvas " + errors);
    for (const [name, t] of Object.entries(
      mobile
        ? {
            "mobile-origin": 0,
            "mobile-locks": 2,
            "mobile-lift": 7,
            "mobile-loaded": 11.8,
            "mobile-ocean": 51.4,
            "mobile-rail": 85.5,
            "mobile-delivery": 100,
          }
        : {
            origin: 0,
            engage: 2,
            lift: 7,
            loaded: 11.8,
            transition: 14,
            firstmile: 15.4,
            road: 17.5,
            quay: 28,
            export: 36,
            departure: 46.8,
            sea: 51.4,
            waterline: 55,
            arrival: 63,
            import: 67,
            wagon: 76,
            rail: 84,
            bridge: 86,
            unloading: 95.5,
            delivery: 100,
          },
    )) {
      await page.evaluate(
        (t) =>
          scrollTo(
            0,
            ((document.documentElement.scrollHeight - innerHeight) * t) / 100,
          ),
        t,
      );
      await page.waitForTimeout(330);
      await page.screenshot({
        path: folder + "/" + name + ".jpg",
        quality: 91,
      });
    }
    await page.evaluate(() => scrollTo(0, 0));
    await page.waitForTimeout(215);
    for (const [name, label] of Object.entries({
      company: "Meridian",
      network: "Our Network",
      contact: "Let’s Talk",
      quote: "Start a Shipment",
    })) {
      if (mobile)
        await page.getByRole("button", { name: "Menu", exact: true }).click();
      await page.getByRole("button", { name: label, exact: true }).click();
      await page
        .getByRole("dialog")
        .getByRole("heading", { name: label, exact: true })
        .waitFor();
      await page.evaluate(() =>
        Promise.all(Array.from(document.images, (i) => i.decode())),
      );
      await page.waitForTimeout(750);
      await page.screenshot({
        path: folder + "/" + (mobile ? "mobile-" : "") + name + ".jpg",
        quality: 90,
      });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(345);
    }
    if (!mobile) {
      const stats = await page.evaluate(async () => {
        const canvas = document.querySelector("canvas");
        const gl = canvas.getContext("webgl2");
        const debug = gl.getExtension("WEBGL_debug_renderer_info");
        const renderer =
          debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
        const frame = () => new Promise(requestAnimationFrame);
        const chapters = [];
        for (const [name, start, end] of [
          ["Origin", 1, 12],
          ["Road", 14, 27],
          ["Export", 29, 42],
          ["Ocean", 44, 62],
          ["Import", 64, 77],
          ["Rail", 79, 91],
          ["Delivery", 93, 99],
        ]) {
          const seek = (t) =>
            scrollTo(
              0,
              ((document.documentElement.scrollHeight - innerHeight) * t) / 100,
            );
          seek(start);
          await frame();
          await frame();
          await frame();
          const begin = performance.now();
          let count = 0,
            draws = 0;
          const duration = [];
          let last = begin;
          for (let i = 1; i <= 96; i++) {
            const before = window.draws;
            seek(start + ((end - start) * i) / 96);
            await frame();
            const now = performance.now();
            if (window.draws !== before) {
              draws += window.draws - before;
              duration.push(now - last);
              last = now;
              count++;
            }
          }
          const fps = Math.round((count * 1000) / (performance.now() - begin));
          chapters.push({
            name,
            fps,
            frames: count,
            meanDraws: Math.round(draws / count),
            p95ms: +duration
              .sort((a, b) => a - b)
              [Math.floor(count * 0.95)]?.toFixed(1),
            buffer: [canvas.width, canvas.height],
          });
        }
        return { renderer, viewport: [innerWidth, innerHeight], chapters };
      });
      console.log(stats);
      await writeFile(
        folder + "/performance.json",
        JSON.stringify(stats, null, 2) + "\n",
      );
    }
    await page.close();
  }
  for (const mode of ["reduced", "fallback"]) {
    const page = await browser.newPage({
      viewport: { width: 1240, height: 780 },
      reducedMotion: mode === "reduced" ? "reduce" : "no-preference",
    });
    page.on("pageerror", (e) => errors.push(e.message));
    if (mode === "fallback") {
      await page.addInitScript(() => {
        HTMLCanvasElement.prototype.getContext = () => null;
      });
    }
    await page.goto(url, { waitUntil: "networkidle" });
    await page.locator(".loading").waitFor({ state: "hidden" });
    const poses =
      mode === "fallback"
        ? { discharge: 67, shuttle: 71, wagon: 76 }
        : { touchdown: 98, delivery: 100 };
    for (const [name, progress] of Object.entries(poses)) {
      await page.evaluate(async (t) => {
        scrollTo(
          0,
          ((document.documentElement.scrollHeight - innerHeight) * t) / 100,
        );
        for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
      }, progress);
      if (mode === "fallback") {
        await page
          .locator('img[src="/editorial/' + name + '.jpg"]')
          .evaluate((el) => el.decode());
      }
      await page.screenshot({
        path: folder + "/" + mode + "-" + name + ".jpg",
        quality: 90,
      });
    }
    await page.close();
  }
  if (errors.length) throw Error(errors.join("\n"));
} finally {
  await browser.close();
}
