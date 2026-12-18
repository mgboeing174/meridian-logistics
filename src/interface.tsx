import { useEffect, useState, useRef } from "react";
import { clock, start } from "./scroll";
import { chapters, cue } from "./pacing";
import { ease } from "./journey";
import "@fontsource-variable/manrope";
import "./style.css";

const modes = ["Road", "Ocean", "Rail"];
const stops = [chapters[1].at, chapters[3].at, chapters[5].at];
const scenes: [number, string, string][] = [
  [
    0,
    "Container loading",
    "A crane lifts the container from the loading bay onto a waiting trailer.",
  ],
  [
    15,
    "Highway transit",
    "The truck takes the sealed container to the export terminal.",
  ],
  [
    27,
    "Port transfer",
    "A quayside crane lifts the container from the trailer and lowers it onto the ship.",
  ],
  [
    40,
    "At sea",
    "The vessel carries the container across open water to the destination port.",
  ],
  [
    54,
    "Port arrival",
    "The destination crane lifts the container from the ship onto a terminal shuttle.",
  ],
  [
    63,
    "Terminal transfer",
    "The shuttle moves the container to the railway siding.",
  ],
  [66, "Wagon loading", "The rail crane places the container on a flat wagon."],
  [
    74,
    "Inland transit",
    "A freight train carries the shipment inland to the distribution facility.",
  ],
  [
    87,
    "Final unloading",
    "The last crane lifts the container from the wagon and sets it down in the delivery bay.",
  ],
  [
    98,
    "Delivered",
    "The container is on the ground at the distribution facility.",
  ],
];
const panels = ["Services", "About", "Contact", "Get a Quote", "Menu"] as const;
type Panel = (typeof panels)[number];
function arrow() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <path d="M4 16 16 4M4 4h12v12" />
    </svg>
  );
}
function Mode({ i }: { i: number }) {
  return (
    <svg
      aria-hidden="true"
      width="28"
      height="24"
      viewBox="0 0 30 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        d={
          [
            "M2 17V5H18V17H10M2 17H5M18 8H24L28 13V17H25M18 17H20M22 9V13H28M10 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M25 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
            "M6 17l-3-5 12-4 12 4-3 5M15 8V15M8 10V5H22V10M13 5V2H17V5M2 20q3-3 6 0t7 0t7 0t6 0",
            "M8 17V6Q8 2 15 2T22 6V17ZM8 6H22M8 11H22M11 14H12M18 14H19M11 17L6 22M19 17L24 22M9 20H21",
          ][i]
        }
      />
    </svg>
  );
}
function Quote() {
  const [result, set] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        set(
          String(data.get("origin")) +
            " → " +
            data.get("destination") +
            " — " +
            data.get("freight"),
        );
      }}
    >
      <p>
        Demo only. Preview your request here. No details are sent or stored.
      </p>
      <label>
        Origin
        <input required name="origin" placeholder="City or port" />
      </label>
      <label>
        Destination
        <input required name="destination" placeholder="City or port" />
      </label>
      <label>
        Cargo details
        <textarea
          required
          name="freight"
          placeholder="Goods, dimensions and weight"
        />
      </label>
      <button className="cta">Preview request {arrow()}</button>
      <output>{result}</output>
    </form>
  );
}
export function Interface({ fallback }: { fallback: boolean }) {
  const [index, setIndex] = useState(0),
    [panel, open] = useState<Panel | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, subtitle, description] = scenes[index];
  const chapter = chapters.reduce((a, c, i) => (at >= c.cue ? i : a), 0);
  const active = chapters[chapter];
  const end = index === scenes.length - 1;
  useEffect(
    () =>
      start((page) => {
        const t = cue(page);
        let i = scenes.length - 1;
        while (i > 0 && t < scenes[i][0]) i--;
        setIndex((old) => (old === i ? old : i));
        const root = document.documentElement.style;
        const intro = 1 - ease(t, 1, 4);
        root.setProperty("--intro", String(intro));
        root.setProperty("--progress", page + "%");
        const el = document.getElementById("pct");
        if (el)
          el.textContent = String(Math.round(page)).padStart(2, "0") + "%";
      }),
    [],
  );
  useEffect(() => {
    if (panel) {
      dialog.current?.showModal();
      dialog.current?.querySelector<HTMLElement>("#title")?.focus();
    }
  }, [panel]);
  function go(t: number) {
    dialog.current?.close();
    window.scrollTo({
      top: Math.ceil(
        ((document.documentElement.scrollHeight - innerHeight) * t) / 100,
      ),
      behavior: clock.reduced ? "instant" : "smooth",
    });
  }
  const nav = (p: Panel) => (
    <button
      key={p}
      className={p === panels[3] ? "cta" : ""}
      onClick={() => open(p)}
    >
      {p}
      {p === panels[3] && arrow()}
    </button>
  );
  return (
    <div className={"ui" + (fallback ? " fallback" : "") + (end ? " end" : "")}>
      <header>
        <button
          className="brand"
          aria-label="Meridian home"
          onClick={() => go(0)}
        >
          <svg viewBox="0 0 55 34" fill="currentColor">
            <path d="M0 33 15 1h11L11 33zm14 0L29 1h11L25 33zm14 0L43 1h11L39 33z" />
          </svg>
          Meridian
        </button>
        <nav>{panels.slice(0, 3).map(nav)}</nav>
        {nav("Get a Quote")}
        <button className="menu" aria-label="Menu" onClick={() => open("Menu")}>
          <svg width="25" height="20" stroke="currentColor" strokeWidth="2">
            <path d="M1 5h23M1 14h23" />
          </svg>
        </button>
      </header>
      <section className="copy" aria-live="polite">
        <div className="kicker">
          <span /> 0{chapter + 1} &nbsp;/&nbsp; {active.name}
        </div>
        <h1>
          {end ? (
            <>
              Freight <br />
              delivered
            </>
          ) : chapter === 0 ? (
            <>
              Freight <br />
              in motion
            </>
          ) : (
            active.title
          )}
          <b>.</b>
        </h1>
        {end ? (
          nav("Get a Quote")
        ) : (
          <p>
            {chapter === 0
              ? "One container. Road, ocean and rail."
              : chapter === 4
                ? subtitle
                : active.caption}
          </p>
        )}
        <aside className={fallback ? "" : "sr"}>{description}</aside>
      </section>
      {end ? (
        <footer>
          <span>© Meridian Logistics</span>
          {nav("Contact")}
          <button onClick={() => go(0)}>Back to start ↑</button>
        </footer>
      ) : (
        <div className="controls">
          <button
            className="scroll"
            onClick={() => go(chapters[chapter + 1]?.at ?? 100)}
          >
            <span>
              <svg
                viewBox="0 0 24 24"
                width="22"
                height="22"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
              >
                <path d="M12 3v17m-7-7 7 7 7-7" />
              </svg>
            </span>
            Scroll to explore
          </button>
          <div
            className="segments"
            role="navigation"
            aria-label="Journey chapters"
          >
            {chapters.map((c, i) => (
              <button
                key={c.at}
                style={{ left: c.at + "%" }}
                aria-current={chapter === i ? "step" : undefined}
                onClick={() => go(c.at)}
                aria-label={c.name}
              >
                <span className="dot" />
                <span className="name">{c.name}</span>
              </button>
            ))}
          </div>
          <span id="pct">00%</span>
        </div>
      )}
      <dialog
        ref={dialog}
        onClose={() => open(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
        aria-labelledby="title"
        data-lenis-prevent=""
      >
        <article>
          <button
            className="close"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
          <div className="kicker">
            <span />
            Meridian Logistics
          </div>
          <h2 tabIndex={-1} id="title">
            {panel}
          </h2>
          {panel === "Menu" && panels.slice(0, 4).map(nav)}
          {panel === "Services" &&
            modes.map((m, i) => (
              <button
                aria-label={m + " freight"}
                className="service"
                key={m}
                onClick={() => go(stops[i])}
              >
                <Mode i={i} />
                <span>
                  {m} freight
                  <small>
                    {
                      [
                        "Collection and port delivery",
                        "Port-to-port container transport",
                        "Inland terminal connections",
                      ][i]
                    }
                  </small>
                </span>{" "}
                {arrow()}
              </button>
            ))}
          {panel === "About" && (
            <>
              <p>
                Meridian coordinates international container freight by road,
                sea and rail. Our work connects pickup, port handling and inland
                delivery in one transport plan.
              </p>
              {nav("Contact")}
            </>
          )}
          {panel === "Contact" && (
            <>
              <p>For route planning and freight enquiries</p>
              <strong>freight@meridian.example</strong>
              <p>Illustrative address for this demo.</p>
              {nav("Get a Quote")}
            </>
          )}
          {panel === "Get a Quote" && <Quote />}
        </article>
      </dialog>
    </div>
  );
}
