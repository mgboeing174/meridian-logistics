// Make the editorial stills from our own real-time production scenes.
import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";
import { frames } from "../src/frames.ts";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await mkdir("public/editorial", { recursive: true });
  await page.goto(process.env.SITE_URL || "http://localhost:5173", {
    waitUntil: "networkidle",
  });
  await page.locator(".loading").waitFor({ state: "hidden" });
  await page.locator("canvas").waitFor();
  await page.addStyleTag({ content: ".ui{visibility:hidden}" });
  for (const [name, progress] of Object.entries(frames)) {
    await page.evaluate(
      (t) =>
        window.scrollTo(
          0,
          ((document.documentElement.scrollHeight - innerHeight) * t) / 100,
        ),
      progress,
    );
    await page.waitForTimeout(220);
    await page.locator("canvas").screenshot({
      path: "public/editorial/" + name + ".jpg",
      quality: 86,
    });
  }
} finally {
  await browser.close();
}
