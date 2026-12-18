import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
gsap.registerPlugin(ScrollTrigger);
export const clock = {
  t: 0,
  reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
};
export function start(update: (t: number) => void) {
  const lenis = clock.reduced ? null : new Lenis({ lerp: 0.105 });
  const tick = (time: number) => lenis?.raf(time * 1000);
  gsap.ticker.add(tick);
  lenis?.on("scroll", ScrollTrigger.update);
  function read() {
    clock.t =
      (100 * scrollY) /
      Math.max(1, document.documentElement.scrollHeight - innerHeight);
    clock.t = Math.min(100, Math.max(0, clock.t));
    // Account for browsers rounding a chapter stop to its nearest pixel.
    const nearest = Math.round(clock.t);
    if (Math.abs(nearest - clock.t) < 0.004) clock.t = nearest;
    update(clock.t);
  }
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
    master.kill();
    gsap.ticker.remove(tick);
    lenis?.destroy();
  };
}
