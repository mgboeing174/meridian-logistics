import { useLayoutEffect, useRef, useState } from "react";
import { clock, start, pauseJourney } from "./scroll";
import { compose, Titles } from "./titles";
import { Editorial, Nav, Shipment, Wordmark, type Page } from "./editorial";
import "@fontsource-variable/manrope";
import "@fontsource-variable/space-grotesk";
import "./style.css";
import type { frames } from "./frames";
const scenes: [number, keyof typeof frames, string, string][] = [
  [
    0,
    "lift",
    "Container loading",
    "A crane lifts the container from the loading bay onto a waiting trailer.",
  ],
  [
    15,
    "road",
    "Highway transit",
    "The truck takes the sealed container to the export terminal.",
  ],
  [
    27,
    "transfer",
    "Port transfer",
    "A quayside crane lifts the container from the trailer and lowers it onto the ship.",
  ],
  [
    40,
    "ocean",
    "At sea",
    "The vessel carries the container across open water to the destination port.",
  ],
  [
    54,
    "discharge",
    "Port arrival",
    "The destination crane lifts the container from the ship onto a terminal shuttle.",
  ],
  [
    63,
    "shuttle",
    "Terminal transfer",
    "The shuttle moves the container to the railway siding.",
  ],
  [
    66,
    "wagon",
    "Wagon loading",
    "The rail crane places the container on a flat wagon.",
  ],
  [
    74,
    "rail",
    "Inland transit",
    "A freight train carries the shipment inland to the distribution facility.",
  ],
  [
    87,
    "unloading",
    "Final unloading",
    "The last crane lifts the container from the wagon and sets it down in the delivery bay.",
  ],
  [
    98,
    "complete",
    "Delivered",
    "The container is on the ground at the distribution facility.",
  ],
];
export function Interface({
  fallback,
  loading,
}: {
  fallback: boolean;
  loading: boolean;
}) {
  const [index, setIndex] = useState(0),
    [panel, open] = useState<Page | null>(null);
  const ui = useRef<HTMLDivElement>(null);
  const [last, setLast] = useState<Page | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [, still, subtitle, description] = scenes[index];
  useLayoutEffect(
    () =>
      start(() => {
        const t = clock.t;
        let i = scenes.length - 1;
        while (i > 0 && t < scenes[i][0]) i--;
        setIndex(i);
        compose(ui.current!, t, clock.reduced);
      }),
    [],
  );
  useLayoutEffect(() => {
    const d = dialog.current!;
    if (!panel) {
      // Release the form and its values as soon as the native dialog fades.
      const clear = window.setTimeout(
        () => setLast(null),
        clock.reduced ? 0 : 290,
      );
      return () => window.clearTimeout(clear);
    }
    setLast(panel);
    if (!d.open) {
      pauseJourney(true);
      d.showModal();
    }
    d.scrollTo(0, 0);
    d.querySelector<HTMLElement>("#title")?.focus({ preventScroll: true });
  }, [panel]);
  function dismiss() {
    dialog.current?.close();
    pauseJourney(false);
  }
  function go(t: number) {
    dismiss();
    window.scrollTo({
      top: Math.round(
        ((document.documentElement.scrollHeight - innerHeight) * t) / 100,
      ),
      behavior: clock.reduced ? "instant" : "smooth",
    });
  }
  const active = panel ?? last;
  const end = index === scenes.length - 1;
  return (
    <div
      className={"ui" + (fallback ? " fallback" : "")}
      ref={ui}
      inert={loading}
    >
      <header>
        <button
          className="brand"
          aria-label="Meridian home"
          onClick={() => go(0)}
        >
          <Wordmark />
        </button>
        <nav>
          <Nav open={open} go={go} />
        </nav>
        <Shipment open={open} />
        <button className="menu" aria-label="Menu" onClick={() => open("Menu")}>
          <svg width="27" height="18" stroke="currentColor" strokeWidth="1.5">
            <path d="M0 4h27M0 14h27" />
          </svg>
        </button>
      </header>
      <h1 className="sr">
        Meridian international freight. Distance is our craft.
      </h1>
      <Titles />
      {fallback && (
        <img
          className="fallback-image"
          alt=""
          src={"/editorial/" + still + ".jpg"}
        />
      )}
      <aside className={fallback ? "summary" : "sr"} aria-live="polite">
        <strong>{subtitle}</strong> {description}
      </aside>
      {end && (
        <>
          <div className="invitation">
            <Shipment open={open} />
          </div>
          <footer>
            <span>© Meridian Logistics</span>
            <button onClick={() => open("Let’s Talk")}>Let’s Talk</button>
            <button onClick={() => go(0)}>Back to start ↑</button>
          </footer>
        </>
      )}
      <dialog
        ref={dialog}
        aria-labelledby="title"
        data-lenis-prevent=""
        onClose={() => {
          pauseJourney(false);
          open(null);
        }}
      >
        {active && (
          <article key={active}>
            <div className="masthead">
              <div className="brand">
                <Wordmark />
              </div>
              <button className="close" aria-label="Close" onClick={dismiss}>
                Close{" "}
                <svg
                  width="20"
                  height="20"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  aria-hidden="true"
                >
                  <path d="M2 2l16 16M18 2 2 18" />
                </svg>
              </button>
            </div>
            <Editorial panel={active} open={open} go={go} />
          </article>
        )}
      </dialog>
    </div>
  );
}
