import { ease } from "./journey";

// Cue windows allow silence through every pickup and placement. Line position
// is sampled directly, avoiding queued DOM animations when the scroll reverses.
const lines = [
  {
    key: "opening",
    start: -3,
    in: 1,
    hold: 0.56,
    out: 1.76,
    text: ["One container.", "An extraordinary", "journey."],
  },
  {
    key: "road",
    start: 15.12,
    in: 0.98,
    hold: 17.61,
    out: 18.96,
    text: ["The first", "mile."],
  },
  {
    key: "port",
    start: 25.25,
    in: 1,
    hold: 27.73,
    out: 28.85,
    text: ["Where land", "meets sea."],
  },
  {
    key: "ocean",
    start: 41.48,
    in: 1.5,
    hold: 45.77,
    out: 46.97,
    text: ["Beyond the", "horizon."],
  },
  {
    key: "arrival",
    start: 51.38,
    in: 1.13,
    hold: 54.1,
    out: 55.19,
    text: ["A new shore.", "The same promise."],
  },
  {
    key: "inland",
    start: 74.45,
    in: 1.21,
    hold: 77.5,
    out: 78.55,
    text: ["Further inland.", "Closer to you."],
  },
  {
    key: "closing",
    start: 97.22,
    in: 1.44,
    hold: 101,
    out: 103,
    text: ["One container.", "Countless miles.", "One promise fulfilled."],
  },
];
export function Titles() {
  return (
    <div className="titles" aria-hidden="true">
      {lines.map(({ key, text }) => (
        <div key={key} className={"title " + key}>
          {text.map((phrase, i) => (
            <div className="mask" key={phrase}>
              <span>{i === text.length - 1 ? <em>{phrase}</em> : phrase}</span>
            </div>
          ))}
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
  root.classList.toggle("complete", t >= 98.78 && (!reduced || t >= 99));
  root.style.setProperty(
    "--finish",
    String(reduced ? Number(t >= 99) : ease(t, 98.43, 99.65)),
  );
}
