import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  p.on("console", (m) => {
    if (m.text().includes("WebGL")) console.log(m.text());
  });
  await p.goto(process.env.SITE_URL || "http://localhost:4173", {
    waitUntil: "networkidle",
  });
  await p.locator(".loading").waitFor({ state: "hidden" });
  const seen = {};
  for (const t of [0, 2, 7, 11.8, 7, 2, 0]) {
    await p.evaluate(
      (t) =>
        scrollTo(
          0,
          Math.round(
            ((document.documentElement.scrollHeight - innerHeight) * t) / 100,
          ),
        ),
      t,
    );
    await p.waitForTimeout(400);
    const data = await p.screenshot({ quality: 92, type: "jpeg" });
    if (seen[t]) assert.ok(seen[t].equals(data), "Repeated pose " + t);
    seen[t] = data;
  }
  console.log(
    "Matched pixels for opening, lock insert and suspended load in both directions",
  );
} finally {
  await b.close();
}
