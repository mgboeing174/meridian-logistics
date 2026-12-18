import { ease } from "./journey";

// Cue windows allow silence through every pickup and placement. Line position
// is sampled directly, avoiding queued DOM animations when the scroll reverses.
const lines = [
  {
    key: "opening",
    start: -3,
    in: 1,
    hold: 0.48,
    out: 1.54,
    text: ["Distance", "is our", "craft."],
    caption: "Every shipment begins with precision.",
  },
  {
    key: "road",
    start: 13.99,
    in: 0.92,
    hold: 17.61,
    out: 18.96,
    text: ["The first mile.", "The first promise."],
  },
  {
    key: "port",
    start: 25.25,
    in: 1,
    hold: 27.73,
    out: 28.85,
    text: ["Where road", "becomes ocean."],
  },
  {
    key: "ocean",
    start: 41.48,
    in: 1.5,
    hold: 45.77,
    out: 46.97,
    text: ["Beyond", "the horizon."],
    caption: "Across oceans. Without losing sight of what matters.",
  },
  {
    key: "arrival",
    start: 51.38,
    in: 1.13,
    hold: 54.1,
    out: 55.19,
    text: ["A new shore.", "The same", "commitment."],
  },
  {
    key: "inland",
    start: 74.45,
    in: 1.21,
    hold: 77.5,
    out: 78.55,
    text: ["Further", "than the coast."],
  },
  {
    key: "closing",
    start: 97.22,
    in: 1.44,
    hold: 101,
    out: 103,
    text: ["Distance,", "delivered."],
  },
];
export function Titles() {
  return (
    <div className="titles" aria-hidden="true">
      {lines.map(({ key, text, caption }) => (
        <div key={key} className={"title " + key}>
          {text.map((phrase, i) => (
            <div className="mask" key={phrase}>
              <span>
                {i === text.length - 1 ? (
                  <>
                    {phrase.slice(0, -1)}
                    <b>.</b>
                  </>
                ) : (
                  phrase
                )}
              </span>
            </div>
          ))}
          {caption && <p>{caption}</p>}
        </div>
      ))}
    </div>
  );
}
export function compose(root: HTMLElement, t: number, reduced: boolean) {
  const list = root.querySelectorAll<HTMLElement>(".title");
  lines.forEach((line, j) => {
    const el = list[j];
    const start = reduced && line.key === "closing" ? 99 : line.start;
    const visible = t >= start && t < line.out;
    el.hidden = !visible;
    if (!visible) return;
    const exit = ease(t, line.hold, line.out);
    const enter = ease(t, line.start, line.start + line.in);
    el.style.setProperty(
      "--presence",
      String(reduced ? 1 : enter * (1 - exit)),
    );
    el.querySelectorAll("span").forEach((span, i) => {
      const offset = line.in * 0.145 * i;
      const reveal = ease(
        t,
        line.start + offset,
        line.start + line.in * 0.71 + offset,
      );
      span.style.transform = reduced
        ? "none"
        : "translateY(" + ((1 - reveal) * 106 - exit * 37) + "%)";
    });
  });
  // A single paper wipe masks the cut from the loading hall to daylight.
  const paper = reduced
    ? 0
    : ease(t, 13.92, 14.94) * (1 - ease(t, 15.12, 16.42));
  root.style.setProperty("--paper-width", String(paper));
  root.classList.toggle("cut", paper > 0.95);
  root.classList.toggle("indoor", t < 15);
  root.classList.toggle("complete", t >= 98.78 && (!reduced || t >= 99));
  root.style.setProperty(
    "--finish",
    String(reduced ? Number(t >= 99) : ease(t, 98.43, 99.65)),
  );
}
