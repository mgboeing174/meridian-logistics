import { chromium } from "playwright-core";
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

// Identical warm compressed inputs. Isolate decode / random access cost from HTTP.
const dir = resolve(process.argv[2] || ".review/pilot");
const out = resolve(".review/compare");
mkdirSync(out, { recursive: true });
const sources = readdirSync(dir)
  .filter((f) => f.endsWith(".jpg"))
  .sort();
writeFileSync(
  out + "/input.txt",
  sources
    .map((f) => "file '" + dir.replaceAll("\\", "/") + "/" + f + "'")
    .join("\n"),
);
for (const opts of [
  [
    "-pix_fmt",
    "yuv420p",
    "-c:v",
    "libx264",
    "-crf",
    "18",
    "-g",
    "8",
    "pilot.mp4",
  ],
  ["-c:v", "libwebp", "-quality", "86", "-start_number", "0", "%03d.webp"],
]) {
  execFileSync(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-y",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      "input.txt",
      ...opts,
    ],
    { cwd: out },
  );
}
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-precise-memory-info"],
});
try {
  const page = await browser.newPage();
  const webp = sources.map((_, i) =>
    readFileSync(out + "/" + String(i).padStart(3, "0") + ".webp"),
  );
  const mp4 = readFileSync(out + "/pilot.mp4");
  const stats = await page.evaluate(
    async ({ images, file }) => {
      const bytes = (base) =>
        Uint8Array.from(atob(base), (v) => v.charCodeAt(0));
      const blobs = images.map(
        (x) => new Blob([bytes(x)], { type: "image/webp" }),
      );
      const video = document.createElement("video");
      video.muted = true;
      video.preload = "auto";
      video.src = URL.createObjectURL(
        new Blob([bytes(file)], { type: "video/mp4" }),
      );
      await new Promise((ok, fail) => {
        video.onloadeddata = ok;
        video.onerror = fail;
      });
      const frames = blobs.map((_, i) => i);
      const sample = async (fn) => {
        const report = {};
        for (const [name, list] of Object.entries({
          forward: frames.slice(1),
          reverse: frames.slice(0, -1).reverse(),
          jumps: frames.map((i) => (i * 13 + 7) % frames.length),
        })) {
          const times = [];
          for (const f of list) {
            const now = performance.now();
            await fn(f);
            times.push(performance.now() - now);
          }
          times.sort((a, b) => a - b);
          report[name] = {
            median: times[Math.floor(times.length * 0.5)],
            p95: times[Math.floor(times.length * 0.95)],
          };
        }
        return report;
      };
      return {
        size: [video.videoWidth, video.videoHeight],
        fps: images.length / video.duration,
        seekMs: await sample(
          (f) =>
            new Promise((resolve) => {
              video.onseeked = resolve;
              video.currentTime = ((f + 0.2) * video.duration) / images.length;
            }),
        ),
        decodeMs: await sample(async (f) =>
          (await createImageBitmap(blobs[f])).close(),
        ),
      };
    },
    {
      images: webp.map((b) => b.toString("base64")),
      file: mp4.toString("base64"),
    },
  );
  const report = {
    frames: webp.length,
    webp: webp.reduce((s, b) => s + b.length, 0),
    mp4: mp4.length,
    ...stats,
  };
  console.log(report);
  mkdirSync("docs/film", { recursive: true });
  writeFileSync(
    "docs/film/compare-" + webp.length + ".json",
    JSON.stringify(report, null, 2),
  );
} finally {
  await browser.close();
}
