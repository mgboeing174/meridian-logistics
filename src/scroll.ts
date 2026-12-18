import { cue } from "./pacing";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
gsap.registerPlugin(ScrollTrigger);
export const clock = {
  t: 0,
  paused: false,
  reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
};
let smooth: Lenis | null = null;
export function pauseJourney(paused: boolean) {
  if (clock.paused === paused) return;
  clock.paused = paused;
  if (paused) smooth?.stop();
  else {
    smooth?.start();
    window.dispatchEvent(new Event("meridian:resume"));
  }
}
export function start(update: (t: number) => void) {
  const key = "meridian-position:" + location.pathname;
  const nav = performance.getEntriesByType("navigation")[0] as
    PerformanceNavigationTiming | undefined;
  const previous = history.scrollRestoration;
  if (nav?.type === "reload") {
    try {
      const saved = sessionStorage.getItem(key);
      if (saved !== null && Number.isFinite(Number(saved))) {
        history.scrollRestoration = "manual";
        window.scrollTo(
          0,
          Number(saved) *
            Math.max(1, document.documentElement.scrollHeight - innerHeight),
        );
      }
    } catch {
      /* Native restoration remains available with storage disabled. */
    }
  }
  const remember = () => {
    try {
      sessionStorage.setItem(
        key,
        String(
          scrollY /
            Math.max(1, document.documentElement.scrollHeight - innerHeight),
        ),
      );
    } catch {
      /* Storage can be disabled. */
    }
  };
  window.addEventListener("pagehide", remember);
  const lenis = clock.reduced ? null : new Lenis({ lerp: 0.105 });
  smooth = lenis;
  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  lenis?.on("scroll", ScrollTrigger.update);
  const range = () =>
    Math.max(1, document.documentElement.scrollHeight - innerHeight);
  let extent = range(),
    page = -1;
  function read() {
    const current = range();
    if (extent !== current && page >= 0) {
      extent = current;
      const target = (page * current) / 100;
      if (lenis) {
        lenis.resize();
        lenis.scrollTo(target, { immediate: true, force: true });
      } else window.scrollTo(0, target);
    }
    const next = Math.min(100, Math.max(0, (scrollY * 100) / current));
    const nearest = Math.round(next);
    const normalized = Math.abs(nearest - next) < 0.004 ? nearest : next;
    if (page === normalized) return;
    page = normalized;
    clock.t = cue(page);
    update(page);
  }
  window.addEventListener("resize", read);
  window.addEventListener("scroll", read, { passive: true });
  const master = ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: read,
    onRefresh: read,
  });
  read();
  return () => {
    window.removeEventListener("scroll", read);
    window.removeEventListener("resize", read);
    window.removeEventListener("pagehide", remember);
    history.scrollRestoration = previous;
    master.kill();
    gsap.ticker.remove(tick);
    lenis?.destroy();
    smooth = null;
  };
}
