import { useState, type FormEvent } from "react";
import { frames } from "./frames";

export const pages = [
  "Our Network",
  "Meridian",
  "Let’s Talk",
  "Start a Shipment",
  "Menu",
] as const;
export type Page = (typeof pages)[number];
export type Actions = {
  open: (page: Page) => void;
  go: (page: number) => void;
};
export function Arrow() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden="true"
    >
      <path d="M4 20 20 4M4 4h16v16" />
    </svg>
  );
}
export function Wordmark() {
  return (
    <>
      <svg viewBox="0 0 55 34" fill="currentColor" aria-hidden="true">
        <path d="M0 33 15 1h11L11 33zm14 0L29 1h11L25 33zm14 0L43 1h11L39 33z" />
      </svg>
      Meridian
    </>
  );
}
export function Nav({ open, go }: Actions) {
  return (
    <>
      <button onClick={() => go(0)}>The Journey</button>
      {pages.slice(0, 3).map((p) => (
        <button key={p} onClick={() => open(p)}>
          {p}
        </button>
      ))}
    </>
  );
}
export function Shipment({ open }: Pick<Actions, "open">) {
  return (
    <button className="cta" onClick={() => open("Start a Shipment")}>
      Start a Shipment <Arrow />
    </button>
  );
}
const services = [
  [
    "Road freight",
    "road",
    "A tractor and skeletal trailer carry the sealed container from the loading bay to the departure terminal.",
  ],
  [
    "Ocean freight",
    "ocean",
    "The container travels on deck between ports. We coordinate the sailing with the collection and rail legs.",
  ],
  [
    "Rail freight",
    "rail",
    "At the receiving terminal, a flat wagon takes the container inland to the distribution centre.",
  ],
  [
    "Intermodal",
    "transfer",
    "Cranes and terminal shuttles move the whole container between vehicles. The cargo stays packed inside.",
  ],
  [
    "End to end",
    "delivery",
    "Collection, port transfers and final unloading share a single plan from the first lift to the delivery bay.",
  ],
] as const;
function Network({ go }: Pick<Actions, "go">) {
  const [selection, select] = useState(0);
  const [name, image, copy] = services[selection];
  return (
    <div className="network spread">
      <div className="column">
        <h2 id="title" tabIndex={-1}>
          Our Network
        </h2>
        <div className="categories" role="group" aria-label="Freight services">
          {services.map(([category], i) => (
            <button
              key={category}
              aria-pressed={selection === i}
              onClick={() => select(i)}
            >
              {category}
              <Arrow />
            </button>
          ))}
        </div>
      </div>
      <figure aria-live="polite">
        <div className="still">
          <img
            key={image}
            src={
              image === "road"
                ? "/film/wide/119.webp"
                : "/editorial/" + image + ".jpg"
            }
            alt={name + " on the Meridian journey"}
          />
        </div>
        <figcaption>{copy}</figcaption>
        <button className="link" onClick={() => go(frames[image])}>
          View in the journey <Arrow />
        </button>
      </figure>
    </div>
  );
}
function Company({ open }: Pick<Actions, "open">) {
  return (
    <div className="company spread">
      <div className="column">
        <h2 id="title" tabIndex={-1}>
          Meridian
        </h2>
        <h3>
          Many hands.
          <br />
          One shipment.
        </h3>
        <p>
          A driver backs into the yard. A crane operator takes the weight. A
          rail crew waits at the far shore.
        </p>
        <p>
          Meridian brings those handoffs together. We coordinate road, ocean and
          rail freight around one sealed container, from pickup to delivery.
        </p>
        <button className="link" onClick={() => open("Let’s Talk")}>
          Let’s Talk <Arrow />
        </button>
      </div>
      <div className="still">
        <img
          src="/film/wide/018.webp"
          alt="Meridian container and spreader at the loading bay"
        />
      </div>
    </div>
  );
}
function Inquiry({
  shipment,
  open,
}: { shipment: boolean } & Pick<Actions, "open">) {
  const [result, set] = useState("");
  function preview(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (key: string) => String(data.get(key)).trim();
    set(
      shipment
        ? value("origin") +
            " → " +
            value("destination") +
            " — " +
            value("freight")
        : value("sender") + " · " + value("email") + " — " + value("message"),
    );
  }
  return (
    <div className={"inquiry spread " + (shipment ? "shipment" : "contact")}>
      <div className="column">
        <h2 tabIndex={-1} id="title">
          {shipment ? "Start a Shipment" : "Let’s Talk"}
        </h2>
        <h3>
          {shipment ? (
            <>
              Where to
              <br />
              next?
            </>
          ) : (
            <>
              Let’s talk
              <br />
              freight.
            </>
          )}
        </h3>
        <p>
          {shipment
            ? "Tell us where the journey starts, where it ends and what needs to travel."
            : "Have a question about a route, a transfer or a delivery? Outline it here."}
        </p>
        <button
          className="link"
          onClick={() => open(shipment ? "Let’s Talk" : "Start a Shipment")}
        >
          {shipment ? "General enquiries" : "Start a Shipment"}
          <Arrow />
        </button>
      </div>
      <form onSubmit={preview} onInput={() => set("")}>
        {shipment ? (
          <>
            <label>
              Origin
              <input
                name="origin"
                placeholder="City or port"
                required
                pattern=".*\S.*"
              />
            </label>
            <label>
              Destination
              <input
                name="destination"
                placeholder="City or port"
                required
                pattern=".*\S.*"
              />
            </label>
          </>
        ) : (
          <>
            <label>
              Your name
              <input
                name="sender"
                autoComplete="name"
                placeholder="Full name"
                required
                pattern=".*\S.*"
              />
            </label>
            <label>
              Email
              <input
                name="email"
                autoComplete="email"
                type="email"
                placeholder="Work email"
                required
              />
            </label>
          </>
        )}
        <label>
          {shipment ? "Cargo details" : "Message"}
          <textarea
            name={shipment ? "freight" : "message"}
            placeholder={
              shipment
                ? "Goods, dimensions and weight"
                : "What would you like to discuss?"
            }
            required
            onChange={(e) =>
              e.target.setCustomValidity(
                e.target.value.trim() ? "" : "Please enter details.",
              )
            }
          />
        </label>
        <small>
          Local demo only. Your details stay in this preview and are never sent
          or saved.
        </small>
        <button className="link" type="submit">
          {shipment ? "Preview request" : "Preview message"}
          <Arrow />
        </button>
        <output aria-live="polite">{result}</output>
      </form>
    </div>
  );
}
export function Editorial({ panel, open, go }: { panel: Page } & Actions) {
  switch (panel) {
    case "Our Network":
      return <Network go={go} />;
    case "Meridian":
      return <Company open={open} />;
    case "Menu":
      return (
        <div className="directory">
          <h2 tabIndex={-1} id="title">
            Menu
          </h2>
          <Nav open={open} go={go} />
          <Shipment open={open} />
        </div>
      );
    default:
      return <Inquiry shipment={panel === "Start a Shipment"} open={open} />;
  }
}
