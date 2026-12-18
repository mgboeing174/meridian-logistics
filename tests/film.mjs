import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { cue } from "../src/pacing.ts";
import { filmFrame } from "../src/film.ts";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-precise-memory-info", "--enable-unsafe-swiftshader"],
});
const url = process.env.SITE_URL || "http://localhost:5173";
const results = [];
try {
  for (const mode of ["desktop", "mobile", "reduced", "failure"]) {
    const page = await browser.newPage({
      viewport:
        mode === "mobile"
          ? { width: 390, height: 844 }
          : { width: 1366, height: 768 },
      reducedMotion: mode === "reduced" ? "reduce" : "no-preference",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    if (mode === "failure")
      await page.route("**/film/**", (route) => route.abort());
    const cdp = await page.context().newCDPSession(page);
    await page.addInitScript(() =>
      performance.setResourceTimingBufferSize(3000),
    );
    await page.goto(url);
    await page.locator("canvas").waitFor();
    await page.locator(".loading").waitFor({ state: "hidden" });
    const canvas = page.locator("canvas");
    if (mode === "failure") {
      assert.equal(await canvas.getAttribute("data-target"), "-1");
      assert.equal(await canvas.getAttribute("data-frame"), null);
      assert.equal(await page.locator(".fallback").count(), 0);
      await page.close();
      continue;
    }
    const memory = async () =>
      Math.round((await cdp.send("Runtime.getHeapUsage")).usedSize / 1024);
    const startHeap = await memory();
    const times = [],
      poses = [];
    let peak = 0;
    async function seek(p) {
      const expected = filmFrame(cue(p), mode === "reduced");
      const [ms, shown, cache] = await page.evaluate(
        async ([p, expected]) => {
          const canvas = document.querySelector("canvas");
          const start = performance.now();
          scrollTo(
            0,
            Math.round(
              ((document.documentElement.scrollHeight - innerHeight) * p) / 100,
            ),
          );
          do {
            await new Promise(requestAnimationFrame);
            if (performance.now() - start > 4000)
              throw Error(
                "Unresolved " + JSON.stringify([expected, canvas.dataset, p]),
              );
          } while (Number(canvas.dataset.frame ?? -1) !== expected);
          return [
            performance.now() - start,
            Number(canvas.dataset.frame ?? -1),
            Number(canvas.dataset.cache),
          ];
        },
        [p, expected],
      );
      assert.equal(shown, expected);
      peak = Math.max(peak, cache);
      poses.push(shown);
      times.push(ms);
    }
    for (const p of [0, 1, 2, 4, 7, 10, 12, 13, 12, 10, 7, 4, 2, 1, 0])
      await seek(p);
    assert.deepEqual(poses, poses.slice().reverse());
    const burst = await page.evaluate(async () => {
      const frames = [],
        c = document.querySelector("canvas");
      const r = document.documentElement.scrollHeight - innerHeight;
      for (let i = 0; i < 150; i++) {
        scrollTo(0, Math.round(r * (i <= 75 ? i : 150 - i) * 0.00168));
        await new Promise(requestAnimationFrame);
        frames.push(Number(c.dataset.frame ?? -1));
      }
      return {
        unique: new Set(frames).size,
        uncovered: frames.filter((f) => f < 0).length,
      };
    });
    assert.equal(burst.uncovered, 0);
    const paced =
      mode === "reduced"
        ? null
        : await page.evaluate(async () => {
            const c = document.querySelector("canvas");
            const r = document.documentElement.scrollHeight - innerHeight;
            const frames = new Set(),
              lags = [];
            const start = performance.now();
            while (performance.now() - start < 5000) {
              scrollTo(
                0,
                Math.round((r * 0.1299 * (performance.now() - start)) / 5000),
              );
              await new Promise(requestAnimationFrame);
              const frame = Number(c.dataset.frame ?? -1);
              if (frame >= 0) {
                frames.add(frame);
                lags.push(Math.abs(Number(c.dataset.target) - frame));
              }
            }
            lags.sort((a, b) => a - b);
            return {
              unique: frames.size,
              p95LagFrames: lags[Math.floor(0.95 * lags.length)],
            };
          });
    await page.evaluate(async () => {
      for (const p of [2, 9, 1, 11, 4, 12, 7, 3, 8]) {
        scrollTo(
          0,
          ((document.documentElement.scrollHeight - innerHeight) * p) / 100,
        );
        await new Promise(requestAnimationFrame);
      }
    });
    await seek(2);
    await page.waitForTimeout(300);
    assert.equal(
      Number(await canvas.getAttribute("data-frame")),
      filmFrame(cue(2), mode === "reduced"),
    );
    peak = Math.max(peak, Number(await canvas.getAttribute("data-cache")));
    assert.ok(peak <= (mode === "mobile" ? 7 : 10));
    const endHeap = await memory();
    const stats = await page.evaluate(() => {
      const entries = performance
        .getEntriesByType("resource")
        .filter((e) => e.name.includes("/film/"));
      return {
        requests: entries.length,
        bytes: entries.reduce((a, e) => a + e.transferSize, 0),
        firstResponseMs: Math.round(entries[0].responseEnd),
      };
    });
    await seek(15);
    assert.equal(await canvas.getAttribute("data-cache"), "0");
    assert.equal(
      await canvas.evaluate((el) => el.getContext("webgl2").getError()),
      0,
      "No WebGL errors after portrait or wide texture changes",
    );
    assert.deepEqual(errors, []);
    times.sort((a, b) => a - b);
    const report = {
      mode,
      poses,
      burst,
      paced,
      peak,
      startHeapKiB: startHeap,
      endHeapKiB: endHeap,
      ...stats,
      medianSettleMs: Math.round(times[Math.floor(times.length / 2)]),
      maxSettleMs: Math.round(times.at(-1)),
    };
    console.log(report);
    results.push(report);
    await page.close();
  }
  await writeFile(
    "docs/film/browser.json",
    JSON.stringify(results, null, 2) + "\n",
  );
} finally {
  await browser.close();
}
