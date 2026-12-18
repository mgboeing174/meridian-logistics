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
            "mobile-ocean": 49,
            "mobile-rail": 83,
            "mobile-delivery": 100,
          }
        : {
            origin: 0,
            lift: 7,
            road: 17,
            export: 36,
            sea: 49,
            waterline: 52,
            import: 67,
            wagon: 74,
            rail: 83,
            bridge: 86,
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
    await page.locator("header .cta").click();
    await page.waitForTimeout(420);
    await page.screenshot({
      path: folder + "/" + (mobile ? "mobile-" : "") + "quote.jpg",
      quality: 90,
    });
    await page.keyboard.press("Escape");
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
  if (errors.length) throw Error(errors.join("\n"));
} finally {
  await browser.close();
}
